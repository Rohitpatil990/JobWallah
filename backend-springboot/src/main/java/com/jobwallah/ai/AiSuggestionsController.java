package com.jobwallah.ai;

import com.jobwallah.common.exception.BadRequestException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-suggestions")
@RequiredArgsConstructor
public class AiSuggestionsController {
    private final GeminiClient geminiClient;

    public record ImproveContentRequest(
            @NotBlank(message = "Content is required") String content,
            Integer numberOfPoints
    ) {}

    public record ImproveSummaryRequest(
            @NotBlank(message = "Content is required") String content
    ) {}

    @PostMapping("/improve-content")
    public Map<String, Object> improveContent(@Valid @RequestBody ImproveContentRequest request) {
        if (request.numberOfPoints() == null
                || request.numberOfPoints() < 1
                || request.numberOfPoints() > 10) {
            throw new BadRequestException("Number of points must be between 1 and 10");
        }
        String prompt = "Improve this resume content into "
                + request.numberOfPoints()
                + " concise achievement-oriented bullet points. Return only the bullets:\n"
                + request.content();
        String text = geminiClient.generate(prompt);
        List<String> points = text.lines()
                .map(line -> line.replaceFirst("^[-*\\d.\\s]+", "").trim())
                .filter(line -> !line.isBlank())
                .toList();
        return Map.of("message", "Content improved successfully", "points", points);
    }

    @PostMapping("/improve-summary")
    public Map<String, Object> improveSummary(@Valid @RequestBody ImproveSummaryRequest request) {
        String prompt = "Rewrite this resume summary professionally and concisely. "
                + "Return only the summary:\n" + request.content();
        return Map.of(
                "message", "Summary improved successfully",
                "summary", geminiClient.generate(prompt)
        );
    }
}
