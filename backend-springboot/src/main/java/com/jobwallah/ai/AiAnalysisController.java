package com.jobwallah.ai;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobwallah.common.exception.BadRequestException;
import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.resume.ResumePdfExtractor;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-analysis")
@RequiredArgsConstructor
public class AiAnalysisController {

    public record AnalysisResult(
            Integer overallScore,
            List<String> matchedSkills,
            List<String> missingSkills,
            List<String> strengths,
            List<String> weaknesses,
            List<String> recommendations,
            Integer keywordMatch,
            Integer experienceMatch,
            String summary
    ) {}

    private final ResumePdfExtractor pdfExtractor;
    private final GeminiClient geminiClient;
    private final ObjectMapper objectMapper;

    @PostMapping("/analyze")
    public Map<String, Object> analyze(
            @RequestParam("jobDescription") String jobDescription,
            @RequestPart("resume") MultipartFile resume
    ) {
        if (jobDescription == null || jobDescription.isBlank()) {
            throw new BadRequestException("Job description is required");
        }
        String resumeText = pdfExtractor.extractText(resume);
        String prompt = "Compare this resume with the job description. Return only a valid JSON object "
                + "with integer scores from 0 to 100 for overallScore, keywordMatch, and experienceMatch; "
                + "string arrays for matchedSkills, missingSkills, strengths, weaknesses, and recommendations; "
                + "and a concise summary string. Do not include markdown or code fences.\n\n"
                + "RESUME:\n" + resumeText
                + "\n\nJOB DESCRIPTION:\n" + jobDescription;
        AnalysisResult analysis = parseAnalysis(geminiClient.generateJson(prompt));
        return Map.of(
                "message", "Analysis completed successfully",
                "analysis", analysis
        );
    }

    private AnalysisResult parseAnalysis(String response) {
        String json = response.trim();
        if (json.startsWith("```")) {
            json = json.replaceFirst("^```(?:json)?\\s*", "")
                    .replaceFirst("\\s*```$", "");
        }

        try {
            AnalysisResult result = objectMapper.readValue(json, AnalysisResult.class);
            if (!isScore(result.overallScore())
                    || !isScore(result.keywordMatch())
                    || !isScore(result.experienceMatch())
                    || result.matchedSkills() == null
                    || result.missingSkills() == null
                    || result.strengths() == null
                    || result.weaknesses() == null
                    || result.recommendations() == null
                    || result.summary() == null
                    || result.summary().isBlank()) {
                throw new ExternalServiceException("Gemini returned an incomplete resume analysis");
            }
            return result;
        } catch (JsonProcessingException ex) {
            throw new ExternalServiceException("Gemini returned an invalid resume analysis", ex);
        }
    }

    private boolean isScore(Integer score) {
        return score != null && score >= 0 && score <= 100;
    }
}
