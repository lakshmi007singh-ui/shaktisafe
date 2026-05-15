package com.safety.service;

import com.safety.dto.request.LoginRequest;
import com.safety.dto.request.RegisterRequest;
import com.safety.dto.response.AuthData;
import com.safety.exception.ApiException;
import com.safety.model.User;
import com.safety.repository.UserRepository;
import com.safety.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Transactional
    public void register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email) || userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone().trim());
        userRepository.save(user);
    }

    public AuthData login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        String token = jwtUtil.generateToken(email);
        return new AuthData(token, user.getName(), user.getEmail(), user.getPhone());
    }

    public AuthData sessionFor(User user) {
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthData(token, user.getName(), user.getEmail(), user.getPhone());
    }
}
