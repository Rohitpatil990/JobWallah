package com.jobwallah.resume;

import com.jobwallah.resume.dto.ResumeDtos.ResumeRequest;
import com.jobwallah.resume.dto.ResumeDtos.ResumeResponse;
import com.jobwallah.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
public class ResumeController {
    private final ResumeService resumeService;
    private final ResumePdfGenerator resumePdfGenerator;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ResumeRequest request
    ) {
        ResumeResponse resume = resumeService.createResume(principal.getId(), request);
        return ResponseEntity.status(201).body(Map.of(
                "message", "Resume created successfully",
                "resume", resume
        ));
    }

    @GetMapping
    public Map<String, Object> getAll(@AuthenticationPrincipal UserPrincipal principal) {
        List<ResumeResponse> resumes = resumeService.getResumes(principal.getId());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", "Resumes fetched successfully");
        body.put("resumes", resumes);
        return body;
    }

    @GetMapping("/{id}")
    public Map<String, Object> getById(@AuthenticationPrincipal UserPrincipal principal,
                                       @PathVariable String id) {
        ResumeResponse resume = resumeService.getResumeById(id, principal.getId());
        return Map.of("message", "Resume fetched successfully", "resume", resume);
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal UserPrincipal principal,
                                      @PathVariable String id,
                                      @Valid @RequestBody ResumeRequest request) {
        ResumeResponse resume = resumeService.updateResume(id, principal.getId(), request);
        return Map.of("message", "Resume updated successfully", "resume", resume);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@AuthenticationPrincipal UserPrincipal principal,
                                      @PathVariable String id) {
        resumeService.deleteResume(id, principal.getId());
        return Map.of("message", "Resume deleted successfully");
    }

    @PostMapping("/download")
    public ResponseEntity<byte[]> download(@RequestBody ResumeRequest resume) {
        byte[] bytes = resumePdfGenerator.generate(resume);
        String title = resume.title() == null || resume.title().isBlank() ? "resume" : resume.title();
        String filename = title.replaceAll("[^A-Za-z0-9._-]", "_") + ".pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(filename, StandardCharsets.UTF_8).build().toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }
}
