package com.jobwallah.resume;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, String> {

    List<Resume> findAllByUserIdOrderByCreatedAtDesc(String userId);

    Optional<Resume> findByIdAndUserId(String id, String userId);
}
