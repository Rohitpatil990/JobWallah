package com.jobwallah.reminder;

import com.jobwallah.reminder.dto.ReminderDtos.ReminderRequest;
import com.jobwallah.reminder.dto.ReminderDtos.ReminderResponse;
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

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reminder")
@RequiredArgsConstructor
public class ReminderController {
    private final ReminderService reminderService;

    @PostMapping
    public ResponseEntity<ReminderResponse> create(@AuthenticationPrincipal UserPrincipal principal,
                                                   @Valid @RequestBody ReminderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reminderService.create(principal.getId(), request));
    }

    @GetMapping
    public List<ReminderResponse> getAll(@AuthenticationPrincipal UserPrincipal principal) {
        return reminderService.getAll(principal.getId());
    }

    @GetMapping("/application/{appId}")
    public List<ReminderResponse> getByApplication(@AuthenticationPrincipal UserPrincipal principal,
                                                   @PathVariable String appId) {
        return reminderService.getByApplication(principal.getId(), appId);
    }

    @PutMapping("/{id}")
    public ReminderResponse update(@AuthenticationPrincipal UserPrincipal principal,
                                   @PathVariable String id,
                                   @RequestBody ReminderRequest request) {
        return reminderService.update(id, principal.getId(), request);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@AuthenticationPrincipal UserPrincipal principal,
                                      @PathVariable String id) {
        reminderService.delete(id, principal.getId());
        return Map.of("message", "Reminder Deleted");
    }
}
