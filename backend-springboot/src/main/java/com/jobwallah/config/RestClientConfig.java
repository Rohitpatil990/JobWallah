package com.jobwallah.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient geminiRestClient(AppProperties properties) {
        return buildRestClient(properties.getGemini().getTimeoutSeconds());
    }

    @Bean
    public RestClient externalApiRestClient(AppProperties properties) {
        return buildRestClient(properties.getJobs().getTimeoutSeconds());
    }

    private RestClient buildRestClient(int readTimeoutSeconds) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout((int) Duration.ofSeconds(5).toMillis());
        factory.setReadTimeout((int) Duration.ofSeconds(readTimeoutSeconds).toMillis());
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }
}
