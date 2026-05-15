package com.safety.controller;

import com.safety.dto.ApiResponse;
import com.safety.dto.request.ContactRequest;
import com.safety.dto.response.ContactDto;
import com.safety.model.User;
import com.safety.security.AuthTokenService;
import com.safety.service.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/contacts")
public class ContactController {

    @Autowired
    private ContactService contactService;

    @Autowired
    private AuthTokenService authTokenService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ContactDto>>> list(
            @RequestHeader("Authorization") String authorization) {
        User user = authTokenService.requireUser(authorization);
        return ResponseEntity.ok(ApiResponse.ok("Contacts loaded.",
                contactService.listContacts(user)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ContactDto>> add(
            @RequestHeader("Authorization") String authorization,
            @Valid @RequestBody ContactRequest request) {
        User user = authTokenService.requireUser(authorization);
        ContactDto contact = contactService.addContact(user, request);
        return ResponseEntity.ok(ApiResponse.ok("Emergency contact added.", contact));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @RequestHeader("Authorization") String authorization,
            @PathVariable Long id) {
        User user = authTokenService.requireUser(authorization);
        contactService.deleteContact(user, id);
        return ResponseEntity.ok(ApiResponse.ok("Contact removed."));
    }
}
