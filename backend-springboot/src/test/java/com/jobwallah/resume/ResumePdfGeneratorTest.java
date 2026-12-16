package com.jobwallah.resume;

import com.jobwallah.resume.dto.ResumeDtos.EducationDto;
import com.jobwallah.resume.dto.ResumeDtos.ExperienceDto;
import com.jobwallah.resume.dto.ResumeDtos.PersonalInfoDto;
import com.jobwallah.resume.dto.ResumeDtos.ProjectDto;
import com.jobwallah.resume.dto.ResumeDtos.ResumeRequest;
import com.jobwallah.resume.dto.ResumeDtos.SkillsDto;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ResumePdfGeneratorTest {

    private final ResumePdfGenerator generator = new ResumePdfGenerator();

    @Test
    void includesAllResumeSectionsAndContinuesAcrossPages() throws IOException {
        String longBullet = "Delivered reliable improvements for customer-facing workflows ".repeat(160);
        ResumeRequest resume = new ResumeRequest(
                "Professional Resume",
                new PersonalInfoDto("Jordan Example", "jordan@example.test", "555-0100",
                        "Toronto", "linkedin.com/in/jordan", "github.com/jordan"),
                "Software engineer focused on dependable services.",
                List.of(new EducationDto("Example University", "BSc Computer Science", "Toronto",
                        "2020", "2024")),
                List.of(new ExperienceDto("Software Engineer", "Example Company", "Toronto",
                        "2024", "Present", List.of(longBullet))),
                List.of(new ProjectDto("Job Tracker", List.of("Java", "Spring Boot"),
                        "2023", "2024", List.of("Built an application tracking service."))),
                new SkillsDto(List.of("Java"), List.of("Spring Boot"), List.of(),
                        List.of("MySQL"), List.of("Algorithms")),
                List.of("Completed a software engineering program.")
        );

        byte[] pdf = generator.generate(resume);
        try (PDDocument document = Loader.loadPDF(pdf)) {
            String text = new PDFTextStripper().getText(document);

            assertTrue(document.getNumberOfPages() > 1);
            assertTrue(text.contains("Jordan Example"));
            assertTrue(text.contains("Software Engineer | Example Company"));
            assertTrue(text.contains("Example University"));
            assertTrue(text.contains("Job Tracker"));
            assertTrue(text.contains("Languages: Java"));
            assertTrue(text.contains("Completed a software engineering program."));
            assertTrue(text.contains("dependable services."));
        }
    }
}
