package com.jobwallah.auth;

import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DemoAccountSeederTest {
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private Environment environment;
    @InjectMocks
    private DemoAccountSeeder demoAccountSeeder;

    @Test
    void doesNotSeedAnAccountWhenCredentialsAreNotConfigured() {
        when(environment.getProperty("DEMO_ACCOUNT_EMAIL", "")).thenReturn("");
        when(environment.getProperty("DEMO_ACCOUNT_PASSWORD", "")).thenReturn("");

        demoAccountSeeder.run(null);

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void rejectsPartiallyConfiguredCredentials() {
        when(environment.getProperty("DEMO_ACCOUNT_EMAIL", "")).thenReturn("demo@example.test");
        when(environment.getProperty("DEMO_ACCOUNT_PASSWORD", "")).thenReturn("");

        assertThrows(IllegalStateException.class, () -> demoAccountSeeder.run(null));

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void seedsOnlyWithConfiguredCredentials() {
        when(environment.getProperty("DEMO_ACCOUNT_EMAIL", "")).thenReturn("demo@example.test");
        when(environment.getProperty("DEMO_ACCOUNT_PASSWORD", "")).thenReturn("configured-password");
        when(environment.getProperty("DEMO_ACCOUNT_NAME", "Demo User")).thenReturn("Configured Demo");
        when(userRepository.existsByEmailIgnoreCase("demo@example.test")).thenReturn(false);
        when(passwordEncoder.encode("configured-password")).thenReturn("encoded-password");

        demoAccountSeeder.run(null);

        verify(userRepository).save(ArgumentMatchers.argThat((User user) ->
                "demo@example.test".equals(user.getEmail())
                        && "Configured Demo".equals(user.getName())
                        && "encoded-password".equals(user.getPasswordHash())));
    }
}
