package com.jobwallah.payment;

import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.config.AppProperties;
import com.jobwallah.payment.dto.PaymentDtos.VerifyRequest;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private RestClient externalApiRestClient;
    private final AppProperties properties = new AppProperties();
    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        paymentService = new PaymentService(
                paymentRepository, userRepository, properties, externalApiRestClient);
    }

    @Test
    void verifyRejectsOrderThatDoesNotBelongToAuthenticatedUser() {
        User user = new User();
        user.setRazorpayOrderId("order-owned-by-another-user");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        properties.getRazorpay().setKeyId("test-key");
        properties.getRazorpay().setKeySecret("test-secret");

        VerifyRequest request = new VerifyRequest("other-order", "payment-1", "signature");

        assertThrows(BadRequestException.class, () -> paymentService.verify("user-1", request));
        verify(paymentRepository, never()).findByRazorpayPaymentId("payment-1");
    }

    @Test
    void verifyRejectsWhenRazorpayKeysAreNotConfigured() {
        VerifyRequest request = new VerifyRequest("order-1", "payment-1", "signature");

        assertThrows(IllegalStateException.class, () -> paymentService.verify("user-1", request));
        verify(userRepository, never()).findById("user-1");
    }
}
