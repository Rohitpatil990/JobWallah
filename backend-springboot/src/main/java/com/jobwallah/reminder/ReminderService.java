package com.jobwallah.reminder;

import com.jobwallah.application.ApplicationRepository;
import com.jobwallah.application.JobApplication;
import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.common.exception.ResourceNotFoundException;
import com.jobwallah.reminder.dto.ReminderDtos.ReminderRequest;
import com.jobwallah.reminder.dto.ReminderDtos.ReminderResponse;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReminderService {
    private final ReminderRepository reminderRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReminderResponse create(String userId, ReminderRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(request.applicationId(), userId)
                .orElseThrow(() -> new BadRequestException("Application not found"));
        Reminder reminder = new Reminder();
        reminder.setUser(userRepository.getReferenceById(userId));
        reminder.setApplication(application);
        reminder.setTitle(request.title().trim());
        reminder.setRemindAt(request.remindAt());
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> getAll(String userId) {
        return reminderRepository.findAllByUserIdOrderByRemindAtAsc(userId)
                .stream().map(ReminderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> getByApplication(String userId, String applicationId) {
        return reminderRepository.findAllByUserIdAndApplicationIdOrderByRemindAtAsc(userId, applicationId)
                .stream().map(ReminderResponse::from).toList();
    }

    @Transactional
    public ReminderResponse update(String id, String userId, ReminderRequest request) {
        Reminder reminder = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
        if (request.title() != null) reminder.setTitle(request.title().trim());
        if (request.remindAt() != null) reminder.setRemindAt(request.remindAt());
        if (request.completed() != null) reminder.setCompleted(request.completed());
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public void delete(String id, String userId) {
        Reminder reminder = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new BadRequestException("Reminder not found"));
        reminderRepository.delete(reminder);
    }
}
