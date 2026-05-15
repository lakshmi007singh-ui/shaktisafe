package com.safety.controller;

import com.safety.dto.ApiResponse;
import com.safety.dto.request.LoginRequest;
import com.safety.dto.request.RegisterRequest;
import com.safety.dto.response.AuthData;
import com.safety.model.User;
import com.safety.security.AuthTokenService;
import com.safety.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private AuthTokenService authTokenService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful. Please login."));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthData>> login(@Valid @RequestBody LoginRequest request) {
        AuthData data = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful.", data));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthData>> me(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authTokenService.requireUser(authorization);
        AuthData data = new AuthData(null, user.getName(), user.getEmail(), user.getPhone());
        return ResponseEntity.ok(ApiResponse.ok("Session valid.", data));
    }
}
