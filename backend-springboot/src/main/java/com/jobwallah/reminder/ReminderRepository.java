package com.jobwallah.reminder;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ReminderRepository extends JpaRepository<Reminder, String> {
    List<Reminder> findAllByUserIdOrderByRemindAtAsc(String userId);
    List<Reminder> findAllByUserIdAndApplicationIdOrderByRemindAtAsc(String userId, String applicationId);
    Optional<Reminder> findByIdAndUserId(String id, String userId);
    List<Reminder> findAllByRemindAtLessThanEqualAndCompletedFalseAndEmailSentFalse(Instant time);
}
