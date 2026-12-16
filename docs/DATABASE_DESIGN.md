# JobWallah — Relational Database Design (MySQL 8)

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ RESUMES : "owns"
    USERS ||--o{ JOB_APPLICATIONS : "tracks"
    USERS ||--o{ REMINDERS : "receives"
    USERS ||--o{ PAYMENTS : "makes"
    JOB_APPLICATIONS ||--o{ REMINDERS : "has"
    RESUMES ||--o{ RESUME_EDUCATIONS : "contains"
    RESUMES ||--o{ RESUME_EXPERIENCES : "contains"
    RESUMES ||--o{ RESUME_PROJECTS : "contains"
    RESUMES ||--o{ RESUME_SKILLS : "contains"
    RESUMES ||--o{ RESUME_ACHIEVEMENTS : "contains"

    USERS {
        varchar36 id PK
        varchar120 name
        varchar191 email UK
        varchar255 password_hash
        varchar20 role
        int job_search_count
        datetime last_job_search
        boolean is_premium
        datetime premium_purchase_date
        varchar100 razorpay_order_id
        varchar100 razorpay_payment_id
        bigint version
        datetime created_at
        datetime updated_at
    }

    RESUMES {
        varchar36 id PK
        varchar36 user_id FK
        varchar200 title
        varchar150 personal_name
        varchar191 personal_email
        varchar50 personal_phone
        varchar150 personal_location
        varchar255 personal_linkedin
        varchar255 personal_github
        text summary
        datetime created_at
        datetime updated_at
    }

    RESUME_EDUCATIONS {
        varchar36 id PK
        varchar36 resume_id FK
        varchar200 institution
        varchar200 degree
        varchar150 location
        varchar50 start_date
        varchar50 end_date
        int display_order
    }

    RESUME_EXPERIENCES {
        varchar36 id PK
        varchar36 resume_id FK
        varchar150 role
        varchar200 company
        varchar150 location
        varchar50 start_date
        varchar50 end_date
        json bullets_json
        int display_order
    }

    RESUME_PROJECTS {
        varchar36 id PK
        varchar36 resume_id FK
        varchar200 name
        json tech_stack_json
        varchar50 start_date
        varchar50 end_date
        json bullets_json
        int display_order
    }

    RESUME_SKILLS {
        varchar36 id PK
        varchar36 resume_id FK
        varchar32 category
        varchar150 skill_name
        int display_order
    }

    RESUME_ACHIEVEMENTS {
        varchar36 id PK
        varchar36 resume_id FK
        text description
        int display_order
    }

    JOB_APPLICATIONS {
        varchar36 id PK
        varchar36 user_id FK
        varchar200 company
        varchar200 role
        varchar30 status
        date applied_date
        text notes
        datetime created_at
        datetime updated_at
    }

    REMINDERS {
        varchar36 id PK
        varchar36 user_id FK
        varchar36 application_id FK
        varchar255 title
        datetime remind_at
        boolean completed
        boolean email_sent
        datetime created_at
        datetime updated_at
    }

    PAYMENTS {
        varchar36 id PK
        varchar36 user_id FK
        varchar100 razorpay_order_id UK
        varchar100 razorpay_payment_id UK
        int amount
        varchar10 currency
        varchar20 status
        varchar50 plan
        datetime created_at
        datetime updated_at
    }
```

---

## 2. Normalization & Design Rationale

### Why not store entire resumes as a single JSON column?
- Normalizing `education`, `experience`, `projects`, `skills`, and `achievements` into dedicated child tables enforces foreign-key integrity (`ON DELETE CASCADE`), supports clean JPA `@OneToMany` mappings with `@BatchSize` / entity-graph fetching (avoiding N+1 issues), and allows future indexing/querying on skills or companies.
- `bullets` inside `resume_experiences` and `tech_stack` / `bullets` inside `resume_projects` are leaf string lists owned exclusively by a single row, so storing them as MySQL `JSON` (with a JPA `AttributeConverter<List<String>, String>`) preserves exact ordering without creating 3-level join explosion.
- `resume_skills` normalizes the 5 fixed categories (`LANGUAGES`, `FRAMEWORKS`, `AI_TOOLS`, `DATABASES`, `CORE_CS`) using an enum `category` column and `display_order`.

### Legacy `Analysis` Model Note
- `backend/models/analysis.model.js` was discovered to be unused anywhere in the Node.js application (and contains typos `strengthd`, `imporvements`). Because the active `/api/ai-analysis/analyze` endpoint is stateless, no unused `analyses` table is introduced prematurely unless caching/history is explicitly required.

---

## 3. Indexes, Constraints & Concurrency Controls

| Table | Constraint / Index | Purpose |
|---|---|---|
| `users` | `uk_users_email` (`UNIQUE(email)`) | Prevents duplicate user registrations |
| `users` | `version` (`@Version` optimistic lock) + `PESSIMISTIC_WRITE` on quota update | Prevents race conditions on job search count & premium upgrades |
| `resumes` | `idx_resumes_user_id` (`(user_id, created_at DESC)`) | Fast user resume listing |
| `resume_educations`, `resume_experiences`, `resume_projects`, `resume_skills`, `resume_achievements` | `FK (resume_id) ON DELETE CASCADE`, `idx_*_resume_order` | Ordered child retrieval without orphan rows |
| `job_applications` | `idx_applications_user_created` (`(user_id, created_at DESC)`) | Fast sorted dashboard & application list queries |
| `reminders` | `idx_reminders_app_remind` (`(user_id, application_id, remind_at)`), `idx_reminders_due` (`(completed, email_sent, remind_at)`) | Fast per-application view and 5-minute scheduler scan |
| `payments` | `uk_payments_order_id` (`UNIQUE(razorpay_order_id)`), `uk_payments_payment_id` (`UNIQUE(razorpay_payment_id)`), `idx_payments_user` | Idempotent order/payment recording and duplicate callback prevention |

---

## 4. Flyway Migration Plan
- `V1__init_schema.sql`: Creates all core tables (`users`, `resumes`, `resume_educations`, `resume_experiences`, `resume_projects`, `resume_skills`, `resume_achievements`, `job_applications`, `reminders`, `payments`) with UTF8MB4 charset, InnoDB engine, foreign keys, and indexes.
- `V2__analysis_cache.sql`: Creates the `resume_analyses` table and indexes used to cache resume analysis data.
