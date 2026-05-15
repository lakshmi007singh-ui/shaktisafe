package com.safety.service;

import com.safety.dto.response.AlertDto;
import com.safety.dto.response.NotificationDeliveryDto;
import com.safety.dto.response.PanicResult;
import com.safety.exception.ApiException;
import com.safety.model.Alert;
import com.safety.model.AlertNotification;
import com.safety.model.EmergencyContact;
import com.safety.model.User;
import com.safety.repository.AlertNotificationRepository;
import com.safety.repository.AlertRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AlertService {

    private static final Logger log = LoggerFactory.getLogger(AlertService.class);

    @Autowired
    private AlertRepository alertRepository;

    @Autowired
    private AlertNotificationRepository notificationRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private SmsService smsService;

    @Transactional
    public PanicResult triggerEmergency(User user, Double latitude, Double longitude) {
        Alert alert = new Alert();
        alert.setUser(user);
        alert.setLatitude(latitude);
        alert.setLongitude(longitude);
        alert.setTimestamp(LocalDateTime.now());
        alert.setStatus("ACTIVE");

        String locationLink = "https://maps.google.com/?q=" + latitude + "," + longitude;
        String subject = "EMERGENCY ALERT - " + user.getName() + " needs help!";
        String body = "EMERGENCY ALERT!\n\n"
                + user.getName() + " has triggered a panic alert.\n\n"
                + "Location: " + locationLink + "\n"
                + "Phone: " + user.getPhone() + "\n"
                + "Time: " + alert.getTimestamp() + "\n\n"
                + "Please contact them or authorities immediately!";

        String smsBody = "EMERGENCY: " + user.getName() + " needs help! Location: " + locationLink
                + " | Phone: " + user.getPhone();

        alertRepository.saveAndFlush(alert);

        List<EmergencyContact> contacts = user.getEmergencyContacts();
        List<NotificationDeliveryDto> deliveries = new ArrayList<>();
        int smsSent = 0;
        int emailsSent = 0;

        for (EmergencyContact contact : contacts) {
            String smsStatus = "SKIPPED";
            String emailStatus = "SKIPPED";

            if (contact.getEmail() != null && !contact.getEmail().isBlank()) {
                if (emailService.sendEmail(contact.getEmail(), subject, body)) {
                    emailStatus = "SENT";
                    emailsSent++;
                } else {
                    emailStatus = "FAILED";
                }
            }

            if (contact.getPhone() != null && !contact.getPhone().isBlank()) {
                if (smsService.sendSms(contact.getPhone(), smsBody)) {
                    smsStatus = "SENT";
                    smsSent++;
                } else if (SmsService.formatIndianPhone(contact.getPhone()) != null) {
                    smsStatus = "LOGGED";
                    smsSent++;
                } else {
                    smsStatus = "INVALID_PHONE";
                }
            }

            AlertNotification n = new AlertNotification();
            n.setAlert(alert);
            n.setContactName(contact.getName());
            n.setPhone(contact.getPhone());
            n.setEmail(contact.getEmail());
            n.setSmsStatus(smsStatus);
            n.setEmailStatus(emailStatus);
            notificationRepository.save(n);

            deliveries.add(new NotificationDeliveryDto(
                    contact.getName(),
                    maskPhone(contact.getPhone()),
                    maskEmail(contact.getEmail()),
                    smsStatus,
                    emailStatus
            ));
        }

        alert.setSmsSentCount(smsSent);
        alert.setEmailSentCount(emailsSent);
        alert.setTotalContacts(contacts.size());
        alertRepository.saveAndFlush(alert);

        String detail;
        if (contacts.isEmpty()) {
            detail = "Alert saved. Add emergency contacts to send SMS and email.";
        } else {
            detail = "SOS sent! SMS: " + smsSent + "/" + contacts.size()
                    + ", Email: " + emailsSent + "/" + contacts.size() + " — see delivery status below.";
        }

        return new PanicResult(toDto(alert, deliveries), contacts.size(), smsSent, emailsSent, detail, deliveries);
    }

    @Transactional
    public AlertDto resolveAlert(User user, Long alertId, String note) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Alert not found."));
        if (!alert.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only update your own alerts.");
        }
        if ("RESOLVED".equalsIgnoreCase(alert.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Alert is already marked as resolved.");
        }
        alert.setStatus("RESOLVED");
        alert.setResolvedBy(user.getName() + " (user)");
        alert.setResolvedAt(LocalDateTime.now());
        alert.setResolutionNote(note != null ? note.trim() : "Marked safe by user.");
        alertRepository.save(alert);
        return toDto(alert, loadDeliveries(alert));
    }

    @Transactional
    public AlertDto resolveAlertByAdmin(Long alertId, String status, String resolvedBy, String note) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Alert not found."));
        if (status != null && !status.isBlank()) {
            alert.setStatus(status.toUpperCase());
        }
        if ("RESOLVED".equalsIgnoreCase(alert.getStatus())) {
            alert.setResolvedBy(resolvedBy != null ? resolvedBy : "Admin");
            alert.setResolvedAt(LocalDateTime.now());
            alert.setResolutionNote(note != null ? note : "Resolved by admin.");
        }
        alertRepository.save(alert);
        return toDto(alert, loadDeliveries(alert));
    }

    @Transactional(readOnly = true)
    public List<AlertDto> getUserAlerts(User user) {
        return alertRepository.findByUserOrderByTimestampDesc(user).stream()
                .map(a -> toDto(a, loadDeliveries(a)))
                .collect(Collectors.toList());
    }

    @Transactional
    public void backfillAllAlertCounts() {
        List<Alert> alerts = alertRepository.findAll();
        int updated = 0;
        for (Alert alert : alerts) {
            Map<String, Integer> counts = computeDisplayCounts(alert);
            boolean changed = false;
            if (!counts.get("totalContacts").equals(nullToZero(alert.getTotalContacts()))) {
                alert.setTotalContacts(counts.get("totalContacts"));
                changed = true;
            }
            if (!counts.get("smsSent").equals(nullToZero(alert.getSmsSentCount()))) {
                alert.setSmsSentCount(counts.get("smsSent"));
                changed = true;
            }
            if (!counts.get("emailsSent").equals(nullToZero(alert.getEmailSentCount()))) {
                alert.setEmailSentCount(counts.get("emailsSent"));
                changed = true;
            }
            if (changed) {
                alertRepository.save(alert);
                updated++;
            }
        }
        if (updated > 0) {
            log.info("Backfilled SMS/email counts for {} alert(s).", updated);
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Integer> computeDisplayCounts(Alert alert) {
        List<AlertNotification> notifs = notificationRepository.findByAlertOrderByIdAsc(alert);
        int total = nullToZero(alert.getTotalContacts());
        if (total == 0 && !notifs.isEmpty()) {
            total = notifs.size();
        }

        int sms = nullToZero(alert.getSmsSentCount());
        if (sms == 0 && !notifs.isEmpty()) {
            sms = (int) notifs.stream().filter(n -> isSmsDelivered(n.getSmsStatus())).count();
        }

        int emails = nullToZero(alert.getEmailSentCount());
        if (emails == 0 && !notifs.isEmpty()) {
            emails = (int) notifs.stream().filter(n -> isEmailDelivered(n.getEmailStatus())).count();
        }

        Map<String, Integer> counts = new HashMap<>();
        counts.put("smsSent", sms);
        counts.put("emailsSent", emails);
        counts.put("totalContacts", total);
        return counts;
    }

    @Transactional(readOnly = true)
    public AlertDto getAlertDetail(User user, Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Alert not found."));
        if (!alert.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return toDto(alert, loadDeliveries(alert));
    }

    private List<NotificationDeliveryDto> loadDeliveries(Alert alert) {
        return notificationRepository.findByAlertOrderByIdAsc(alert).stream()
                .map(n -> new NotificationDeliveryDto(
                        n.getContactName(),
                        maskPhone(n.getPhone()),
                        maskEmail(n.getEmail()),
                        n.getSmsStatus(),
                        n.getEmailStatus()
                ))
                .collect(Collectors.toList());
    }

    private AlertDto toDto(Alert alert, List<NotificationDeliveryDto> deliveries) {
        AlertDto dto = new AlertDto();
        dto.setId(alert.getId());
        dto.setTime(alert.getTimestamp() != null ? alert.getTimestamp().toString().replace('T', ' ').substring(0, 19) : "");
        dto.setLocation(alert.getLatitude() + ", " + alert.getLongitude());
        dto.setMapLink("https://maps.google.com/?q=" + alert.getLatitude() + "," + alert.getLongitude());
        dto.setStatus(alert.getStatus() != null ? alert.getStatus() : "ACTIVE");
        dto.setLatitude(alert.getLatitude());
        dto.setLongitude(alert.getLongitude());
        Map<String, Integer> counts = computeDisplayCounts(alert);
        dto.setSmsSentCount(counts.get("smsSent"));
        dto.setEmailSentCount(counts.get("emailsSent"));
        dto.setTotalContacts(counts.get("totalContacts"));
        dto.setResolvedBy(alert.getResolvedBy());
        dto.setResolvedAt(alert.getResolvedAt() != null ? alert.getResolvedAt().toString().replace('T', ' ').substring(0, 19) : null);
        dto.setResolutionNote(alert.getResolutionNote());
        dto.setDeliveries(deliveries != null ? deliveries : List.of());
        return dto;
    }

    private static int nullToZero(Integer value) {
        return value != null ? value : 0;
    }

    private static boolean isSmsDelivered(String status) {
        return "SENT".equalsIgnoreCase(status) || "LOGGED".equalsIgnoreCase(status);
    }

    private static boolean isEmailDelivered(String status) {
        return "SENT".equalsIgnoreCase(status);
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return phone;
        return "******" + phone.substring(phone.length() - 4);
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return email;
        int at = email.indexOf('@');
        if (at <= 1) return email;
        return email.charAt(0) + "***" + email.substring(at);
    }
}
