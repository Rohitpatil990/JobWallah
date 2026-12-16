package com.jobwallah.payment;

import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.config.AppProperties;
import com.jobwallah.payment.dto.PaymentDtos.StatusResponse;
import com.jobwallah.payment.dto.PaymentDtos.VerifyRequest;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final AppProperties properties;
    private final RestClient externalApiRestClient;

    @Transactional
    public Map<String, Object> createOrder(String userId) {
        if (properties.getRazorpay().getKeyId().isBlank()
                || properties.getRazorpay().getKeySecret().isBlank()) {
            throw new IllegalStateException("Razorpay keys not configured");
        }
        String receipt = "receipt_" + System.currentTimeMillis();
        Map<String, Object> request = Map.of(
                "amount", properties.getRazorpay().getPremiumAmountPaise(),
                "currency", properties.getRazorpay().getCurrency(),
                "receipt", receipt,
                "notes", Map.of("userId", userId, "plan", properties.getRazorpay().getPlanName())
        );
        Map<?, ?> order = externalApiRestClient.post()
                .uri(properties.getRazorpay().getBaseUrl() + "/orders")
                .headers(headers -> headers.setBasicAuth(
                        properties.getRazorpay().getKeyId(),
                        properties.getRazorpay().getKeySecret()
                ))
                .body(request)
                .retrieve()
                .body(Map.class);
        String orderId = String.valueOf(order.get("id"));
        User user = userRepository.findById(userId).orElseThrow();
        user.setRazorpayOrderId(orderId);
        userRepository.save(user);
        return Map.of("success", true, "order", Map.of(
                "id", orderId,
                "amount", properties.getRazorpay().getPremiumAmountPaise(),
                "currency", properties.getRazorpay().getCurrency()
        ));
    }

    @Transactional
    public Map<String, Object> verify(String userId, VerifyRequest request) {
        String payload = request.razorpay_order_id() + "|" + request.razorpay_payment_id();
        String expected;
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    properties.getRazorpay().getKeySecret().getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            ));
            expected = Base64.getUrlEncoder().withoutPadding().encodeToString(
                    mac.doFinal(payload.getBytes(StandardCharsets.UTF_8))
            );
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to verify Razorpay signature", ex);
        }
        String hexExpected = hmacHex(payload);
        if (!constantTimeEquals(hexExpected, request.razorpay_signature())) {
            throw new BadRequestException("Payment verification failed");
        }

        if (paymentRepository.findByRazorpayPaymentId(request.razorpay_payment_id()).isPresent()) {
            return Map.of("success", true, "message", "Payment verified successfully");
        }
        User user = userRepository.findById(userId).orElseThrow();
        user.setPremium(true);
        user.setPremiumPurchaseDate(Instant.now());
        user.setRazorpayOrderId(request.razorpay_order_id());
        user.setRazorpayPaymentId(request.razorpay_payment_id());
        userRepository.save(user);

        Payment payment = new Payment();
        payment.setUser(user);
        payment.setRazorpayOrderId(request.razorpay_order_id());
        payment.setRazorpayPaymentId(request.razorpay_payment_id());
        payment.setAmount(properties.getRazorpay().getPremiumAmountInr());
        payment.setCurrency(properties.getRazorpay().getCurrency());
        payment.setStatus(PaymentStatus.completed);
        payment.setPlan(properties.getRazorpay().getPlanName());
        paymentRepository.save(payment);
        return Map.of("success", true, "message", "Payment verified successfully");
    }

    @Transactional(readOnly = true)
    public StatusResponse status(String userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return new StatusResponse(true, user.isPremium(), user.getPremiumPurchaseDate());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> totals() {
        List<Payment> payments = paymentRepository.findAllByOrderByCreatedAtDesc();
        List<Map<String, Object>> details = new ArrayList<>();
        for (Payment payment : payments) {
            Map<String, Object> detail = new HashMap<>();
            detail.put("name", payment.getUser().getName());
            detail.put("email", payment.getUser().getEmail());
            detail.put("amount", payment.getAmount());
            detail.put("currency", payment.getCurrency());
            detail.put("plan", payment.getPlan());
            detail.put("createdAt", payment.getCreatedAt());
            details.add(detail);
        }
        return Map.of(
                "success", true,
                "totalPayments", payments.size(),
                "totalAmount", paymentRepository.sumAmount(),
                "currency", properties.getRazorpay().getCurrency(),
                "paymentDetails", details
        );
    }

    private String hmacHex(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    properties.getRazorpay().getKeySecret().getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            ));
            byte[] bytes = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder();
            for (byte value : bytes) result.append(String.format("%02x", value));
            return result.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to verify Razorpay signature", ex);
        }
    }

    private boolean constantTimeEquals(String left, String right) {
        if (left.length() != right.length()) return false;
        int result = 0;
        for (int i = 0; i < left.length(); i++) result |= left.charAt(i) ^ right.charAt(i);
        return result == 0;
    }
}
