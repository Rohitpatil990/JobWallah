package com.jobwallah.job;

import com.jobwallah.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobSearchController {
    private final JobSearchService jobSearchService;

    @PostMapping("/search")
    public Map<String, Object> search(@AuthenticationPrincipal UserPrincipal principal,
                                      @Valid @RequestBody JobSearchRequest request) {
        return jobSearchService.search(principal.getId(), request);
    }
}
