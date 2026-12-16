package com.jobwallah.application;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<JobApplication, String> {
    List<JobApplication> findAllByUserIdOrderByCreatedAtDesc(String userId);
    Optional<JobApplication> findByIdAndUserId(String id, String userId);
}
