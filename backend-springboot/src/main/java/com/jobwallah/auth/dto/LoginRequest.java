package com.jobwallah.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Please fill all the fields")
        @Email(message = "Please provide a valid email address")
        String email,

        @NotBlank(message = "Please fill all the fields")
        String password
) {}
