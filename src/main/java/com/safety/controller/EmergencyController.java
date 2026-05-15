package com.safety.controller;

import com.safety.dto.ApiResponse;
import com.safety.dto.request.ResolveAlertRequest;
import com.safety.dto.response.AlertDto;
import com.safety.dto.response.PanicResult;
import com.safety.exception.ApiException;
import com.safety.model.User;
import com.safety.security.AuthTokenService;
import com.safety.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyController {

    @Autowired
    private AlertService alertService;

    @Autowired
    private AuthTokenService authTokenService;

    @PostMapping("/panic")
    public ResponseEntity<ApiResponse<Map<String, Object>>> panic(
            @RequestHeader("Authorization") String authorization,
            @RequestParam Double latitude,
            @RequestParam Double longitude) {
        validateCoordinates(latitude, longitude);
        User user = authTokenService.requireUser(authorization);
        PanicResult result = alertService.triggerEmergency(user, latitude, longitude);

        Map<String, Object> payload = new HashMap<>();
        payload.put("alert", result.getAlert());
        payload.put("contactsNotified", result.getContactsNotified());
        payload.put("smsSent", result.getSmsSent());
        payload.put("emailsSent", result.getEmailsSent());
        payload.put("deliveries", result.getDeliveries());

        return ResponseEntity.ok(ApiResponse.ok(result.getDetail(), payload));
    }

    @PostMapping("/alerts/{id}/resolve")
    @PutMapping("/alerts/{id}/resolve")
    @PatchMapping("/alerts/{id}/resolve")
    public ResponseEntity<ApiResponse<AlertDto>> resolve(
            @RequestHeader("Authorization") String authorization,
            @PathVariable Long id,
            @RequestParam(required = false) String note,
            @Valid @RequestBody(required = false) ResolveAlertRequest request) {
        User user = authTokenService.requireUser(authorization);
        String resolvedNote = note;
        if ((resolvedNote == null || resolvedNote.isBlank()) && request != null) {
            resolvedNote = request.getNote();
        }
        AlertDto updated = alertService.resolveAlert(user, id, resolvedNote);
        return ResponseEntity.ok(ApiResponse.ok("Alert marked as resolved. You are safe.", updated));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<AlertDto>>> history(
            @RequestHeader("Authorization") String authorization) {
        User user = authTokenService.requireUser(authorization);
        return ResponseEntity.ok(ApiResponse.ok("Alert history loaded.",
                alertService.getUserAlerts(user)));
    }

    private void validateCoordinates(Double latitude, Double longitude) {
        if (latitude == null || longitude == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Location coordinates are required.");
        }
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid GPS coordinates.");
        }
    }
}
