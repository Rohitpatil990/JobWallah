package com.jobwallah.auth;

import com.jobwallah.auth.dto.AuthResponse;
import com.jobwallah.auth.dto.LoginRequest;
import com.jobwallah.auth.dto.SignupRequest;
import com.jobwallah.common.exception.UnauthorizedException;
import com.jobwallah.security.CookieService;
import com.jobwallah.security.UserPrincipal;
import com.jobwallah.user.dto.UserDto;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final CookieService cookieService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(
            @Valid @RequestBody SignupRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthResult result = authService.signup(request);
        cookieService.setAuthCookie(response, result.token());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponse("User has been created", result.user()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthResult result = authService.login(request);
        cookieService.setAuthCookie(response, result.token());
        return ResponseEntity.ok(new AuthResponse("User logged in", result.user()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(HttpServletResponse response) {
        cookieService.clearAuthCookie(response);
        return ResponseEntity.ok(Map.of("message", "User logged out"));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getMe(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Unauthorised");
        }
        UserDto user = authService.getCurrentUser(principal.getId());
        return ResponseEntity.ok(new AuthResponse("User found", user));
    }
}
