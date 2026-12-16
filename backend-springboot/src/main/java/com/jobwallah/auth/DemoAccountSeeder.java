package com.jobwallah.auth;

import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import com.jobwallah.user.UserRole;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Optionally creates a demo account when credentials are provided through the environment.
 */
@Component
@RequiredArgsConstructor
public class DemoAccountSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoAccountSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String demoEmail = environment.getProperty("DEMO_ACCOUNT_EMAIL", "").trim();
        String demoPassword = environment.getProperty("DEMO_ACCOUNT_PASSWORD", "");
        if (demoEmail.isEmpty() && demoPassword.isEmpty()) {
            return;
        }
        if (demoEmail.isEmpty() || demoPassword.isBlank()) {
            throw new IllegalStateException(
                    "Both DEMO_ACCOUNT_EMAIL and DEMO_ACCOUNT_PASSWORD must be configured to seed a demo account");
        }
        if (!userRepository.existsByEmailIgnoreCase(demoEmail)) {
            User demo = new User();
            demo.setName(environment.getProperty("DEMO_ACCOUNT_NAME", "Demo User"));
            demo.setEmail(demoEmail);
            demo.setPasswordHash(passwordEncoder.encode(demoPassword));
            demo.setRole(UserRole.USER);
            userRepository.save(demo);
            log.info("Seeded configured demo account");
        }
    }
}
