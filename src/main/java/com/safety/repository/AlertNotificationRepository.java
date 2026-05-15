package com.safety.repository;

import com.safety.model.Alert;
import com.safety.model.AlertNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertNotificationRepository extends JpaRepository<AlertNotification, Long> {
    List<AlertNotification> findByAlertOrderByIdAsc(Alert alert);
}
