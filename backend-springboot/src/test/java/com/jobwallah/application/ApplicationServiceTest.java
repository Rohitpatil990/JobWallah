package com.jobwallah.application;

import com.jobwallah.application.dto.ApplicationDtos.ApplicationRequest;
import com.jobwallah.common.exception.ResourceNotFoundException;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {
    @Mock
    private ApplicationRepository applicationRepository;
    @Mock
    private UserRepository userRepository;
    @InjectMocks
    private ApplicationService applicationService;

    @Test
    void getByIdRejectsResourceOutsideAuthenticatedOwner() {
        when(applicationRepository.findByIdAndUserId("app-1", "user-1"))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> applicationService.getById("app-1", "user-1"));
    }

    @Test
    void createAssociatesApplicationWithAuthenticatedUser() {
        User user = new User();
        user.setId("user-1");
        when(userRepository.getReferenceById("user-1")).thenReturn(user);
        when(applicationRepository.save(org.mockito.ArgumentMatchers.any(JobApplication.class)))
                .thenAnswer(invocation -> {
                    JobApplication application = invocation.getArgument(0);
                    application.setId("app-1");
                    return application;
                });

        String notes = "Location: Remote\nListing: https://jobs.example.com/developer";
        ApplicationRequest request = new ApplicationRequest(
                "Acme", "Developer", ApplicationStatus.Applied, null, notes);

        var response = applicationService.create("user-1", request);

        assertEquals(notes, response.notes());
        verify(applicationRepository).save(org.mockito.ArgumentMatchers.argThat(application ->
                application.getUser() == user
                        && "Acme".equals(application.getCompany())
                        && "Developer".equals(application.getRole())
                        && notes.equals(application.getNotes())));
    }
}
