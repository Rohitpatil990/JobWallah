package com.jobwallah.application.dto;

import com.jobwallah.application.ApplicationStatus;
import com.jobwallah.application.JobApplication;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.time.LocalDate;

public final class ApplicationDtos {
    private ApplicationDtos() {}

    public record ApplicationRequest(
            @NotBlank(message = "Company and Role fields are required") String company,
            @NotBlank(message = "Company and Role fields are required") String role,
            ApplicationStatus status,
            LocalDate appliedDate,
            String notes
    ) {}

    public record ApplicationResponse(
            @JsonProperty("_id")
            String id,
            String company,
            String role,
            ApplicationStatus status,
            LocalDate appliedDate,
            String notes,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ApplicationResponse from(JobApplication application) {
            return new ApplicationResponse(
                    application.getId(), application.getCompany(), application.getRole(),
                    application.getStatus(), application.getAppliedDate(), application.getNotes(),
                    application.getCreatedAt(), application.getUpdatedAt()
            );
        }
    }
}
