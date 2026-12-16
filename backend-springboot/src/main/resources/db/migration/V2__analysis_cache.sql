CREATE TABLE resume_analyses (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    resume_text TEXT NULL,
    jd_text TEXT NULL,
    input_hash VARCHAR(64) NOT NULL,
    score INT NULL,
    strengths_json TEXT NULL,
    improvements_json TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_resume_analyses PRIMARY KEY (id),
    CONSTRAINT uk_resume_analyses_input_hash UNIQUE (input_hash),
    CONSTRAINT fk_resume_analyses_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_resume_analyses_user_created ON resume_analyses (user_id, created_at DESC);
