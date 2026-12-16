package com.jobwallah.payment;

import com.jobwallah.payment.dto.PaymentDtos.StatusResponse;
import com.jobwallah.payment.dto.PaymentDtos.VerifyRequest;
import com.jobwallah.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public Map<String, Object> createOrder(@AuthenticationPrincipal UserPrincipal principal) {
        return paymentService.createOrder(principal.getId());
    }

    @PostMapping("/verify")
    public Map<String, Object> verify(@AuthenticationPrincipal UserPrincipal principal,
                                      @Valid @RequestBody VerifyRequest request) {
        return paymentService.verify(principal.getId(), request);
    }

    @GetMapping("/status")
    public StatusResponse status(@AuthenticationPrincipal UserPrincipal principal) {
        return paymentService.status(principal.getId());
    }

    @GetMapping("/total")
    public Map<String, Object> totals(@AuthenticationPrincipal UserPrincipal principal) {
        return paymentService.totals();
    }
}
