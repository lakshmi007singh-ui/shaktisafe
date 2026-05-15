package com.safety.service;

import com.safety.model.Alert;
import com.safety.model.User;
import com.safety.repository.AlertNotificationRepository;
import com.safety.repository.AlertRepository;
import com.safety.repository.SiteFeedbackRepository;
import com.safety.repository.UserRepository;
import com.safety.service.FeedbackService;
import com.safety.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AlertRepository alertRepository;

    @Autowired
    private AlertNotificationRepository notificationRepository;

    @Autowired
    private AlertService alertService;

    @Autowired
    private SiteFeedbackRepository feedbackRepository;

    @Autowired
    private FeedbackService feedbackService;

    @Transactional(readOnly = true)
    public Map<String, Object> getStats() {
        List<User> users = userRepository.findAll();
        int totalContacts = users.stream()
                .mapToInt(u -> u.getEmergencyContacts().size())
                .sum();
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", users.size());
        stats.put("totalContacts", totalContacts);
        stats.put("totalAlerts", alertRepository.count());
        stats.put("totalFeedback", feedbackRepository.count());
        stats.put("averageRating", feedbackRepository.averageRating());
        return stats;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getFeedback() {
        return feedbackService.getAllForAdmin();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUsers() {
        return userRepository.findAll().stream().map(user -> {
            Map<String, Object> u = new HashMap<>();
            u.put("name", user.getName());
            u.put("email", user.getEmail());
            u.put("phone", user.getPhone());
            return u;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getContacts() {
        return userRepository.findAll().stream()
                .flatMap(user -> user.getEmergencyContacts().stream().map(c -> {
                    Map<String, Object> contact = new HashMap<>();
                    contact.put("name", c.getName());
                    contact.put("phone", c.getPhone());
                    contact.put("email", c.getEmail());
                    contact.put("relationship", c.getRelationship());
                    contact.put("owner", user.getName());
                    return contact;
                }))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAlerts() {
        return alertRepository.findAll().stream().map(alert -> {
            Map<String, Integer> counts = alertService.computeDisplayCounts(alert);
            Map<String, Object> a = new HashMap<>();
            a.put("id", alert.getId());
            a.put("time", alert.getTimestamp() != null ? alert.getTimestamp().toString().replace('T', ' ').substring(0, 19) : "");
            a.put("location", alert.getLatitude() + ", " + alert.getLongitude());
            a.put("mapLink", "https://maps.google.com/?q=" + alert.getLatitude() + "," + alert.getLongitude());
            a.put("status", alert.getStatus());
            a.put("user", alert.getUser() != null ? alert.getUser().getName() : "Unknown");
            a.put("smsSent", counts.get("smsSent"));
            a.put("emailsSent", counts.get("emailsSent"));
            a.put("totalContacts", counts.get("totalContacts"));
            a.put("resolvedBy", alert.getResolvedBy());
            a.put("resolvedAt", alert.getResolvedAt() != null ? alert.getResolvedAt().toString().replace('T', ' ').substring(0, 19) : "");
            a.put("resolutionNote", alert.getResolutionNote());
            return a;
        }).collect(Collectors.toList());
    }

    @Transactional
    public void resolveAlert(Long alertId, String note) {
        alertService.resolveAlertByAdmin(alertId, "RESOLVED", "Admin", note);
    }

    @Transactional
    public void clearAll() {
        notificationRepository.deleteAll();
        alertRepository.deleteAll();
        feedbackRepository.deleteAll();
        userRepository.deleteAll();
    }
}
