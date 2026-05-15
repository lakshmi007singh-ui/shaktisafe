package com.safety.service;

import com.safety.dto.request.ContactRequest;
import com.safety.dto.response.ContactDto;
import com.safety.exception.ApiException;
import com.safety.model.EmergencyContact;
import com.safety.model.User;
import com.safety.repository.EmergencyContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ContactService {

    @Autowired
    private EmergencyContactRepository contactRepository;

    @Transactional(readOnly = true)
    public List<ContactDto> listContacts(User user) {
        return contactRepository.findByUserOrderByIdDesc(user).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ContactDto addContact(User user, ContactRequest request) {
        if (contactRepository.countByUser(user) >= 10) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Maximum 10 emergency contacts allowed.");
        }
        EmergencyContact contact = new EmergencyContact();
        contact.setName(request.getName().trim());
        contact.setPhone(request.getPhone().trim());
        contact.setEmail(request.getEmail().trim().toLowerCase());
        contact.setRelationship(request.getRelationship().trim());
        contact.setUser(user);
        contactRepository.save(contact);
        return toDto(contact);
    }

    @Transactional
    public void deleteContact(User user, Long contactId) {
        EmergencyContact contact = contactRepository.findByIdAndUser(contactId, user)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Contact not found."));
        contactRepository.delete(contact);
    }

    private ContactDto toDto(EmergencyContact c) {
        return new ContactDto(c.getId(), c.getName(), c.getPhone(), c.getEmail(), c.getRelationship());
    }
}
