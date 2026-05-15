package com.safety.repository;

import com.safety.model.EmergencyContact;
import com.safety.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Long> {
    List<EmergencyContact> findByUserOrderByIdDesc(User user);
    Optional<EmergencyContact> findByIdAndUser(Long id, User user);
    long countByUser(User user);
}
