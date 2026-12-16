package com.jobwallah.auth.dto;

import com.jobwallah.user.dto.UserDto;

public record AuthResponse(
        String message,
        UserDto user
) {}
