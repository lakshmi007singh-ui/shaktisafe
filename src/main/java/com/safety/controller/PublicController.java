package com.safety.controller;

import com.safety.dto.ApiResponse;
import com.safety.dto.ChatRequest;
import com.safety.dto.request.FeedbackRequest;
import com.safety.service.AdminService;
import com.safety.service.ChatService;
import com.safety.service.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private ChatService chatService;

    @Autowired
    private FeedbackService feedbackService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> stats() {
        return ResponseEntity.ok(ApiResponse.ok("Stats loaded.", adminService.getStats()));
    }

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<Map<String, String>>> chat(@Valid @RequestBody ChatRequest request) {
        String reply = chatService.reply(request.getMessage());
        return ResponseEntity.ok(ApiResponse.ok("Reply sent.", Map.of("reply", reply)));
    }

    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse<Map<String, Object>>> feedbackSummary() {
        return ResponseEntity.ok(ApiResponse.ok("Feedback summary loaded.", feedbackService.getPublicSummary()));
    }

    @PostMapping("/feedback")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitFeedback(
            @Valid @RequestBody FeedbackRequest request) {
        Map<String, Object> saved = feedbackService.submit(request);
        return ResponseEntity.ok(ApiResponse.ok("Thank you for your feedback!", saved));
    }
}
