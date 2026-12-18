package com.jobwallah.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Jwt jwt = new Jwt();
    private final Cookie cookie = new Cookie();
    private final Cors cors = new Cors();
    private final Gemini gemini = new Gemini();
    private final Razorpay razorpay = new Razorpay();
    private final Jobs jobs = new Jobs();
    private final Mail mail = new Mail();

    @Getter
    @Setter
    public static class Jwt {
        private String secret;
        private long expirationMs = 604800000L;
    }

    @Getter
    @Setter
    public static class Cookie {
        private String name = "token";
        private boolean secure = false;
        private String sameSite = "Lax";
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();
    }

    @Getter
    @Setter
    public static class Gemini {
        private String apiKey;
        private String model = "gemini-3.1-flash-lite";
        private String baseUrl = "https://generativelanguage.googleapis.com/v1beta/interactions";
        private int timeoutSeconds = 30;
        private int maxRetries = 2;
    }

    @Getter
    @Setter
    public static class Razorpay {
        private String keyId = "";
        private String keySecret = "";
        private String baseUrl = "https://api.razorpay.com/v1";
        private int premiumAmountPaise = 12900;
        private int premiumAmountInr = 129;
        private String currency = "INR";
        private String planName = "premium_lifetime";
    }

    @Getter
    @Setter
    public static class Jobs {
        private int freeDailyLimit = 3;
        private String serpapiKey;
        private String serpapiBaseUrl = "https://serpapi.com/search";
        private String linkedinBaseUrl = "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search";
        private int timeoutSeconds = 10;
    }

    @Getter
    @Setter
    public static class Mail {
        private String fromName = "Trackly";
        private boolean enabled = false;
    }
}
