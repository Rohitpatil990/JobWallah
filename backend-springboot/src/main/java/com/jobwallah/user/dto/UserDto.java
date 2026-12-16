package com.jobwallah.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.jobwallah.user.User;

import java.time.Instant;

public record UserDto(
        @JsonProperty("_id") String id,
        String name,
        String email,
        int jobSearchCount,
        Instant lastJobSearch,
        @JsonProperty("isPremium") boolean isPremium,
        Instant premiumPurchaseDate,
        String razorpayOrderId,
        String razorpayPaymentId,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserDto from(User user) {
        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getJobSearchCount(),
                user.getLastJobSearch(),
                user.isPremium(),
                user.getPremiumPurchaseDate(),
                user.getRazorpayOrderId(),
                user.getRazorpayPaymentId(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
