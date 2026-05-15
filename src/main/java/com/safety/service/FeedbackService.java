package com.safety.service;

import com.safety.dto.request.FeedbackRequest;
import com.safety.model.SiteFeedback;
import com.safety.repository.SiteFeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    @Autowired
    private SiteFeedbackRepository feedbackRepository;

    @Transactional
    public Map<String, Object> submit(FeedbackRequest request) {
        SiteFeedback f = new SiteFeedback();
        f.setName(request.getName() != null ? request.getName().trim() : "Anonymous");
        String email = request.getEmail() != null ? request.getEmail().trim() : "";
        f.setEmail(email.isEmpty() ? null : email);
        f.setRating(request.getRating());
        f.setMessage(request.getMessage().trim());
        f.setCreatedAt(LocalDateTime.now());
        feedbackRepository.save(f);
        return toMap(f);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getPublicSummary() {
        double avg = feedbackRepository.averageRating();
        long total = feedbackRepository.count();
        Map<String, Object> summary = new HashMap<>();
        summary.put("averageRating", Math.round(avg * 10.0) / 10.0);
        summary.put("totalReviews", total);
        summary.put("recent", feedbackRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(this::toPublicMap)
                .collect(Collectors.toList()));
        return summary;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllForAdmin() {
        return feedbackRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::toMap)
                .collect(Collectors.toList());
    }

    private Map<String, Object> toMap(SiteFeedback f) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", f.getId());
        m.put("name", f.getName());
        m.put("email", f.getEmail());
        m.put("rating", f.getRating());
        m.put("message", f.getMessage());
        m.put("time", f.getCreatedAt() != null
                ? f.getCreatedAt().toString().replace('T', ' ').substring(0, 19) : "");
        return m;
    }

    private Map<String, Object> toPublicMap(SiteFeedback f) {
        Map<String, Object> m = new HashMap<>();
        m.put("name", f.getName() != null ? f.getName() : "User");
        m.put("rating", f.getRating());
        m.put("message", f.getMessage());
        m.put("time", f.getCreatedAt() != null
                ? f.getCreatedAt().toString().replace('T', ' ').substring(0, 19) : "");
        return m;
    }
}
