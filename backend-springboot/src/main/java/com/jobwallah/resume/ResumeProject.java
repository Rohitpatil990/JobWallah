package com.jobwallah.resume;

import com.jobwallah.common.util.StringListJsonConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "resume_projects")
public class ResumeProject {

    @Id
    @Column(name = "id", length = 36, nullable = false, updatable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    @Column(name = "name", length = 200)
    private String name;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "tech_stack_json", columnDefinition = "TEXT")
    private List<String> techStack = new ArrayList<>();

    @Column(name = "start_date", length = 50)
    private String startDate;

    @Column(name = "end_date", length = 50)
    private String endDate;

    @Convert(converter = StringListJsonConverter.class)
    @Column(name = "bullets_json", columnDefinition = "TEXT")
    private List<String> bullets = new ArrayList<>();

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    @PrePersist
    void prePersist() {
        if (this.id == null || this.id.isBlank()) {
            this.id = UUID.randomUUID().toString();
        }
    }
}
