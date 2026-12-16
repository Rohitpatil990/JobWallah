package com.jobwallah.application;

import com.jobwallah.application.dto.ApplicationDtos.ApplicationRequest;
import com.jobwallah.application.dto.ApplicationDtos.ApplicationResponse;
import com.jobwallah.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/application")
@RequiredArgsConstructor
public class ApplicationController {
    private final ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ApplicationRequest request
    ) {
        ApplicationResponse application = applicationService.create(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Application created successfully",
                "application", application
        ));
    }

    @GetMapping
    public Map<String, Object> getAll(@AuthenticationPrincipal UserPrincipal principal) {
        List<ApplicationResponse> applications = applicationService.getAll(principal.getId());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", "Applications fetched successfully");
        body.put("applications", applications);
        return body;
    }

    @GetMapping("/{id}")
    public Map<String, Object> getById(@AuthenticationPrincipal UserPrincipal principal,
                                       @PathVariable String id) {
        ApplicationResponse application = applicationService.getById(id, principal.getId());
        return Map.of("message", "Application fetched successfully", "application", application);
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal UserPrincipal principal,
                                      @PathVariable String id,
                                      @Valid @RequestBody ApplicationRequest request) {
        ApplicationResponse application = applicationService.update(id, principal.getId(), request);
        return Map.of("message", "Application updated successfully", "updatedApplication", application);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@AuthenticationPrincipal UserPrincipal principal,
                                      @PathVariable String id) {
        applicationService.delete(id, principal.getId());
        return Map.of("message", "Application deleted successfully");
    }
}
