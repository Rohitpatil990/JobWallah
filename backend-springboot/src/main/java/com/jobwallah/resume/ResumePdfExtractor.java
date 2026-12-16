package com.jobwallah.resume;

import com.jobwallah.common.exception.BadRequestException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;

@Component
public class ResumePdfExtractor {

    private static final long MAX_BYTES = 5L * 1024 * 1024;

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Resume PDF is required");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("File size exceeds 5MB limit");
        }

        String originalName = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase(Locale.ROOT)
                : "";
        String contentType = file.getContentType() != null
                ? file.getContentType().toLowerCase(Locale.ROOT)
                : "";

        if (!originalName.endsWith(".pdf") || !contentType.contains("pdf")) {
            throw new BadRequestException("Only PDF files are allowed");
        }

        try {
            byte[] bytes = file.getBytes();
            if (bytes.length < 4 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F') {
                throw new BadRequestException("Invalid PDF file");
            }
            try (PDDocument document = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                String text = stripper.getText(document);
                if (text == null || text.isBlank()) {
                    throw new BadRequestException("Could not extract text from PDF");
                }
                return text.trim();
            }
        } catch (BadRequestException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new BadRequestException("Failed to parse PDF: " + ex.getMessage());
        }
    }
}
