package com.safety.repository;

import com.safety.model.SiteFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SiteFeedbackRepository extends JpaRepository<SiteFeedback, Long> {

    List<SiteFeedback> findTop10ByOrderByCreatedAtDesc();

    @Query("SELECT COALESCE(AVG(f.rating), 0) FROM SiteFeedback f")
    Double averageRating();

    long countByRating(int rating);
}
