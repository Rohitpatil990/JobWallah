package com.jobwallah.resume;

import com.jobwallah.common.exception.ResourceNotFoundException;
import com.jobwallah.resume.dto.ResumeDtos.EducationDto;
import com.jobwallah.resume.dto.ResumeDtos.ExperienceDto;
import com.jobwallah.resume.dto.ResumeDtos.PersonalInfoDto;
import com.jobwallah.resume.dto.ResumeDtos.ProjectDto;
import com.jobwallah.resume.dto.ResumeDtos.ResumeRequest;
import com.jobwallah.resume.dto.ResumeDtos.ResumeResponse;
import com.jobwallah.resume.dto.ResumeDtos.SkillsDto;
import com.jobwallah.user.User;
import com.jobwallah.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    @Transactional
    public ResumeResponse createResume(String userId, ResumeRequest request) {
        User owner = userRepository.getReferenceById(userId);
        Resume resume = new Resume();
        resume.setUser(owner);
        applyRequest(resume, request);
        Resume saved = resumeRepository.save(resume);
        return ResumeResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getResumes(String userId) {
        return resumeRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(ResumeResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResumeResponse getResumeById(String resumeId, String userId) {
        Resume resume = resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        return ResumeResponse.from(resume);
    }

    @Transactional
    public ResumeResponse updateResume(String resumeId, String userId, ResumeRequest request) {
        Resume resume = resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        applyRequest(resume, request);
        Resume saved = resumeRepository.save(resume);
        return ResumeResponse.from(saved);
    }

    @Transactional
    public void deleteResume(String resumeId, String userId) {
        Resume resume = resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        resumeRepository.delete(resume);
    }

    private void applyRequest(Resume resume, ResumeRequest req) {
        resume.setTitle((req.title() != null && !req.title().isBlank()) ? req.title().trim() : "My Resume");
        resume.setSummary(req.summary());

        PersonalInfoDto info = req.personalInfo();
        if (info != null) {
            resume.setPersonalName(info.name());
            resume.setPersonalEmail(info.email());
            resume.setPersonalPhone(info.phone());
            resume.setPersonalLocation(info.location());
            resume.setPersonalLinkedin(info.linkedin());
            resume.setPersonalGithub(info.github());
        } else {
            resume.setPersonalName(null);
            resume.setPersonalEmail(null);
            resume.setPersonalPhone(null);
            resume.setPersonalLocation(null);
            resume.setPersonalLinkedin(null);
            resume.setPersonalGithub(null);
        }

        replaceEducations(resume, req.education());
        replaceExperiences(resume, req.experience());
        replaceProjects(resume, req.projects());
        replaceSkills(resume, req.skills());
        replaceAchievements(resume, req.achievements());
    }

    private void replaceEducations(Resume resume, List<EducationDto> list) {
        resume.getEducations().clear();
        if (list == null) {
            return;
        }
        int order = 0;
        for (EducationDto dto : list) {
            if (dto == null) continue;
            ResumeEducation entity = new ResumeEducation();
            entity.setResume(resume);
            entity.setInstitution(dto.institution());
            entity.setDegree(dto.degree());
            entity.setLocation(dto.location());
            entity.setStartDate(dto.startDate());
            entity.setEndDate(dto.endDate());
            entity.setDisplayOrder(order++);
            resume.getEducations().add(entity);
        }
    }

    private void replaceExperiences(Resume resume, List<ExperienceDto> list) {
        resume.getExperiences().clear();
        if (list == null) {
            return;
        }
        int order = 0;
        for (ExperienceDto dto : list) {
            if (dto == null) continue;
            ResumeExperience entity = new ResumeExperience();
            entity.setResume(resume);
            entity.setRole(dto.role());
            entity.setCompany(dto.company());
            entity.setLocation(dto.location());
            entity.setStartDate(dto.startDate());
            entity.setEndDate(dto.endDate());
            entity.setBullets(dto.bullets() != null ? List.copyOf(dto.bullets()) : List.of());
            entity.setDisplayOrder(order++);
            resume.getExperiences().add(entity);
        }
    }

    private void replaceProjects(Resume resume, List<ProjectDto> list) {
        resume.getProjects().clear();
        if (list == null) {
            return;
        }
        int order = 0;
        for (ProjectDto dto : list) {
            if (dto == null) continue;
            ResumeProject entity = new ResumeProject();
            entity.setResume(resume);
            entity.setName(dto.name());
            entity.setTechStack(dto.techStack() != null ? List.copyOf(dto.techStack()) : List.of());
            entity.setStartDate(dto.startDate());
            entity.setEndDate(dto.endDate());
            entity.setBullets(dto.bullets() != null ? List.copyOf(dto.bullets()) : List.of());
            entity.setDisplayOrder(order++);
            resume.getProjects().add(entity);
        }
    }

    private void replaceSkills(Resume resume, SkillsDto dto) {
        resume.getSkills().clear();
        if (dto == null) {
            return;
        }
        addSkillGroup(resume, SkillCategory.LANGUAGES, dto.languages());
        addSkillGroup(resume, SkillCategory.FRAMEWORKS, dto.frameworks());
        addSkillGroup(resume, SkillCategory.AI_TOOLS, dto.aiTools());
        addSkillGroup(resume, SkillCategory.DATABASES, dto.databases());
        addSkillGroup(resume, SkillCategory.CORE_CS, dto.coreCS());
    }

    private void addSkillGroup(Resume resume, SkillCategory category, List<String> items) {
        if (items == null) {
            return;
        }
        int order = 0;
        for (String item : items) {
            if (item == null || item.isBlank()) continue;
            ResumeSkill skill = new ResumeSkill();
            skill.setResume(resume);
            skill.setCategory(category);
            skill.setSkillName(item.trim());
            skill.setDisplayOrder(order++);
            resume.getSkills().add(skill);
        }
    }

    private void replaceAchievements(Resume resume, List<String> list) {
        resume.getAchievements().clear();
        if (list == null) {
            return;
        }
        int order = 0;
        for (String item : list) {
            if (item == null) continue;
            ResumeAchievement ach = new ResumeAchievement();
            ach.setResume(resume);
            ach.setDescription(item);
            ach.setDisplayOrder(order++);
            resume.getAchievements().add(ach);
        }
    }
}
