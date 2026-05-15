package com.safety.dto.response;

import java.util.List;

public class PanicResult {
    private final AlertDto alert;
    private final int contactsNotified;
    private final int smsSent;
    private final int emailsSent;
    private final String detail;
    private final List<NotificationDeliveryDto> deliveries;

    public PanicResult(AlertDto alert, int contactsNotified, int smsSent, int emailsSent,
                       String detail, List<NotificationDeliveryDto> deliveries) {
        this.alert = alert;
        this.contactsNotified = contactsNotified;
        this.smsSent = smsSent;
        this.emailsSent = emailsSent;
        this.detail = detail;
        this.deliveries = deliveries;
    }

    public AlertDto getAlert() { return alert; }
    public int getContactsNotified() { return contactsNotified; }
    public int getSmsSent() { return smsSent; }
    public int getEmailsSent() { return emailsSent; }
    public String getDetail() { return detail; }
    public List<NotificationDeliveryDto> getDeliveries() { return deliveries; }
}
