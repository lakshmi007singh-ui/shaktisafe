package com.safety.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
public class Alert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Double latitude;
    private Double longitude;
    private LocalDateTime timestamp;
    private String status;
    private Integer smsSentCount;
    private Integer emailSentCount;
    private Integer totalContacts;
    private String resolvedBy;
    private LocalDateTime resolvedAt;
    private String resolutionNote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getSmsSentCount() { return smsSentCount; }
    public void setSmsSentCount(Integer smsSentCount) { this.smsSentCount = smsSentCount; }
    public Integer getEmailSentCount() { return emailSentCount; }
    public void setEmailSentCount(Integer emailSentCount) { this.emailSentCount = emailSentCount; }
    public Integer getTotalContacts() { return totalContacts; }
    public void setTotalContacts(Integer totalContacts) { this.totalContacts = totalContacts; }
    public String getResolvedBy() { return resolvedBy; }
    public void setResolvedBy(String resolvedBy) { this.resolvedBy = resolvedBy; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
    public String getResolutionNote() { return resolutionNote; }
    public void setResolutionNote(String resolutionNote) { this.resolutionNote = resolutionNote; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}
