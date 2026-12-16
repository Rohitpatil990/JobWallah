package com.jobwallah.ai;

import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class GeminiClient {
    private final AppProperties properties;
    private final RestClient geminiRestClient;

    public String generate(String prompt) {
        return generate(prompt, false);
    }

    public String generateJson(String prompt) {
        return generate(prompt, true);
    }

    private String generate(String prompt, boolean jsonResponse) {
        if (properties.getGemini().getApiKey() == null
                || properties.getGemini().getApiKey().isBlank()) {
            throw new ExternalServiceException("Gemini API key is not configured");
        }
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("contents", List.of(Map.of(
                    "parts", List.of(Map.of("text", prompt))
            )));
            if (jsonResponse) {
                body.put("generationConfig", Map.of("responseMimeType", "application/json"));
            }
            String uri = properties.getGemini().getBaseUrl()
                    + "/" + properties.getGemini().getModel()
                    + ":generateContent";
            Map<?, ?> response = geminiRestClient.post()
                    .uri(uri)
                    .header("x-goog-api-key", properties.getGemini().getApiKey())
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            Object candidates = response == null ? null : response.get("candidates");
            if (!(candidates instanceof List<?> list) || list.isEmpty()) {
                throw new ExternalServiceException("Gemini returned no candidates");
            }
            Map<?, ?> candidate = (Map<?, ?>) list.get(0);
            Map<?, ?> content = (Map<?, ?>) candidate.get("content");
            Object parts = content == null ? null : content.get("parts");
            if (!(parts instanceof List<?> partList) || partList.isEmpty()) {
                throw new ExternalServiceException("Gemini returned invalid response");
            }
            Object text = ((Map<?, ?>) partList.get(0)).get("text");
            if (text == null) throw new ExternalServiceException("Gemini returned invalid response");
            return text.toString();
        } catch (ExternalServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ExternalServiceException("Gemini request failed: " + ex.getMessage());
        }
    }
}
