package com.jobwallah.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobwallah.common.exception.ExternalServiceException;
import com.jobwallah.resume.ResumePdfExtractor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.mock.web.MockMultipartFile;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiAnalysisControllerTest {
    @Mock
    private ResumePdfExtractor pdfExtractor;
    @Mock
    private GeminiClient geminiClient;
    private AiAnalysisController controller;

    @BeforeEach
    void setUp() {
        controller = new AiAnalysisController(pdfExtractor, geminiClient, new ObjectMapper());
    }

    @Test
    void returnsStructuredAnalysisForTheFrontend() {
        MockMultipartFile file = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", new byte[]{1});
        when(pdfExtractor.extractText(file)).thenReturn("Resume content");
        when(geminiClient.generateJson(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.anyMap()
        )).thenReturn("""
                {
                  "overallScore": 82,
                  "matchedSkills": ["Java"],
                  "missingSkills": ["Kubernetes"],
                  "strengths": ["Relevant experience"],
                  "weaknesses": ["Limited cloud experience"],
                  "recommendations": ["Add project details"],
                  "keywordMatch": 75,
                  "experienceMatch": 80,
                  "summary": "A good match."
                }
                """);

        Map<String, Object> response = controller.analyze("Java developer", file);
        AiAnalysisController.AnalysisResult analysis =
                assertInstanceOf(AiAnalysisController.AnalysisResult.class, response.get("analysis"));

        assertEquals(82, analysis.overallScore());
        assertEquals(75, analysis.keywordMatch());
        assertEquals("Java", analysis.matchedSkills().get(0));
        verify(geminiClient).generateJson(
                org.mockito.ArgumentMatchers.contains("overallScore"),
                org.mockito.ArgumentMatchers.anyMap()
        );
    }

    @Test
    void rejectsMalformedGeminiAnalysisInsteadOfReturningAnIncompatiblePayload() {
        MockMultipartFile file = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", new byte[]{1});
        when(pdfExtractor.extractText(file)).thenReturn("Resume content");
        when(geminiClient.generateJson(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.anyMap()
        )).thenReturn("not JSON");

        assertThrows(ExternalServiceException.class,
                () -> controller.analyze("Java developer", file));
    }

    @Test
    void rejectsIncompleteGeminiAnalysis() {
        MockMultipartFile file = new MockMultipartFile(
                "resume", "resume.pdf", "application/pdf", new byte[]{1});
        when(pdfExtractor.extractText(file)).thenReturn("Resume content");
        when(geminiClient.generateJson(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.anyMap()
        )).thenReturn("""
                {"overallScore": 82}
                """);

        assertThrows(ExternalServiceException.class,
                () -> controller.analyze("Java developer", file));
    }
}
