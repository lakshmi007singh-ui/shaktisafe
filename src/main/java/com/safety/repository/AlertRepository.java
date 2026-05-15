package com.safety.repository;

import com.safety.model.Alert;
import com.safety.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByUserOrderByTimestampDesc(User user);
    List<Alert> findByStatus(String status);
}