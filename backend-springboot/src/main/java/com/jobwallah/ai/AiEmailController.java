package com.jobwallah.ai;

import com.jobwallah.application.ApplicationRepository;
import com.jobwallah.application.JobApplication;
import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiEmailController {
    private final GeminiClient geminiClient;
    private final ApplicationRepository applicationRepository;

    public record EmailRequest(
            @NotBlank(message = "emailType is required") String emailType,
            String applicationId,
            String customContext,
            String manualCompany,
            String manualRole
    ) {}

    @PostMapping("/generate")
    public Map<String, String> generate(@AuthenticationPrincipal UserPrincipal principal,
                                        @Valid @RequestBody EmailRequest request) {
        String company = request.manualCompany();
        String role = request.manualRole();
        if (request.applicationId() != null && !request.applicationId().isBlank()) {
            JobApplication application = applicationRepository
                    .findByIdAndUserId(request.applicationId(), principal.getId())
                    .orElseThrow(() -> new BadRequestException("Application not found"));
            company = application.getCompany();
            role = application.getRole();
        }
        String prompt = "Write a professional " + request.emailType()
                + " email for " + (company == null ? "" : company)
                + " for role " + (role == null ? "" : role) + ". "
                + "Additional context: " + (request.customContext() == null ? "" : request.customContext())
                + "\nReturn only the email body.";
        return Map.of("emailBody", geminiClient.generate(prompt));
    }
}
