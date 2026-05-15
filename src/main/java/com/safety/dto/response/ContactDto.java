package com.safety.dto.response;

public class ContactDto {
    private Long id;
    private String name;
    private String phone;
    private String email;
    private String relationship;

    public ContactDto(Long id, String name, String phone, String email, String relationship) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.relationship = relationship;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getPhone() { return phone; }
    public String getEmail() { return email; }
    public String getRelationship() { return relationship; }
}
