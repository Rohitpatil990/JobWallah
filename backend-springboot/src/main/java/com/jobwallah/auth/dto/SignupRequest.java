package com.jobwallah.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SignupRequest(
        @NotBlank(message = "Please fill all the fields")
        @Size(max = 120, message = "Name must be at most 120 characters")
        String name,

        @NotBlank(message = "Please fill all the fields")
        @Email(message = "Please provide a valid email address")
        @Size(max = 191, message = "Email must be at most 191 characters")
        String email,

        @NotBlank(message = "Please fill all the fields")
        @Size(min = 6, max = 128, message = "Password must be between 6 and 128 characters")
        String password
) {}
