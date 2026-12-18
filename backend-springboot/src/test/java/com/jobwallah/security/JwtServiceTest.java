package com.jobwallah.security;

import com.jobwallah.config.AppProperties;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {
    @Test
    void rejectsSigningSecretShorterThan256Bits() {
        AppProperties properties = new AppProperties();
        properties.getJwt().setSecret("too-short");

        assertThrows(IllegalArgumentException.class, () -> new JwtService(properties));
    }

    @Test
    void acceptsSigningSecretOfAtLeast256Bits() {
        AppProperties properties = new AppProperties();
        properties.getJwt().setSecret("0123456789abcdef0123456789abcdef");

        assertDoesNotThrow(() -> new JwtService(properties));
    }
}
