package com.safety.security;

import com.safety.exception.ApiException;
import com.safety.model.User;
import com.safety.repository.UserRepository;
import com.safety.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class AuthTokenService {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    public User requireUser(String authorizationHeader) {
        String email = requireEmail(authorizationHeader);
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found. Please login again."));
    }

    public String requireEmail(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please login first.");
        }
        String token = authorizationHeader.substring(7).trim();
        if (!jwtUtil.isTokenValid(token)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Session expired. Please login again.");
        }
        return jwtUtil.extractEmail(token);
    }
}
