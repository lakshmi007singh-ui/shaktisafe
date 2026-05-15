package com.safety.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;

@Service
public class SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsService.class);

    @Value("${twilio.enabled:false}")
    private boolean enabled;

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.from-number:}")
    private String fromNumber;

    private boolean twilioReady;

    @PostConstruct
    void init() {
        twilioReady = enabled
                && accountSid != null && !accountSid.isBlank()
                && authToken != null && !authToken.isBlank()
                && fromNumber != null && !fromNumber.isBlank();
        if (enabled && !twilioReady) {
            log.warn("Twilio is enabled but account-sid, auth-token, or from-number is missing. SMS will be logged only.");
        }
        if (twilioReady) {
            Twilio.init(accountSid, authToken);
            log.info("Twilio SMS ready (from: {})", fromNumber);
        }
    }

    /** @return true if SMS was sent via Twilio */
    public boolean sendSms(String to, String body) {
        String formatted = formatIndianPhone(to);
        if (formatted == null) {
            log.warn("Invalid phone for SMS: {}", to);
            return false;
        }

        if (!twilioReady) {
            log.info("SMS (demo) → {} : {}", formatted, body);
            System.out.println("=".repeat(50));
            System.out.println("SMS ALERT (configure Twilio in application.properties to send real SMS)");
            System.out.println("To: " + formatted);
            System.out.println("Message: " + body);
            System.out.println("=".repeat(50));
            return false;
        }

        try {
            Message message = Message.creator(
                    new PhoneNumber(formatted),
                    new PhoneNumber(fromNumber),
                    body
            ).create();
            log.info("Twilio SMS sent to {} (sid: {})", formatted, message.getSid());
            return true;
        } catch (Exception e) {
            log.error("Twilio SMS failed for {}: {}", formatted, e.getMessage());
            return false;
        }
    }

    public boolean isTwilioConfigured() {
        return twilioReady;
    }

    /** 10-digit Indian mobile → +91XXXXXXXXXX */
    static String formatIndianPhone(String raw) {
        if (raw == null) return null;
        String digits = raw.replaceAll("\\D", "");
        if (digits.length() == 10 && digits.matches("^[6-9]\\d{9}$")) {
            return "+91" + digits;
        }
        if (digits.length() == 12 && digits.startsWith("91")) {
            return "+" + digits;
        }
        if (raw.startsWith("+") && digits.length() >= 10) {
            return "+" + digits;
        }
        return null;
    }
}
