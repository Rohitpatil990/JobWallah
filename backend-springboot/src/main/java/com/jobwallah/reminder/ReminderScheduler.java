package com.jobwallah.reminder;

import com.jobwallah.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ReminderScheduler {
    private final ReminderRepository reminderRepository;
    private final JavaMailSender mailSender;
    private final AppProperties properties;
    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Scheduled(fixedDelayString = "${app.reminder.scan-delay-ms:300000}")
    @Transactional
    public void processDueReminders() {
        if (!properties.getMail().isEnabled()) return;
        List<Reminder> reminders = reminderRepository
                .findAllByRemindAtLessThanEqualAndCompletedFalseAndEmailSentFalse(Instant.now());
        for (Reminder reminder : reminders) {
            if (reminder.getUser() == null || reminder.getUser().getEmail() == null) continue;
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(properties.getMail().getFromName()
                        + (fromAddress == null || fromAddress.isBlank() ? "" : " <" + fromAddress + ">"));
                message.setTo(reminder.getUser().getEmail());
                message.setSubject("Trackly Reminder");
                message.setText("Reminder : " + reminder.getTitle());
                mailSender.send(message);
                reminder.setEmailSent(true);
                reminderRepository.save(reminder);
            } catch (Exception ignored) {
                // Leave emailSent false so a later scheduler pass can retry.
            }
        }
    }
}
