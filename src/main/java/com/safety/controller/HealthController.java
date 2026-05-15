package com.safety.controller;

import com.safety.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @Autowired
    private Environment environment;

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        Map<String, String> info = new HashMap<>();
        info.put("status", "UP");
        info.put("application", "ShaktiSafe");
        info.put("profile", String.join(",", environment.getActiveProfiles()));
        return ResponseEntity.ok(ApiResponse.ok("Server is running.", info));
    }
}
