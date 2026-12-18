package com.jobwallah.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.common.util.RetryExecutor;
import com.jobwallah.config.AppProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;

class GeminiClientTest {
    private AppProperties properties;
    private MockRestServiceServer server;
    private GeminiClient client;

    @BeforeEach
    void setUp() {
        properties = new AppProperties();
        properties.getGemini().setApiKey("test-api-key");
        properties.getGemini().setModel("gemini-3.1-flash-lite");
        properties.getGemini().setBaseUrl(
                "https://generativelanguage.googleapis.com/v1beta/interactions");

        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new GeminiClient(properties, builder.build(), new ObjectMapper(), new RetryExecutor());
    }

    @Test
    void generatesStructuredJsonWithoutStoringTheInteraction() {
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "test-api-key"))
                .andExpect(header("Api-Revision", "2026-05-20"))
                .andExpect(content().json("""
                        {
                          "model": "gemini-3.1-flash-lite",
                          "input": "Analyze this resume",
                          "store": false,
                          "response_format": {
                            "type": "text",
                            "mime_type": "application/json",
                            "schema": {"type": "object"}
                          }
                        }
                        """))
                .andRespond(withSuccess("""
                        {
                          "steps": [
                            {
                              "type": "model_output",
                              "content": [
                                {"type": "text", "text": "{\\\"overallScore\\\":85}"}
                              ]
                            }
                          ]
                        }
                        """, MediaType.APPLICATION_OCTET_STREAM));

        assertEquals(
                "{\"overallScore\":85}",
                client.generateJson("Analyze this resume", Map.of("type", "object"))
        );
        server.verify();
    }

    @Test
    void extractsPlainTextForOtherAiFeatures() {
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("""
                        {
                          "model": "gemini-3.1-flash-lite",
                          "input": "Draft an email",
                          "store": false
                        }
                        """))
                .andRespond(withSuccess("""
                        {
                          "steps": [
                            {"type": "user_input", "content": [{"type": "text", "text": "Draft an email"}]},
                            {"type": "model_output", "content": [{"type": "text", "text": "Hello"}]}
                          ]
                        }
                        """, MediaType.APPLICATION_JSON));

        assertEquals("Hello", client.generate("Draft an email"));
        server.verify();
    }

    @Test
    void reportsWhenGeminiApiKeyIsMissing() {
        properties.getGemini().setApiKey(" ");

        ExternalServiceException exception = assertThrows(
                ExternalServiceException.class, () -> client.generate("Test prompt"));

        assertEquals("Gemini API key is not configured", exception.getMessage());
    }

    @Test
    void retriesTemporaryGeminiCapacityErrors() {
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"error\":{\"message\":\"temporarily busy\"}}"));
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andRespond(withSuccess("""
                        {
                          "steps": [
                            {"type": "model_output", "content": [{"type": "text", "text": "Recovered"}]}
                          ]
                        }
                        """, MediaType.APPLICATION_JSON));

        assertEquals("Recovered", client.generate("Retry this request"));
        server.verify();
    }

    @Test
    void doesNotRetryNonTransientGeminiErrors() {
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"error\":{\"message\":\"invalid request\"}}"));

        ExternalServiceException exception = assertThrows(
                ExternalServiceException.class, () -> client.generate("Invalid request"));

        assertTrue(exception.getMessage().contains("HTTP 400"));
        server.verify();
    }

    @Test
    void doesNotRetryWhenTheGeminiResponseTimesOut() {
        server.expect(requestTo(properties.getGemini().getBaseUrl()))
                .andRespond(withException(new IOException("read timed out")));

        ExternalServiceException exception = assertThrows(
                ExternalServiceException.class, () -> client.generate("Timed-out request"));

        assertTrue(exception.getMessage().contains("timeout"));
        server.verify();
    }
}
