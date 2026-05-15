package com.safety.controller;

import com.safety.dto.ApiResponse;
import com.safety.exception.ApiException;
import com.safety.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Autowired
    private AdminService adminService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Void>> adminLogin(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");
        if (adminUsername.equals(username) && adminPassword.equals(password)) {
            return ResponseEntity.ok(ApiResponse.ok("Admin login successful."));
        }
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid admin credentials.");
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok("Stats loaded.", adminService.getStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUsers() {
        return ResponseEntity.ok(ApiResponse.ok("Users loaded.", adminService.getUsers()));
    }

    @GetMapping("/contacts")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getContacts() {
        return ResponseEntity.ok(ApiResponse.ok("Contacts loaded.", adminService.getContacts()));
    }

    @GetMapping("/alerts")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAlerts() {
        return ResponseEntity.ok(ApiResponse.ok("Alerts loaded.", adminService.getAlerts()));
    }

    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getFeedback() {
        return ResponseEntity.ok(ApiResponse.ok("Feedback loaded.", adminService.getFeedback()));
    }

    @PostMapping("/alerts/{id}/resolve")
    @PutMapping("/alerts/{id}/resolve")
    @PatchMapping("/alerts/{id}/resolve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resolveAlert(
            @PathVariable Long id,
            @RequestParam(required = false) String note,
            @RequestBody(required = false) Map<String, String> body) {
        String resolvedNote = note;
        if ((resolvedNote == null || resolvedNote.isBlank()) && body != null) {
            resolvedNote = body.get("note");
        }
        if (resolvedNote == null || resolvedNote.isBlank()) {
            resolvedNote = "Resolved by admin — situation handled.";
        }
        adminService.resolveAlert(id, resolvedNote);
        return ResponseEntity.ok(ApiResponse.ok("Alert marked RESOLVED by admin."));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearAll() {
        adminService.clearAll();
        return ResponseEntity.ok(ApiResponse.ok("All data cleared."));
    }
}
