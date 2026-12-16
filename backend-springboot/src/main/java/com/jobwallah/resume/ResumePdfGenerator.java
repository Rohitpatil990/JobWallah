package com.jobwallah.resume;

import com.jobwallah.resume.dto.ResumeDtos.EducationDto;
import com.jobwallah.resume.dto.ResumeDtos.ExperienceDto;
import com.jobwallah.resume.dto.ResumeDtos.PersonalInfoDto;
import com.jobwallah.resume.dto.ResumeDtos.ProjectDto;
import com.jobwallah.resume.dto.ResumeDtos.ResumeRequest;
import com.jobwallah.resume.dto.ResumeDtos.SkillsDto;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Component
public class ResumePdfGenerator {

    private static final float MARGIN = 48;
    private static final float CONTENT_WIDTH = PDRectangle.A4.getWidth() - MARGIN * 2;
    private static final PDFont REGULAR = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
    private static final PDFont BOLD = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
    private static final PDFont ITALIC = new PDType1Font(Standard14Fonts.FontName.HELVETICA_OBLIQUE);
    private static final Color INK = new Color(31, 41, 55);
    private static final Color ACCENT = new Color(4, 120, 87);
    private static final Color MUTED = new Color(75, 85, 99);

    public byte[] generate(ResumeRequest resume) {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream();
             PageWriter writer = new PageWriter(document)) {
            writeHeader(writer, resume);
            writeSummary(writer, resume.summary());
            writeExperience(writer, resume.experience());
            writeProjects(writer, resume.projects());
            writeEducation(writer, resume.education());
            writeSkills(writer, resume.skills());
            writeAchievements(writer, resume.achievements());
            writer.close();
            document.save(output);
            return output.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Could not generate resume PDF", ex);
        }
    }

    private void writeHeader(PageWriter writer, ResumeRequest resume) throws IOException {
        PersonalInfoDto info = resume.personalInfo();
        String name = info == null ? "" : info.name();
        writer.writeText(hasText(name) ? name : "Resume", BOLD, 20, MARGIN, CONTENT_WIDTH, 25, INK);

        if (info == null) {
            return;
        }
        String contact = Stream.of(info.email(), info.phone(), info.location(), info.linkedin(), info.github())
                .filter(ResumePdfGenerator::hasText)
                .collect(Collectors.joining("  |  "));
        if (hasText(contact)) {
            writer.writeText(contact, REGULAR, 9, MARGIN, CONTENT_WIDTH, 13, MUTED);
        }
        writer.addSpace(8);
    }

    private void writeSummary(PageWriter writer, String summary) throws IOException {
        if (hasText(summary)) {
            writeSection(writer, "Professional Summary");
            writer.writeText(summary, REGULAR, 9.5f, MARGIN, CONTENT_WIDTH, 13, INK);
            writer.addSpace(4);
        }
    }

    private void writeExperience(PageWriter writer, List<ExperienceDto> experiences) throws IOException {
        if (experiences == null || experiences.stream().noneMatch(entry ->
                entry != null && (hasText(entry.role()) || hasText(entry.company())))) {
            return;
        }
        writeSection(writer, "Experience");
        for (ExperienceDto entry : experiences) {
            if (entry == null || (!hasText(entry.role()) && !hasText(entry.company()))) {
                continue;
            }
            writer.writeText(join(entry.role(), entry.company(), dateRange(entry.startDate(), entry.endDate())),
                    BOLD, 10, MARGIN, CONTENT_WIDTH, 14, INK);
            String location = entry.location();
            if (hasText(location)) {
                writer.writeText(location, ITALIC, 9, MARGIN, CONTENT_WIDTH, 12, MUTED);
            }
            writeBullets(writer, entry.bullets());
            writer.addSpace(5);
        }
    }

    private void writeProjects(PageWriter writer, List<ProjectDto> projects) throws IOException {
        if (projects == null || projects.stream().noneMatch(entry ->
                entry != null && hasText(entry.name()))) {
            return;
        }
        writeSection(writer, "Projects");
        for (ProjectDto entry : projects) {
            if (entry == null || !hasText(entry.name())) {
                continue;
            }
            writer.writeText(join(entry.name(), dateRange(entry.startDate(), entry.endDate())),
                    BOLD, 10, MARGIN, CONTENT_WIDTH, 14, INK);
            if (entry.techStack() != null && !entry.techStack().isEmpty()) {
                writer.writeText(String.join(", ", entry.techStack()), ITALIC, 9, MARGIN, CONTENT_WIDTH, 12, MUTED);
            }
            writeBullets(writer, entry.bullets());
            writer.addSpace(5);
        }
    }

    private void writeEducation(PageWriter writer, List<EducationDto> education) throws IOException {
        if (education == null || education.stream().noneMatch(entry ->
                entry != null && (hasText(entry.institution()) || hasText(entry.degree())))) {
            return;
        }
        writeSection(writer, "Education");
        for (EducationDto entry : education) {
            if (entry == null || (!hasText(entry.institution()) && !hasText(entry.degree()))) {
                continue;
            }
            writer.writeText(join(entry.institution(), dateRange(entry.startDate(), entry.endDate())),
                    BOLD, 10, MARGIN, CONTENT_WIDTH, 14, INK);
            writer.writeText(join(entry.degree(), entry.location()), ITALIC, 9, MARGIN, CONTENT_WIDTH, 12, MUTED);
            writer.addSpace(5);
        }
    }

    private void writeSkills(PageWriter writer, SkillsDto skills) throws IOException {
        if (skills == null) {
            return;
        }
        List<String> groups = new ArrayList<>();
        addSkillGroup(groups, "Languages", skills.languages());
        addSkillGroup(groups, "Frameworks", skills.frameworks());
        addSkillGroup(groups, "AI and ML", skills.aiTools());
        addSkillGroup(groups, "Databases and Cloud", skills.databases());
        addSkillGroup(groups, "Core Computer Science", skills.coreCS());
        if (groups.isEmpty()) {
            return;
        }
        writeSection(writer, "Technical Skills");
        for (String group : groups) {
            writer.writeText(group, REGULAR, 9.5f, MARGIN, CONTENT_WIDTH, 13, INK);
        }
        writer.addSpace(4);
    }

    private void writeAchievements(PageWriter writer, List<String> achievements) throws IOException {
        if (achievements == null || achievements.stream().noneMatch(ResumePdfGenerator::hasText)) {
            return;
        }
        writeSection(writer, "Achievements");
        writeBullets(writer, achievements);
    }

    private void writeSection(PageWriter writer, String title) throws IOException {
        writer.addSpace(7);
        writer.writeText(title.toUpperCase(), BOLD, 10, MARGIN, CONTENT_WIDTH, 14, ACCENT);
        writer.drawRule();
        writer.addSpace(5);
    }

    private void writeBullets(PageWriter writer, List<String> bullets) throws IOException {
        if (bullets == null) {
            return;
        }
        for (String bullet : bullets) {
            if (hasText(bullet)) {
                writer.writeText("- " + bullet, REGULAR, 9.5f, MARGIN + 8, CONTENT_WIDTH - 8, 13, INK);
            }
        }
    }

    private void addSkillGroup(List<String> groups, String label, List<String> skills) {
        if (skills != null) {
            List<String> values = skills.stream().filter(ResumePdfGenerator::hasText).toList();
            if (!values.isEmpty()) {
                groups.add(label + ": " + String.join(", ", values));
            }
        }
    }

    private static String dateRange(String startDate, String endDate) {
        return join(startDate, endDate);
    }

    private static String join(String... values) {
        return Stream.of(values)
                .filter(ResumePdfGenerator::hasText)
                .map(String::trim)
                .collect(Collectors.joining(" | "));
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String toPdfText(String value) {
        return Objects.requireNonNullElse(value, "")
                .replace('\r', ' ')
                .replace('\n', ' ')
                .replace('\t', ' ')
                .replaceAll("[^\\x20-\\x7E]", "?")
                .trim();
    }

    private static final class PageWriter implements AutoCloseable {
        private final PDDocument document;
        private PDPageContentStream stream;
        private float y;

        private PageWriter(PDDocument document) throws IOException {
            this.document = document;
            newPage();
        }

        private void writeText(String text, PDFont font, float fontSize, float x, float maxWidth,
                               float lineHeight, Color color) throws IOException {
            String safeText = toPdfText(text);
            if (safeText.isEmpty()) {
                return;
            }
            for (String line : wrap(safeText, font, fontSize, maxWidth)) {
                ensureSpace(lineHeight);
                stream.beginText();
                stream.setFont(font, fontSize);
                stream.setNonStrokingColor(color);
                stream.newLineAtOffset(x, y);
                stream.showText(line);
                stream.endText();
                y -= lineHeight;
            }
        }

        private void drawRule() throws IOException {
            ensureSpace(3);
            stream.setStrokingColor(new Color(203, 213, 225));
            stream.setLineWidth(0.6f);
            stream.moveTo(MARGIN, y + 3);
            stream.lineTo(PDRectangle.A4.getWidth() - MARGIN, y + 3);
            stream.stroke();
        }

        private void addSpace(float amount) throws IOException {
            ensureSpace(amount);
            y -= amount;
        }

        private void ensureSpace(float amount) throws IOException {
            if (y - amount < MARGIN) {
                newPage();
            }
        }

        private void newPage() throws IOException {
            if (stream != null) {
                stream.close();
            }
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            stream = new PDPageContentStream(document, page);
            y = PDRectangle.A4.getHeight() - MARGIN;
        }

        private static List<String> wrap(String text, PDFont font, float fontSize, float maxWidth) throws IOException {
            List<String> lines = new ArrayList<>();
            StringBuilder line = new StringBuilder();
            for (String word : text.split("\\s+")) {
                String candidate = line.isEmpty() ? word : line + " " + word;
                if (!line.isEmpty() && width(candidate, font, fontSize) > maxWidth) {
                    lines.add(line.toString());
                    line.setLength(0);
                }
                if (width(word, font, fontSize) > maxWidth) {
                    for (int index = 0; index < word.length(); index++) {
                        String candidateChar = line.toString() + word.charAt(index);
                        if (!line.isEmpty() && width(candidateChar, font, fontSize) > maxWidth) {
                            lines.add(line.toString());
                            line.setLength(0);
                        }
                        line.append(word.charAt(index));
                    }
                } else {
                    if (!line.isEmpty()) {
                        line.append(' ');
                    }
                    line.append(word);
                }
            }
            if (!line.isEmpty()) {
                lines.add(line.toString());
            }
            return lines;
        }

        private static float width(String text, PDFont font, float fontSize) throws IOException {
            return font.getStringWidth(text) / 1000 * fontSize;
        }

        @Override
        public void close() throws IOException {
            if (stream != null) {
                stream.close();
                stream = null;
            }
        }
    }
}
