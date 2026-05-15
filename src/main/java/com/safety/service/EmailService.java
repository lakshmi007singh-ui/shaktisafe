package com.safety.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    /** @return true if email was sent (demo mode logs and returns true) */
    public boolean sendEmail(String to, String subject, String text) {
        if (to == null || to.isBlank()) return false;
        log.info("EMAIL ALERT → {} | subject: {}", to, subject);
        System.out.println("=".repeat(50));
        System.out.println("EMAIL ALERT SENT");
        System.out.println("To: " + to);
        System.out.println("Subject: " + subject);
        System.out.println("Body: " + text);
        System.out.println("=".repeat(50));
        return true;
    }
}
