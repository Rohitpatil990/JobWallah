package com.jobwallah.reminder.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.jobwallah.reminder.Reminder;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.Map;

public final class ReminderDtos {
    private ReminderDtos() {}

    public record ReminderRequest(
            @NotBlank(message = "All fields are required") String title,
            @NotNull(message = "All fields are required") Instant remindAt,
            @NotBlank(message = "All fields are required") String applicationId,
            Boolean completed
    ) {}

    public record ReminderResponse(
            @JsonProperty("_id")
            String id,
            String title,
            Instant remindAt,
            boolean completed,
            boolean emailSent,
            Object application
    ) {
        public static ReminderResponse from(Reminder reminder) {
            Object application = reminder.getApplication() == null ? null : Map.of(
                    "id", reminder.getApplication().getId(),
                    "company", reminder.getApplication().getCompany(),
                    "role", reminder.getApplication().getRole(),
                    "status", reminder.getApplication().getStatus()
            );
            return new ReminderResponse(reminder.getId(), reminder.getTitle(), reminder.getRemindAt(),
                    reminder.isCompleted(), reminder.isEmailSent(), application);
        }
    }
}
