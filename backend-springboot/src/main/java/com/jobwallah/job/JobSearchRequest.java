package com.jobwallah.job;

import jakarta.validation.constraints.NotBlank;

public record JobSearchRequest(
        @NotBlank(message = "Keyword is required") String keyword,
        String location,
        String jobType,
        String remoteFilter,
        String experienceLevel,
        String dateSincePosted
) {}
