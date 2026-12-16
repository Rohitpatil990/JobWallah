package com.jobwallah.ai;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.common.util.RetryExecutor;
import com.jobwallah.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class GeminiClient {
    private final AppProperties properties;
    private final RestClient geminiRestClient;
    private final ObjectMapper objectMapper;
    private final RetryExecutor retryExecutor;

    public String generate(String prompt) {
        return generate(prompt, null);
    }

    public String generateJson(String prompt, Map<String, Object> responseSchema) {
        return generate(prompt, responseSchema);
    }

    private String generate(String prompt, Map<String, Object> responseSchema) {
        if (properties.getGemini().getApiKey() == null
                || properties.getGemini().getApiKey().isBlank()) {
            throw new ExternalServiceException("Gemini API key is not configured");
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", properties.getGemini().getModel());
        body.put("input", prompt);
        body.put("store", false);
        if (responseSchema != null) {
            body.put("response_format", Map.of(
                    "type", "text",
                    "mime_type", "application/json",
                    "schema", responseSchema
            ));
        }

        String responseBody;
        try {
            responseBody = retryExecutor.executeWithRetry(
                    "Gemini request",
                    properties.getGemini().getMaxRetries(),
                    300,
                    ex -> ex instanceof RetryableGeminiException,
                    () -> sendRequest(body)
            );
        } catch (RetryableGeminiException ex) {
            throw new ExternalServiceException(
                    "Gemini is temporarily busy or unavailable. Please try again shortly.",
                    ex
            );
        } catch (ExternalServiceException ex) {
            throw ex;
        }

        if (responseBody == null || responseBody.isBlank()) {
            throw new ExternalServiceException("Gemini returned an empty response");
        }

        Map<?, ?> response;
        try {
            response = objectMapper.readValue(responseBody, Map.class);
        } catch (JsonProcessingException ex) {
            throw new ExternalServiceException("Gemini returned an invalid response", ex);
        }

        Object rawSteps = response.get("steps");
        if (!(rawSteps instanceof List<?> steps)) {
            throw new ExternalServiceException("Gemini returned no output steps");
        }

        for (int i = steps.size() - 1; i >= 0; i--) {
            if (!(steps.get(i) instanceof Map<?, ?> step)
                    || !"model_output".equals(step.get("type"))
                    || !(step.get("content") instanceof List<?> content)) {
                continue;
            }

            StringBuilder output = new StringBuilder();
            for (Object item : content) {
                if (item instanceof Map<?, ?> part && part.get("text") instanceof String text) {
                    output.append(text);
                }
            }
            if (!output.isEmpty()) {
                return output.toString();
            }
        }

        throw new ExternalServiceException("Gemini returned no generated text");
    }

    private String sendRequest(Map<String, Object> body) {
        try {
            return geminiRestClient.post()
                    .uri(properties.getGemini().getBaseUrl())
                    .header("x-goog-api-key", properties.getGemini().getApiKey())
                    .header("Api-Revision", "2026-05-20")
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(body)
                    .exchange((request, response) -> {
                        String bodyText = StreamUtils.copyToString(response.getBody(), StandardCharsets.UTF_8);
                        HttpStatusCode status = response.getStatusCode();
                        if (!status.is2xxSuccessful()) {
                            String message = "Gemini request failed: HTTP " + status + " " + bodyText;
                            if (status.is5xxServerError() || status.value() == 429) {
                                throw new RetryableGeminiException(message);
                            }
                            throw new ExternalServiceException(message);
                        }
                        return bodyText;
                    });
        } catch (RetryableGeminiException | ExternalServiceException ex) {
            throw ex;
        } catch (RestClientException ex) {
            throw new ExternalServiceException(
                    "Gemini request failed due to a connection or response timeout",
                    ex
            );
        }
    }

    private static class RetryableGeminiException extends RuntimeException {
        private RetryableGeminiException(String message) {
            super(message);
        }

        private RetryableGeminiException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
