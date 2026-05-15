package com.safety.dto.response;

public class NotificationDeliveryDto {
    private String contactName;
    private String phone;
    private String email;
    private String smsStatus;
    private String emailStatus;

    public NotificationDeliveryDto(String contactName, String phone, String email,
                                   String smsStatus, String emailStatus) {
        this.contactName = contactName;
        this.phone = phone;
        this.email = email;
        this.smsStatus = smsStatus;
        this.emailStatus = emailStatus;
    }

    public String getContactName() { return contactName; }
    public String getPhone() { return phone; }
    public String getEmail() { return email; }
    public String getSmsStatus() { return smsStatus; }
    public String getEmailStatus() { return emailStatus; }
}
