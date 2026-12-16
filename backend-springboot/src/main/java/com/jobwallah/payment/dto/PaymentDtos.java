package com.jobwallah.payment.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public final class PaymentDtos {
    private PaymentDtos() {}

    public record VerifyRequest(
            @NotBlank String razorpay_order_id,
            @NotBlank String razorpay_payment_id,
            @NotBlank String razorpay_signature
    ) {}

    public record StatusResponse(boolean success, boolean isPremium, Instant premiumPurchaseDate) {}

    public record PaymentDetail(String name, String email, int amount, String currency, String plan, Instant createdAt) {}
}
