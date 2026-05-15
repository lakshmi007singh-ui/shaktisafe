package com.safety.service;

import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class ChatService {

    public String reply(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            return "Please type a message about SOS, helplines, contacts, or rights.";
        }
        String m = raw.trim().toLowerCase(Locale.ROOT);

        if (containsAny(m, "hello", "hi", "hey", "namaste", "namaskar")) {
            return "Hello! I'm Shakti — your safety assistant. Ask about SOS, emergency numbers, contacts, or legal rights.";
        }
        if (containsAny(m, "sos", "panic", "emergency alert", "send alert", "emergency")) {
            return "To send SOS: sign in, hold the SOS button for 3 seconds. GPS and SMS alerts go to your contacts.";
        }
        if (containsAny(m, "voice", "speak", "microphone", "hindi")) {
            return "Use Voice Assistant — choose Hindi or English, tap the mic, then speak commands like \"SOS\" or \"helpline\".";
        }
        if (containsAny(m, "sms", "message", "text")) {
            return "On SOS, SMS is sent to emergency contacts. Add their mobile numbers in Contacts first.";
        }
        if (containsAny(m, "police", "100")) {
            return "Police: 100 | Women helpline: 1091 | Ambulance: 108 | National: 112";
        }
        if (containsAny(m, "1091", "women helpline", "helpline")) {
            return "Women Helpline: 1091 (24/7). Child helpline: 1098. Ambulance: 108. National: 112.";
        }
        if (containsAny(m, "ambulance", "108", "medical")) {
            return "Ambulance: 108. For serious emergencies also call 112.";
        }
        if (containsAny(m, "contact", "add contact", "trusted")) {
            return "After login, go to Contacts → Add contact with name, 10-digit mobile, and email to receive SOS alerts.";
        }
        if (containsAny(m, "register", "sign up", "account", "login", "sign in")) {
            return "Register on the home page under Account, then sign in to use SOS and contacts.";
        }
        if (containsAny(m, "map", "location", "gps")) {
            return "The live map shows your position when you send SOS. Allow location permission in your browser.";
        }
        if (containsAny(m, "posh", "rights", "legal", "harassment", "workplace")) {
            return "POSH Act 2013 protects women at the workplace. Free legal aid is available through state legal services.";
        }
        if (containsAny(m, "stalk", "follow", "unsafe", "scared", "afraid")) {
            return "If you feel unsafe: go to a crowded place, call 100 or 1091, share your location, and use SOS in the app.";
        }
        if (containsAny(m, "thank")) {
            return "You're welcome. Stay safe — ShaktiSafe is here for you.";
        }
        if (containsAny(m, "help", "what can you", "how")) {
            return "I help with SOS, helplines (100, 1091, 108, 112), contacts, voice commands, SMS alerts, and legal rights.";
        }

        return "Try asking about SOS, helplines, contacts, or rights. For immediate danger, call 112 or 100.";
    }

    private boolean containsAny(String text, String... keys) {
        for (String k : keys) {
            if (text.contains(k)) return true;
        }
        return false;
    }
}
