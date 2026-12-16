package com.jobwallah.auth;

import com.jobwallah.auth.dto.LoginRequest;
import com.jobwallah.auth.dto.SignupRequest;
import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.common.exception.UnauthorizedException;
import com.jobwallah.security.JwtService;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import com.jobwallah.user.UserRole;
import com.jobwallah.user.dto.UserDto;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public record AuthResult(UserDto user, String token) {}

    @Transactional
    public AuthResult signup(SignupRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("User already exist");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.USER);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail());
        return new AuthResult(UserDto.from(saved), token);
    }

    @Transactional(readOnly = true)
    public AuthResult login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadRequestException("Sign up first"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadRequestException("Wrong credentials");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResult(UserDto.from(user), token);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Unauthorised"));
        return UserDto.from(user);
    }
}
