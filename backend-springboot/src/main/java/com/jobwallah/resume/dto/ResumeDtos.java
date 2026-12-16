package com.jobwallah.resume.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.jobwallah.resume.Resume;
import com.jobwallah.resume.ResumeAchievement;
import com.jobwallah.resume.ResumeEducation;
import com.jobwallah.resume.ResumeExperience;
import com.jobwallah.resume.ResumeProject;
import com.jobwallah.resume.ResumeSkill;
import com.jobwallah.resume.SkillCategory;

import java.time.Instant;
import java.util.List;

public final class ResumeDtos {

    private ResumeDtos() {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record PersonalInfoDto(
            String name,
            String email,
            String phone,
            String location,
            String linkedin,
            String github
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record EducationDto(
            String institution,
            String degree,
            String location,
            String startDate,
            String endDate
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ExperienceDto(
            String role,
            String company,
            String location,
            String startDate,
            String endDate,
            List<String> bullets
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ProjectDto(
            String name,
            List<String> techStack,
            String startDate,
            String endDate,
            List<String> bullets
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record SkillsDto(
            List<String> languages,
            List<String> frameworks,
            List<String> aiTools,
            List<String> databases,
            List<String> coreCS
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ResumeRequest(
            String title,
            PersonalInfoDto personalInfo,
            String summary,
            List<EducationDto> education,
            List<ExperienceDto> experience,
            List<ProjectDto> projects,
            SkillsDto skills,
            List<String> achievements
    ) {}

    public record ResumeResponse(
            @JsonProperty("_id") String id,
            String userId,
            String title,
            PersonalInfoDto personalInfo,
            String summary,
            List<EducationDto> education,
            List<ExperienceDto> experience,
            List<ProjectDto> projects,
            SkillsDto skills,
            List<String> achievements,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ResumeResponse from(Resume entity) {
            PersonalInfoDto personal = new PersonalInfoDto(
                    entity.getPersonalName(),
                    entity.getPersonalEmail(),
                    entity.getPersonalPhone(),
                    entity.getPersonalLocation(),
                    entity.getPersonalLinkedin(),
                    entity.getPersonalGithub()
            );

            List<EducationDto> edus = entity.getEducations().stream()
                    .map(e -> new EducationDto(e.getInstitution(), e.getDegree(), e.getLocation(), e.getStartDate(), e.getEndDate()))
                    .toList();

            List<ExperienceDto> exps = entity.getExperiences().stream()
                    .map(e -> new ExperienceDto(e.getRole(), e.getCompany(), e.getLocation(), e.getStartDate(), e.getEndDate(), e.getBullets()))
                    .toList();

            List<ProjectDto> projs = entity.getProjects().stream()
                    .map(p -> new ProjectDto(p.getName(), p.getTechStack(), p.getStartDate(), p.getEndDate(), p.getBullets()))
                    .toList();

            SkillsDto skillsDto = new SkillsDto(
                    filterSkills(entity.getSkills(), SkillCategory.LANGUAGES),
                    filterSkills(entity.getSkills(), SkillCategory.FRAMEWORKS),
                    filterSkills(entity.getSkills(), SkillCategory.AI_TOOLS),
                    filterSkills(entity.getSkills(), SkillCategory.DATABASES),
                    filterSkills(entity.getSkills(), SkillCategory.CORE_CS)
            );

            List<String> achvs = entity.getAchievements().stream()
                    .map(ResumeAchievement::getDescription)
                    .toList();

            return new ResumeResponse(
                    entity.getId(),
                    entity.getUser().getId(),
                    entity.getTitle(),
                    personal,
                    entity.getSummary(),
                    edus,
                    exps,
                    projs,
                    skillsDto,
                    achvs,
                    entity.getCreatedAt(),
                    entity.getUpdatedAt()
            );
        }

        private static List<String> filterSkills(List<ResumeSkill> skills, SkillCategory category) {
            return skills.stream()
                    .filter(s -> s.getCategory() == category)
                    .map(ResumeSkill::getSkillName)
                    .toList();
        }
    }
}
