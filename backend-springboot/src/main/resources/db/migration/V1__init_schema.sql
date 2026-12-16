CREATE TABLE users (
    id VARCHAR(36) NOT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(191) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    job_search_count INT NOT NULL DEFAULT 0,
    last_job_search DATETIME(6) NULL,
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    premium_purchase_date DATETIME(6) NULL,
    razorpay_order_id VARCHAR(100) NULL,
    razorpay_payment_id VARCHAR(100) NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE resumes (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(200) NOT NULL DEFAULT 'My Resume',
    personal_name VARCHAR(150) NULL,
    personal_email VARCHAR(191) NULL,
    personal_phone VARCHAR(50) NULL,
    personal_location VARCHAR(150) NULL,
    personal_linkedin VARCHAR(255) NULL,
    personal_github VARCHAR(255) NULL,
    summary TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_resumes PRIMARY KEY (id),
    CONSTRAINT fk_resumes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resumes_user_created ON resumes (user_id, created_at DESC);

CREATE TABLE resume_educations (
    id VARCHAR(36) NOT NULL,
    resume_id VARCHAR(36) NOT NULL,
    institution VARCHAR(200) NULL,
    degree VARCHAR(200) NULL,
    location VARCHAR(150) NULL,
    start_date VARCHAR(50) NULL,
    end_date VARCHAR(50) NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_resume_educations PRIMARY KEY (id),
    CONSTRAINT fk_resume_educations_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_educations_order ON resume_educations (resume_id, display_order);

CREATE TABLE resume_experiences (
    id VARCHAR(36) NOT NULL,
    resume_id VARCHAR(36) NOT NULL,
    role VARCHAR(150) NULL,
    company VARCHAR(200) NULL,
    location VARCHAR(150) NULL,
    start_date VARCHAR(50) NULL,
    end_date VARCHAR(50) NULL,
    bullets_json TEXT NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_resume_experiences PRIMARY KEY (id),
    CONSTRAINT fk_resume_experiences_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_experiences_order ON resume_experiences (resume_id, display_order);

CREATE TABLE resume_projects (
    id VARCHAR(36) NOT NULL,
    resume_id VARCHAR(36) NOT NULL,
    name VARCHAR(200) NULL,
    tech_stack_json TEXT NULL,
    start_date VARCHAR(50) NULL,
    end_date VARCHAR(50) NULL,
    bullets_json TEXT NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_resume_projects PRIMARY KEY (id),
    CONSTRAINT fk_resume_projects_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_projects_order ON resume_projects (resume_id, display_order);

CREATE TABLE resume_skills (
    id VARCHAR(36) NOT NULL,
    resume_id VARCHAR(36) NOT NULL,
    category VARCHAR(32) NOT NULL,
    skill_name VARCHAR(150) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_resume_skills PRIMARY KEY (id),
    CONSTRAINT fk_resume_skills_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_skills_order ON resume_skills (resume_id, category, display_order);

CREATE TABLE resume_achievements (
    id VARCHAR(36) NOT NULL,
    resume_id VARCHAR(36) NOT NULL,
    description TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_resume_achievements PRIMARY KEY (id),
    CONSTRAINT fk_resume_achievements_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_achievements_order ON resume_achievements (resume_id, display_order);

CREATE TABLE job_applications (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    company VARCHAR(200) NOT NULL,
    role VARCHAR(200) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Applied',
    applied_date DATE NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_job_applications PRIMARY KEY (id),
    CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_applications_user_created ON job_applications (user_id, created_at DESC);

CREATE TABLE reminders (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    application_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    remind_at DATETIME(6) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    email_sent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_reminders PRIMARY KEY (id),
    CONSTRAINT fk_reminders_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_reminders_application FOREIGN KEY (application_id) REFERENCES job_applications (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_reminders_user_app_time ON reminders (user_id, application_id, remind_at ASC);
CREATE INDEX idx_reminders_due_scan ON reminders (completed, email_sent, remind_at);

CREATE TABLE payments (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100) NULL,
    amount INT NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    plan VARCHAR(50) NOT NULL DEFAULT 'premium_lifetime',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_payments PRIMARY KEY (id),
    CONSTRAINT fk_payments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uk_payments_order_id UNIQUE (razorpay_order_id),
    CONSTRAINT uk_payments_payment_id UNIQUE (razorpay_payment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_payments_user_created ON payments (user_id, created_at DESC);
