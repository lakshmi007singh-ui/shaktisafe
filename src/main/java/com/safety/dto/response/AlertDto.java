package com.safety.dto.response;

import java.util.ArrayList;
import java.util.List;

public class AlertDto {
    private Long id;
    private String time;
    private String location;
    private String mapLink;
    private String status;
    private Double latitude;
    private Double longitude;
    private int smsSentCount;
    private int emailSentCount;
    private int totalContacts;
    private String resolvedBy;
    private String resolvedAt;
    private String resolutionNote;
    private List<NotificationDeliveryDto> deliveries = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getMapLink() { return mapLink; }
    public void setMapLink(String mapLink) { this.mapLink = mapLink; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public int getSmsSentCount() { return smsSentCount; }
    public void setSmsSentCount(int smsSentCount) { this.smsSentCount = smsSentCount; }
    public int getEmailSentCount() { return emailSentCount; }
    public void setEmailSentCount(int emailSentCount) { this.emailSentCount = emailSentCount; }
    public int getTotalContacts() { return totalContacts; }
    public void setTotalContacts(int totalContacts) { this.totalContacts = totalContacts; }
    public String getResolvedBy() { return resolvedBy; }
    public void setResolvedBy(String resolvedBy) { this.resolvedBy = resolvedBy; }
    public String getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(String resolvedAt) { this.resolvedAt = resolvedAt; }
    public String getResolutionNote() { return resolutionNote; }
    public void setResolutionNote(String resolutionNote) { this.resolutionNote = resolutionNote; }
    public List<NotificationDeliveryDto> getDeliveries() { return deliveries; }
    public void setDeliveries(List<NotificationDeliveryDto> deliveries) { this.deliveries = deliveries; }
}
