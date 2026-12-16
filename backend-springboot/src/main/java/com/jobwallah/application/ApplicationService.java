package com.jobwallah.application;

import com.jobwallah.application.dto.ApplicationDtos.ApplicationRequest;
import com.jobwallah.application.dto.ApplicationDtos.ApplicationResponse;
import com.jobwallah.common.exception.ResourceNotFoundException;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    @Transactional
    public ApplicationResponse create(String userId, ApplicationRequest request) {
        User user = userRepository.getReferenceById(userId);
        JobApplication application = new JobApplication();
        application.setUser(user);
        apply(application, request);
        return ApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getAll(String userId) {
        return applicationRepository.findAllByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(ApplicationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getById(String id, String userId) {
        return ApplicationResponse.from(applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found")));
    }

    @Transactional
    public ApplicationResponse update(String id, String userId, ApplicationRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        apply(application, request);
        return ApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional
    public void delete(String id, String userId) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        applicationRepository.delete(application);
    }

    private void apply(JobApplication application, ApplicationRequest request) {
        application.setCompany(request.company().trim());
        application.setRole(request.role().trim());
        application.setStatus(request.status() != null ? request.status() : ApplicationStatus.Applied);
        application.setAppliedDate(request.appliedDate());
        application.setNotes(request.notes());
    }
}
