# JobWallah — Complete Interview Preparation Handbook

This handbook describes the implementation currently present in this repository. It is intended for code review, interview preparation, and an honest project walkthrough—not as a claim that every external integration or production control has been exercised.

## Evidence and scope

- The primary application path is the React frontend plus the Spring Boot backend and MySQL database. The repository also retains a separate Node.js/MongoDB backend under `backend/`; Docker Compose does not start it.
- Existing project notes in `docs/` include design proposals and migration-era assumptions. Where those notes conflict with source code, this handbook follows the current source.
- No source or configuration changes are part of this document. The security and reliability items below are recommendations, not completed fixes.
- No credential values are reproduced. The root `.env.example` currently contains a non-empty credential-shaped Gemini value; if it is or was a real key, revoke it and replace it with a blank placeholder. Do not copy it into this document or commit a real key.

## 1. Project at a glance

**JobWallah** is a career-workspace web application for job seekers. It combines resume creation and PDF export, resume-to-job-description analysis, AI writing assistance, job search, application tracking, reminders, and an optional Premium job-search plan.

### Implemented user-facing capabilities

| Capability | What the current code does |
|---|---|
| Account access | Signup, login, logout, and session lookup using stateless JWT authentication. |
| Career dashboard | Displays account information and derives resume/application counts from API data. |
| Resume builder | Creates and edits structured resumes, shows a live preview, persists multiple resumes, and downloads a PDF. |
| Resume analysis | Accepts a PDF and job description, extracts PDF text, calls Gemini, and displays match scores, strengths, gaps, and recommendations. |
| AI writing suggestions | Sends resume summary or bullet-point content to Gemini and lets the user apply returned text. |
| AI email drafts | Produces a draft for an application or manually entered company and role. |
| Job search | Queries LinkedIn's guest job-listings HTML and optionally Google Jobs through SerpAPI. Free users have a configured daily limit; Premium accounts bypass it. |
| Application tracker | Stores company, role, status, applied date, and notes; users can list, edit, and delete records. |
| Reminders | Associates a reminder with one of the user's applications; supports completion and deletion. An optional scheduler sends due reminders by email. |
| Premium payment | Creates a Razorpay order, verifies a signature, and records Premium status and a payment record. |

### Explicitly not implemented in the active app

The source does not establish a recruiter or administrator dashboard, role-specific endpoint authorization, direct job applications, saved-job lists, job posting, resume-analysis history, resume upload/storage, OCR for scanned resumes, or automated sending of generated AI email drafts. A `role` field exists on users, but that alone does not implement admin workflows or authorization.

## 2. Repository and technology map

```text
frontend/                 React single-page application, stores, pages, E2E specs
backend-springboot/       Active Spring Boot API, JPA entities, Flyway SQL, unit tests
backend/                  Retained Node.js / Express / MongoDB implementation
docs/                     Existing project notes (some describe proposals, not current code)
docker-compose.yml        Local MySQL, Spring Boot API, and Vite frontend services
README.md                 Setup, configuration, technology, and endpoint summary
```

### Actual stack

| Layer | Technologies found in manifests and configuration |
|---|---|
| Frontend | React 19, React Router 7, Zustand 5, Axios, Vite 7, Tailwind CSS 4, React Icons |
| Active API | Java 21, Spring Boot 4.2.1, Spring MVC, Spring Security, Spring Data JPA, Bean Validation |
| Persistence | MySQL 8, Flyway, HikariCP; Hibernate schema mode is `validate` |
| AI and documents | Google Gemini Interactions API via Spring `RestClient`; Apache PDFBox for PDF text extraction and PDF creation |
| Job listings | Jsoup parses LinkedIn guest-job HTML; optional SerpAPI integration for Google Jobs |
| Payment | Razorpay Orders REST API and server-side HMAC-SHA256 signature check; Razorpay Checkout loaded by the browser |
| Email | Spring Mail / JavaMailSender; scheduler is enabled by Spring configuration |
| API description | springdoc OpenAPI / Swagger UI |
| Legacy backend | Node.js, Express, MongoDB/Mongoose, and separate integrations in `backend/package.json`; not run by the supplied Compose file |
| Tests | JUnit 5 / Mockito and Playwright E2E specs; the E2E fixture expects Docker Compose and a local `.env` |

The Spring project is a **modular monolith**, not a microservice system. The domain packages include `auth`, `user`, `resume`, `application`, `reminder`, `ai`, `job`, `payment`, and `health`.

### Runtime topology

```mermaid
flowchart LR
    Browser["Browser: React 19 + React Router"]
    State["Zustand stores"]
    Axios["Axios: API base URL + credentials"]
    Security["Spring Security: JWT cookie or Bearer"]
    Controllers["Spring MVC controllers"]
    Services["Domain services"]
    Repositories["Spring Data JPA repositories"]
    MySQL[("MySQL 8")]
    Flyway["Flyway migrations"]
    Gemini["Gemini Interactions API"]
    LinkedIn["LinkedIn guest jobs HTML"]
    SerpAPI["SerpAPI (optional)"]
    Razorpay["Razorpay Orders API / Checkout"]
    SMTP["SMTP (optional reminder emails)"]
    PDFBox["PDFBox"]

    Browser --> State --> Axios --> Security --> Controllers
    Controllers --> Services --> Repositories --> MySQL
    Flyway --> MySQL
    Services --> Gemini
    Services --> LinkedIn
    Services --> SerpAPI
    Services --> Razorpay
    Services --> SMTP
    Services --> PDFBox
```

### Source map

| Concern | Main source |
|---|---|
| Frontend routes and app startup | `frontend/src/App.jsx`, `frontend/src/main.jsx` |
| Shared frontend HTTP client | `frontend/src/utils/axios.js` |
| Authentication state | `frontend/src/store/auth.store.js` |
| Backend security policy | `backend-springboot/src/main/java/com/jobwallah/config/SecurityConfig.java` |
| Authentication flow | `backend-springboot/src/main/java/com/jobwallah/auth/` and `backend-springboot/src/main/java/com/jobwallah/security/` |
| Runtime configuration | `backend-springboot/src/main/resources/application.yml`, `backend-springboot/src/main/java/com/jobwallah/config/AppProperties.java` |
| Database schema | `backend-springboot/src/main/resources/db/migration/` |
| Resume and PDF handling | `backend-springboot/src/main/java/com/jobwallah/resume/` |
| AI calls and retry policy | `backend-springboot/src/main/java/com/jobwallah/ai/`, `backend-springboot/src/main/java/com/jobwallah/common/util/RetryExecutor.java` |
| Job search quota and provider calls | `backend-springboot/src/main/java/com/jobwallah/job/` |
| Tests | `backend-springboot/src/test/java/`, `frontend/e2e/` |

## 3. Architecture and important request flows

### Signup and authenticated requests

```mermaid
sequenceDiagram
    actor User
    participant UI as React page / Zustand
    participant API as Spring Security + AuthController
    participant Service as AuthService
    participant DB as MySQL
    User->>UI: Submit name, email, password
    UI->>API: POST /api/auth/signup
    API->>Service: Validate request
    Service->>Service: Normalize email; BCrypt hash password
    Service->>DB: Save USER record
    Service-->>API: User DTO + signed JWT
    API-->>UI: 201 + HttpOnly token cookie + user DTO
    UI->>API: Subsequent request with cookie (or Bearer token)
    API->>API: Verify JWT; load user principal
    API-->>UI: Authorized response
```

Email is trimmed and lower-cased in `AuthService`; duplicate checks are case-insensitive, and the database has a unique email constraint. Signup validation permits passwords from 6 to 128 characters. Passwords are stored as BCrypt hashes (encoder strength 10); raw passwords are not returned in `UserDto`.

The frontend sends cookies through Axios `withCredentials: true`. On startup, `useBackendWakeUp` polls `/api/health`; once it considers the API ready, `App` invokes `getMe()` to hydrate the in-memory Zustand auth store.

### Resume-analysis request

```mermaid
sequenceDiagram
    actor User
    participant UI as Analysis.jsx / aiAnalysis store
    participant API as AiAnalysisController
    participant PDF as ResumePdfExtractor
    participant Gemini as GeminiClient
    User->>UI: Choose PDF and paste job description
    UI->>API: multipart POST /api/ai-analysis/analyze
    API->>PDF: Check PDF input and extract text
    API->>Gemini: Prompt with resume text + job description
    Gemini-->>API: Structured JSON text
    API->>API: Parse fields and validate scores/required values
    API-->>UI: Analysis scores, arrays, and summary
```

The file is processed in memory; analysis is not persisted by the active controller. `GeminiClient` sends `store: false`, but the resume text is still sent to the external provider. Text extraction does not include OCR: image-only/scanned PDFs may yield no usable text and fail analysis.

### Job-search request

`JobSearchService` first reads and updates the authenticated user's quota fields, then requests LinkedIn HTML and optionally SerpAPI, combines the results, limits the response to 10 listings, and returns source counts. In the current implementation these calls are sequential, not parallel. Provider failures are converted to empty lists, so a failed provider can look like a no-results response. A search quota unit is consumed before provider results are known.

### Reminder processing

`ReminderScheduler` wakes on a fixed delay (default 300,000 ms), selects due reminders that are neither completed nor marked emailed, sends an email when mail is enabled, and marks `emailSent` only after a successful send. If a send throws, the exception is swallowed and the reminder remains eligible for retry. The scheduler does not use a visible claim/lock operation to coordinate multiple application instances.

### Payment flow

The browser loads Razorpay Checkout, asks the backend to create an order, and posts the Razorpay response fields back for verification. The backend computes an HMAC-SHA256 signature and marks the authenticated user Premium on a valid signature. Current limitations and security checks that are not present are documented in Sections 9 and 10; do not describe this as webhook-based, order-ownership-verified, or independently confirmed with Razorpay.

## 4. Data model

IDs are UUID strings stored in `VARCHAR(36)`. The common audit superclass provides `createdAt` and `updatedAt`; `@EnableJpaAuditing` is enabled in the application entry point.

```mermaid
erDiagram
    USERS ||--o{ RESUMES : owns
    USERS ||--o{ JOB_APPLICATIONS : tracks
    USERS ||--o{ REMINDERS : owns
    USERS ||--o{ PAYMENTS : makes
    JOB_APPLICATIONS ||--o{ REMINDERS : has
    RESUMES ||--o{ RESUME_EDUCATIONS : contains
    RESUMES ||--o{ RESUME_EXPERIENCES : contains
    RESUMES ||--o{ RESUME_PROJECTS : contains
    RESUMES ||--o{ RESUME_SKILLS : contains
    RESUMES ||--o{ RESUME_ACHIEVEMENTS : contains
    USERS {
        varchar id PK
        varchar email UK
        varchar password_hash
        varchar role
        int job_search_count
        boolean is_premium
        bigint version
    }
    RESUMES {
        varchar id PK
        varchar user_id FK
        varchar title
        text summary
    }
    RESUME_EDUCATIONS {
        varchar id PK
        varchar resume_id FK
        int display_order
    }
    RESUME_EXPERIENCES {
        varchar id PK
        varchar resume_id FK
        text bullets_json
        int display_order
    }
    RESUME_PROJECTS {
        varchar id PK
        varchar resume_id FK
        text tech_stack_json
        text bullets_json
        int display_order
    }
    RESUME_SKILLS {
        varchar id PK
        varchar resume_id FK
        varchar category
        varchar skill_name
        int display_order
    }
    RESUME_ACHIEVEMENTS {
        varchar id PK
        varchar resume_id FK
        text description
        int display_order
    }
    JOB_APPLICATIONS {
        varchar id PK
        varchar user_id FK
        varchar company
        varchar role
        varchar status
        date applied_date
    }
    REMINDERS {
        varchar id PK
        varchar user_id FK
        varchar application_id FK
        datetime remind_at
        boolean completed
        boolean email_sent
    }
    PAYMENTS {
        varchar id PK
        varchar user_id FK
        varchar razorpay_order_id UK
        varchar razorpay_payment_id UK
        int amount
        varchar status
    }
```

### Persistence details

- `V1__init_schema.sql` creates the user, resume and resume-child, application, reminder, and payment tables, foreign keys, uniqueness constraints, and indexes.
- Resume children use cascade/orphan-removal relationships. Experience/project leaf string arrays are stored through a JSON string converter in `TEXT` columns; skill categories are enum-backed rows.
- `JobApplication.status` is one of `Applied`, `Interview`, `Offer`, `Rejected`.
- `Reminder` has both `user_id` and `application_id` foreign keys. Creation also looks up the application by both application ID and current user ID.
- `V2__analysis_cache.sql` creates `resume_analyses`, but the active Java source contains no matching analysis entity, repository, or use of that table. The current analysis endpoint is stateless; do not claim that it caches or saves history.
- The source schema and code are authoritative; older `DATABASE_DESIGN.md` claims that the analysis table is used for caching are inaccurate.

## 5. API reference

Base URL in local Compose: `http://localhost:8080`. Swagger UI is configured at `/swagger-ui.html`; the OpenAPI document is at `/v3/api-docs`. The active API prefix is `/api`.

Authentication policy: `/api/health`, signup/login/logout, Swagger/OpenAPI, Actuator health, and preflight `OPTIONS` are public. All other requests require authentication. The JWT filter accepts the configured cookie (default `token`) or an `Authorization: Bearer ...` header. The API does not enforce role-specific access rules.

### Health and authentication

| Method and path | Access | Contract |
|---|---|---|
| `GET /api/health` | Public | `200` with `status`, timestamp, and message. |
| `POST /api/auth/signup` | Public | JSON `{name,email,password}`; returns `201 {message,user}` and sets the HttpOnly JWT cookie. Name max 120, email max 191 and valid email format, password 6–128 chars. |
| `POST /api/auth/login` | Public | JSON `{email,password}`; returns `200 {message,user}` and sets the cookie. Invalid email/password results are currently represented as `400`. |
| `POST /api/auth/logout` | Public | Clears the cookie; returns `{message}`. |
| `GET /api/auth/me` | Authenticated | Returns `{message,user}` for the JWT subject. |

The user response includes the user ID as `_id`, name/email, search quota fields, Premium state/date, Razorpay order/payment IDs, and timestamps. It excludes the password hash.

### Resumes

All routes below require authentication. Resume reads, updates, and deletes use the authenticated user ID in the lookup.

| Method and path | Contract |
|---|---|
| `POST /api/resume` | JSON structured resume; `201 {message,resume}`. |
| `GET /api/resume` | `200 {message,resumes}` for the current user. |
| `GET /api/resume/{id}` | `200 {message,resume}`; a missing/non-owned resume is not found. |
| `PUT /api/resume/{id}` | Full resume-shaped request; `200 {message,resume}`. Child collections are replaced during update. |
| `DELETE /api/resume/{id}` | Deletes a current-user resume and cascaded children; returns `{message}`. |
| `POST /api/resume/download` | Accepts a resume JSON DTO (including an unsaved resume); returns `application/pdf` attachment. |

The resume request has `title`, `personalInfo` (`name`, `email`, `phone`, `location`, `linkedin`, `github`), `summary`, `education[]`, `experience[]`, `projects[]`, `skills` (`languages`, `frameworks`, `aiTools`, `databases`, `coreCS` arrays), and `achievements[]`.

### AI

| Method and path | Access and request | Response / behavior |
|---|---|---|
| `POST /api/ai-analysis/analyze` | Authenticated multipart form: `resume` PDF and `jobDescription` text. PDF max is 5 MB; upload is held in memory. | `{message,analysis}` where analysis has `overallScore`, `keywordMatch`, `experienceMatch` (0–100), `matchedSkills[]`, `missingSkills[]`, `strengths[]`, `weaknesses[]`, `recommendations[]`, and nonblank `summary`. Invalid provider output is an error, not a success-shaped empty result. |
| `POST /api/ai-suggestions/improve-content` | `{content,numberOfPoints}`; point count must be 1–10. | `{message,points[]}` from Gemini. |
| `POST /api/ai-suggestions/improve-summary` | `{content}`. | `{message,summary}` from Gemini. |
| `POST /api/ai/generate` | `{emailType,applicationId?,customContext?,manualCompany?,manualRole?}`. If an application ID is supplied, ownership is checked and company/role come from that record. | `{emailBody}`. The backend only requires a nonblank `emailType`; the frontend imposes company/role validation in manual mode. |

Gemini failures are returned through the global error handler (normally `502` for `ExternalServiceException`). `GeminiClient` retries transient HTTP 429 and 5xx responses according to `app.gemini.max-retries`; the configured default is two retries. Other HTTP failures and connection/timeout failures are not retried by that predicate.

### Job applications and reminders

| Method and path | Access and request | Response |
|---|---|---|
| `POST /api/application` | `{company,role,status?,appliedDate?,notes?}`; company and role required. | `201 {message,application}`. Null status defaults to `Applied`. |
| `GET /api/application` | Current user's records, newest first. | `{message,applications[]}`. |
| `GET /api/application/{id}` | Current user's record only. | `{message,application}`. |
| `PUT /api/application/{id}` | Same request DTO as create; updates these fields. | `{message,updatedApplication}`. |
| `DELETE /api/application/{id}` | Current user's record only. | `{message}`. |
| `POST /api/reminder` | `{title,remindAt,applicationId}`; the linked application must belong to the current user. | `201` reminder response. |
| `GET /api/reminder` | Current user's reminders. | Array sorted by `remindAt` ascending. |
| `GET /api/reminder/application/{appId}` | Current user's reminders for the application. | Array sorted ascending. |
| `PUT /api/reminder/{id}` | Partial fields `{title?,remindAt?,completed?}`. | Updated reminder response. |
| `DELETE /api/reminder/{id}` | Current user's reminder only. | `{message}`. |

Reminder responses contain `_id`, title, `remindAt`, completion/email flags, and a small application object (`id`, company, role, status). Application responses contain `_id`, company, role, status, applied date, notes, and timestamps.

### Job search and payments

| Method and path | Access and request | Response / behavior |
|---|---|---|
| `POST /api/jobs/search` | `{keyword,location?,jobType?,remoteFilter?,experienceLevel?,dateSincePosted?}`; keyword required. | `{success,message,data:{jobs,total,sources,searchesRemaining}}`. A free user's limit breach is `429`. |
| `POST /api/payment/create-order` | No body. Requires server Razorpay key ID/secret. | `{success,order:{id,amount,currency}}`. |
| `POST /api/payment/verify` | `{razorpay_order_id,razorpay_payment_id,razorpay_signature}`. | On signature verification, marks the current user Premium and records a completed payment. |
| `GET /api/payment/status` | No body. | `{success,isPremium,premiumPurchaseDate}` for the current user. |
| `GET /api/payment/total` | No body; any authenticated user can currently call it. | Aggregated total and payment details including all users' names and emails. This is a security finding, not an admin feature. |

Current job result maps use `title`, `company`, `location`, `url`, and `source` for the LinkedIn path; the frontend's listing action reads `applyLink`, so the current API/UI field names do not line up. SerpAPI's `apply_options` is also copied to a generic `url` field without normalizing its shape.

## 6. Frontend behavior

### Routes

`frontend/src/App.jsx` defines:

`/`, `/profile`, `/signup`, `/login`, `/resume`, `/resume/my-resumes`, `/resume/create`, `/analysis`, `/applications`, `/applications/new`, `/applications/:id`, `/ai-email/:applicationId`, `/ai-email`, `/job-search`, and `/premium`.

The router does not wrap protected routes in `ProtectedRoute`; that component exists but is unused. The Profile page performs its own auth check and redirect, while other feature pages generally rely on the protected API to reject anonymous calls. Therefore, a page may render for an unauthenticated visitor even though its data request will fail.

### State and user workflows

- Zustand stores encapsulate API calls for auth, resumes, analysis, suggestions, email drafts, applications, reminders, job search, payments, and toasts.
- Axios uses `VITE_API_BASE_URL` with a localhost fallback and `withCredentials: true`.
- The resume editor divides content into basic details, summary, education, experience, projects, skills, and achievements. It renders a live preview and invokes AI suggestions from editor modals.
- The application list supports client-side text and status filters; its dashboard metrics are also calculated in the browser from the fetched application/resume arrays, not from analytics endpoints.
- The profile “response rate” counts every status except `Applied` as a response, including `Rejected`; it should be explained as a simple client-side proxy, not a hiring metric.
- Resume analysis is transient state in the browser; it is not shown as a saved history.
- Premium checkout is initiated in the browser via Razorpay Checkout. Razorpay's public key ID must also be configured in the frontend build environment.

## 7. Running the application locally

### Docker Compose (repository-supported local path)

1. Copy `.env.example` to `.env` and fill private local values. At minimum, Compose requires a database password and JWT secret. Keep real values out of Git.
2. From the repository root, run:

   ```powershell
   docker compose up --build
   ```

3. Open the Vite app at `http://localhost:5173`, backend at `http://localhost:8080`, and MySQL host port at `3307`. Swagger UI is at `http://localhost:8080/swagger-ui.html`.
4. `docker compose down` stops services. The named MySQL volume is retained; `docker compose down -v` deletes that local database volume and its data.

Compose starts MySQL 8, the Spring Boot backend, and a Node 22 container running Vite. Its frontend service runs `npm install` in the mounted `frontend/` directory; it is a development setup, not a frontend production image. The backend Dockerfile packages the Spring application with Maven using `-DskipTests`.

### Run the API and frontend separately

- API: Java 21, Maven, MySQL 8; configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET`, then run `mvn spring-boot:run` from `backend-springboot/`.
- Frontend: Node/npm; run `npm ci`, set `VITE_API_BASE_URL` to the backend URL, then run `npm run dev` from `frontend/`.
- Flyway applies migrations; Hibernate validates the schema (`ddl-auto: validate`) rather than creating tables.

### Integration configuration

| Setting | Feature |
|---|---|
| `GEMINI_API_KEY`, optional `GEMINI_MODEL` | Resume analysis, resume writing suggestions, AI email drafts |
| `SERPAPI_API_KEY` | Optional Google Jobs source; LinkedIn scraping is a separate path |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, frontend `VITE_RAZORPAY_KEY_ID` | Premium order and browser checkout |
| `MAIL_HOST`, `MAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `MAIL_ENABLED` | Reminder email delivery |
| `COOKIE_SECURE`, `COOKIE_SAME_SITE`, `CORS_ALLOWED_ORIGINS` | Cookie transport and browser origin configuration |
| `DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD` | Optional startup account seeding; provide both only in a private environment |

`backend-springboot/.env.example` is documentation for variables; Spring Boot does not load it automatically. Set variables in the process or use the root Compose `.env`.

## 8. Testing and verification evidence

This section reports observed test inventory, not a new test execution. No build or test run is claimed as part of this documentation-only task.

### Backend tests present

There are five Java test classes:

1. `GeminiClientTest` — request payload and structured/plain text parsing; retry after a transient server error; no retry on HTTP 400 or a timeout.
2. `AiAnalysisControllerTest` — structured response and invalid/incomplete Gemini JSON rejection.
3. `ApplicationServiceTest` — authenticated-user association and owner-scoped lookup behavior.
4. `DemoAccountSeederTest` — disabled, partial, and complete demo-account configuration.
5. `ResumePdfGeneratorTest` — PDF content and multi-page output for long text.

The inventory does not show Spring application-context integration tests for the full security/API/database flow, nor payment, job provider, reminder scheduler/SMTP, resume CRUD, or Flyway migration integration tests. Testcontainers dependencies exist in Maven, but the inspected tests do not use them.

### Browser tests present

The four Playwright specs cover:

- Signup, protected profile redirect, failed login, successful login, logout.
- Resume creation, update, PDF download, and deletion.
- Application and reminder creation/update/completion/deletion.
- Primary page rendering, AI email manual-input validation, mobile navigation, and browser page errors.

The resume E2E test opens the AI suggestion dialog and closes it; it does not call Gemini. The E2E suite does not complete live payment checkout, successfully query a job provider, run resume-analysis with a real PDF/Gemini key, or deliver SMTP email. `frontend/e2e/test-support.js` expects Docker Compose, a local `.env`, a healthy backend, and MySQL access for test-account cleanup.

### Commands available in manifests

```powershell
# Backend, from backend-springboot/
mvn test

# Frontend, from frontend/
npm ci
npm run lint
npm run build
npm run test:e2e
```

The E2E command requires the expected local services and Playwright browser dependencies. A green build alone would not prove third-party integrations or production security.

## 9. Security, privacy, and reliability review

These are source-grounded observations to disclose and prioritize. They have not been changed by this handbook.

### High-priority findings

1. **Sensitive aggregate endpoint is not admin-restricted.** `GET /api/payment/total` returns totals and all payment details, including each user's name and email. `SecurityConfig` only requires authentication for non-public routes; it does not apply the `ADMIN` role. Any authenticated user can call it. Add method/route authorization and tests before exposing this endpoint.
2. **Credential-shaped value in an example file.** The root `.env.example` contains a non-empty value under the Gemini API-key setting. Treat it as compromised if genuine: revoke/rotate it and replace it with an empty placeholder. This handbook deliberately omits the value.
3. **Cookie-authenticated API has CSRF disabled.** `SecurityConfig` disables CSRF while JWTs are accepted from cookies. The cookie defaults to `Secure=false` and `SameSite=Lax`; configure secure production-only cookies and assess CSRF defenses against the deployment's actual cross-origin model. Credentialed CORS is origin-allowlisted but is not itself a CSRF defense.
4. **Payment verification does not bind the order to the current user.** The service verifies the HMAC over the supplied order/payment IDs, but does not compare the order ID with the authenticated user's stored order ID or verify the payment with Razorpay's API. It also checks for an existing payment ID before user ownership is established. Treat this flow as incomplete until order ownership, payment state, amount/currency, replay, and idempotency behavior are tested and enforced.
5. **Application-level roles are not authorization controls.** `UserRole` and authorities exist, but no role-specific matcher or method-security annotation is present in the active policy. A stored `ADMIN` role does not currently make `/api/payment/total` admin-only.

### Medium-priority correctness and operational gaps

- **Quota race:** `UserRepository.findByIdForUpdate` exists but `JobSearchService` uses ordinary `findById`; the pessimistic lock is not called. `User` has `@Version`, which may detect concurrent updates but is not the documented row-lock strategy and can cause conflicting searches to fail. Test simultaneous requests and make quota changes atomic.
- **Job filters:** the UI submits job type, work mode, experience, and posting date. The backend only passes job type and remote filter to the LinkedIn URL; experience and date are not used, and SerpAPI receives only keyword/location. Do not promise all visible filters work.
- **Job links:** provider results are stored under `url`, while `JobSearch.jsx` renders a link only when `applyLink` exists. The current cards can therefore lack their listing CTA. Normalize provider output to the UI contract and validate external URLs.
- **Job errors:** both provider methods catch broad exceptions and return an empty list. This prevents a provider failure from being distinguished from a genuine zero-result search. In addition, the quota increments before provider success is known.
- **Job URL construction:** keyword/location/filter values are concatenated into a provider URL without explicit encoding. Test spaces and reserved characters.
- **Reminder scheduler:** exceptions are silently ignored; there is no structured failure log, retry limit, or distributed claim/lock. Multiple app instances could both select and send the same due reminder.
- **Mail defaults differ:** `AppProperties.Mail.enabled` defaults to true, while Compose defaults `MAIL_ENABLED` to false. Local runs without explicit configuration may try delivery; use explicit configuration and report failed mail attempts.
- **Payment amount units:** Razorpay order creation uses `12900` paise, while the stored payment record uses `129` rupees. Keep display/reporting units explicit; `sumAmount()` totals stored rupee values.
- **Account DTO:** the user response includes Razorpay order/payment identifiers. They are not signing secrets, but consider whether clients need them.
- **Analysis persistence mismatch:** V2 creates an unused `resume_analyses` table; adding a table alone does not implement history or caching.
- **Unauthenticated page rendering:** router guards are not wired into `App.jsx`. Backend checks still protect data, but users may see pages before API requests fail.
- **Health startup timeout:** after two minutes without a successful health response, `useBackendWakeUp` marks the backend ready anyway and the app continues. Consider an explicit unavailable/retry state instead of treating timeout as readiness.
- **Email draft validation:** `emailType` is only checked for nonblank text, and manual company/role are enforced by the frontend rather than the backend. A direct API caller can submit arbitrary email types or missing manual fields.
- **Input resource bounds:** AI text inputs have no explicit maximum length in the request DTOs. Add payload limits and/or quotas to manage cost and abuse.
- **JWT secret length:** README asks for a private secret of at least 32 characters, but `JwtService` hashes a shorter secret to 32 bytes instead of rejecting it. The minimum should be enforced in configuration validation.

## 10. Existing documentation discrepancies

The older documents can help with historical context but several statements describe planned architecture rather than the checked-in implementation. Examples found in the repository:

- `SYSTEM_ARCHITECTURE.md` describes integration/client classes, parallel provider calls, role-based behavior, and payment/scheduler locking that are not present in the active implementation.
- `DATABASE_DESIGN.md` says the V2 analysis-cache table is used; source search finds only the migration, not an entity/repository/service.
- `MIGRATION_MAPPING.md` and `IMPLEMENTATION_ROADMAP.md` describe a `RazorpayGateway`, `AiService`, dedicated job-client classes, and a pending-order transaction flow that do not match current source.
- The source defines `findByIdForUpdate`, but no active caller uses it for the job-search quota.

For interviews, say what the code does today and frame these as planned improvements, not as shipped guarantees.

## 11. Interview introduction and project explanation

### 30-second version

> “JobWallah is a full-stack career-workspace application. The frontend is React with React Router and Zustand, and the active backend is a Java 21 Spring Boot modular monolith backed by MySQL and Flyway. Users can manage structured resumes, export PDFs, compare a PDF resume with a job description through Gemini, search external job listings, track applications, and set follow-up reminders. I focused on keeping user data owner-scoped and modeling resume sections relationally. I can also explain the current limits, including provider-dependent job results and areas where authorization and integration tests need strengthening.”

### Two-minute version

> “The app has a React SPA that calls a Spring Boot API through Axios with credentialed requests. Spring Security uses a stateless JWT filter that reads an HttpOnly cookie or Bearer token. Domain controllers delegate to services and Spring Data repositories, and Flyway owns the MySQL schema. Resume data is split into a parent resume and ordered child tables for education, experience, projects, skills, and achievements. PDFBox powers both resume export and PDF text extraction.
>
> The external integrations are deliberately visible in the product: Gemini handles analysis and writing assistance; job search combines LinkedIn guest-page parsing with optional SerpAPI; Razorpay supports Premium checkout; and Spring Mail can send due reminders. The app also tracks applications and their reminders per authenticated user.
>
> I would describe this as a portfolio application rather than claim production scale. The repository includes focused unit tests and Playwright flows, but does not yet verify all external services end-to-end. My next engineering priorities would be restricting the aggregate payment endpoint, tightening payment order ownership checks, improving job-provider error/result contracts, making quota updates concurrency-safe, and expanding integration/security tests.”

### Resume-ready, source-accurate bullets

Use only bullets that reflect work you personally performed and can defend in detail. No scale, uptime, adoption, or performance numbers are claimed here.

- Built a full-stack career workspace with React 19 and a Java 21 Spring Boot REST API, using MySQL, Flyway, Spring Data JPA, and Docker Compose.
- Implemented stateless JWT authentication with HttpOnly cookies, BCrypt password hashing, request validation, and owner-scoped resume/application/reminder access.
- Modeled resume content with relational parent/child entities and generated multi-page PDF exports with Apache PDFBox.
- Integrated Gemini for structured resume-to-job-description analysis and optional resume-writing/email suggestions, including bounded retries for transient provider errors.
- Implemented job-search aggregation across LinkedIn guest listings and optional SerpAPI, with a free-user daily quota and Premium bypass.
- Added application tracking, application-linked reminders, and optional scheduled SMTP notifications.
- Added Razorpay order creation and server-side signature verification for a one-time Premium plan; document the remaining order-ownership verification work transparently.
- Added JUnit/Mockito tests for selected service, PDF, AI response, retry, and demo-seeding behaviors and Playwright flows for core user journeys.

Avoid phrases such as “fully secure,” “production-proven,” “AI-powered recruiter platform,” “real-time job matching,” “admin dashboard,” “ATS-certified,” or quantified impact unless you add evidence and functionality to support them.

## 12. Interview questions and speaking answers

The answers below are concise source-grounded starting points. Personalize them; do not claim that recommendations are already implemented.

### Product and architecture

1. **What problem does JobWallah solve?**
   “It puts resume preparation, job discovery, application tracking, and follow-up reminders in one career workspace.”

2. **What is the active architecture?**
   “A React SPA calls a Spring Boot modular monolith. The backend uses Spring MVC, Security, JPA, and MySQL, with Flyway migrations.”

3. **Why call it a modular monolith?**
   “The application has separate domain packages, but they run in one Spring Boot process and deploy as one backend service.”

4. **Is the Node backend still part of the active Compose runtime?**
   “No. The repository retains an Express/Mongo implementation under `backend/`, but the supplied Compose file starts the Spring Boot backend.”

5. **What is the request path through the backend?**
   “The security filter authenticates the request, a controller validates and delegates to a service, and the service uses a repository or an external client.”

6. **What are the main frontend routes?**
   “There are routes for landing/auth, profile, resume management, analysis, applications, AI email drafts, job search, and Premium.”

7. **How is frontend state handled?**
   “Zustand stores hold auth and feature state and wrap Axios API calls. The auth state is hydrated through `/api/auth/me` on startup.”

8. **Does the frontend persist Zustand state across reloads?**
   “The inspected stores use in-memory state; session rehydration comes from the backend cookie and `getMe`, not persisted local storage.”

9. **How is the app started locally?**
   “Docker Compose runs MySQL, Spring Boot, and a Vite dev server. The backend needs DB credentials and a JWT secret; external features need their own keys.”

10. **Is this a microservices architecture?**
    “No. It is one Spring Boot backend organized into domain modules.”

### Spring Boot and API design

11. **How does the backend keep responsibilities separated?**
    “Controllers own HTTP contracts, services contain feature workflows, repositories handle persistence, and integration calls are made from the relevant service/client code.”

12. **How are request bodies validated?**
    “The API uses Jakarta Bean Validation annotations and `@Valid`; `GlobalExceptionHandler` maps validation errors to a consistent JSON error response.”

13. **How does the API handle unexpected errors?**
    “The global advice logs unexpected exceptions and returns a generic 500 response. External-service exceptions are logged and mapped to 502.”

14. **Why use DTOs rather than serialize JPA entities?**
    “DTOs shape the external contract and keep the API from exposing entity internals. For example, `UserDto` omits the password hash.”

15. **How are timestamps represented?**
    “The common audit entity uses `Instant` for created and updated times; application dates use `LocalDate`.”

16. **How does the app handle date-time input from an HTML local control?**
    “A custom Jackson deserializer accepts ISO instants, offset date-times, and local date-times, interpreting a timezone-less value as UTC.”

17. **What does Hibernate `ddl-auto: validate` mean here?**
    “Hibernate checks mappings against the database schema; Flyway is responsible for applying schema changes.”

18. **How does Spring Data auditing work?**
    “The base entity is registered with `AuditingEntityListener`, and the app enables JPA auditing. It also fills timestamps in `@PrePersist`.”

19. **How does the API preserve frontend identifier compatibility?**
    “DTOs serialize UUID string IDs under `_id`, matching the frontend stores and list keys.”

20. **How does the code protect against mass assignment?**
    “Feature endpoints accept explicit request records and apply selected fields in service code rather than binding arbitrary JSON directly to an entity.”

### Data and resume domain

21. **Why are resumes normalized into multiple tables?**
    “The resume is a parent row and education, experience, projects, skills, and achievements are child rows. This preserves relational ownership and lets ordered sections be represented explicitly.”

22. **How are child rows removed when a resume is deleted?**
    “The JPA relationship uses cascade/orphan removal, and the schema also defines foreign keys with `ON DELETE CASCADE`.”

23. **How are resume lists like experience bullets stored?**
    “A converter serializes leaf string lists into text-backed JSON columns; top-level resume sections remain relational child entities.”

24. **How does a user access a saved resume?**
    “Read, update, and delete repository lookups include both the resume ID and authenticated user ID.”

25. **What happens when a resume is updated?**
    “The service updates scalar fields and replaces its child collections from the DTO, then returns a DTO mapped from the persisted entity.”

26. **Can a user export an unsaved resume?**
    “Yes. The download endpoint accepts a resume DTO and generates a PDF directly, so it does not need to fetch a saved resume ID.”

27. **What does PDFBox do in this project?**
    “It creates resume PDFs and extracts text from uploaded PDFs for analysis.”

28. **Does analysis use OCR?**
    “No OCR implementation is present. A scanned PDF without extractable text may fail.”

29. **Does the analysis controller persist the uploaded resume or analysis?**
    “The controller processes the multipart file in memory and returns the result. The active Java code does not save analysis history.”

30. **Why is there an `analysis_cache` migration if analysis is stateless?**
    “V2 creates a `resume_analyses` table, but I found no active Java entity or service using it. It is schema residue or unfinished work, not a working cache.”

### Authentication and security

31. **How does login create a session?**
    “The service checks the BCrypt hash, signs a JWT with the user ID as subject, and the controller writes it as an HttpOnly cookie.”

32. **How does a later request authenticate?**
    “The JWT filter checks the configured cookie first and then the Bearer authorization header, verifies the token, and loads the user's principal.”

33. **Are server-side HTTP sessions used?**
    “No. Spring Security is configured as stateless; the token carries the authentication state.”

34. **How are passwords stored?**
    “The service encodes them with Spring's BCrypt password encoder configured at strength 10.”

35. **Are password hashes returned to the frontend?**
    “No. `UserDto` does not include `passwordHash`.”

36. **Are all endpoints public after login?**
    “The general protected endpoints require authentication, but role-specific authorization is not configured.”

37. **Is `/api/payment/total` admin-only?**
    “No. The current security chain only requires authentication, so any logged-in user can reach it. It needs a role restriction.”

38. **Is CSRF enabled?**
    “No. The security configuration disables CSRF while accepting JWT cookies, so production cookie settings and CSRF controls need a deliberate review.”

39. **What are the cookie defaults?**
    “The cookie is HttpOnly and path-wide, but Secure defaults to false and SameSite defaults to Lax. Production should set Secure and choose SameSite according to the actual origin topology.”

40. **What is the token expiry?**
    “The default is seven days, configurable through `JWT_EXPIRATION_MS`.”

41. **What if `JWT_SECRET` is shorter than the README's recommended minimum?**
    “The service hashes a short secret into a key rather than rejecting it. I would add startup validation so the documented minimum is enforced.”

42. **How are cross-origin requests configured?**
    “CORS uses an explicit configured origin list, allows credentials, and lists the methods and headers needed by the SPA.”

43. **Does CORS replace CSRF protection?**
    “No. It controls browser cross-origin access; it does not replace an intentional CSRF strategy for cookie-authenticated requests.”

44. **What data does the current user DTO expose?**
    “It exposes account, quota, Premium, timestamp, and payment identifier fields, but not the password hash. I would reassess whether clients need payment IDs.”

### AI and document processing

45. **How is resume analysis performed?**
    “The backend extracts text from the PDF, constructs a comparison prompt with the job description, asks Gemini for JSON, parses it, and validates required scores and fields.”

46. **How are Gemini results constrained?**
    “The request includes a JSON response schema, and the controller separately checks that score values are between 0 and 100 and required arrays and summary are present.”

47. **What does `store: false` mean in the request?**
    “The Gemini request asks the API not to store the interaction. The resume text is still transmitted to Google, so the user should understand that external processing occurs.”

48. **What retry behavior exists?**
    “`RetryExecutor` performs bounded exponential backoff with jitter. Gemini HTTP 429 and 5xx errors are retryable, with two retries by default.”

49. **Are all Gemini errors retried?**
    “No. Non-transient HTTP errors and connection/timeout failures become external-service errors and are not retried by the current predicate.”

50. **What happens if Gemini returns invalid JSON?**
    “The controller raises an external-service exception and the API returns an error; it does not fabricate a successful empty analysis.”

51. **Are AI suggestions required to use the resume editor?**
    “No. They are optional calls from the editor modal. The user can choose to apply or ignore returned suggestions.”

52. **Does the email generator send email?**
    “No. It generates a text draft and provides a copy-to-clipboard action; it does not send the draft.”

53. **What validation exists for AI email requests?**
    “The backend requires a nonblank `emailType` and checks ownership when an application ID is supplied. Manual company and role checks are primarily in the frontend.”

54. **What are the PDF-analysis size constraints?**
    “Spring's multipart configuration and the extractor enforce a 5 MB file limit; the extractor also checks PDF-related metadata and the `%PDF` header.”

55. **Does analysis retain a history for the dashboard?**
    “No implemented history is present in the active Java feature.”

### Job discovery and Premium

56. **Where do job listings come from?**
    “The service scrapes LinkedIn's guest-job endpoint with Jsoup and can optionally call SerpAPI's Google Jobs engine.”

57. **Are provider calls parallel?**
    “No. The current service calls the LinkedIn method and then the SerpAPI method sequentially.”

58. **What happens if a provider is down?**
    “The provider method catches exceptions and returns an empty list, which can make a provider outage look like a normal no-results response.”

59. **What is the free search allowance?**
    “The configured default is three searches in a rolling 24-hour window; Premium bypasses the limit.”

60. **Is the search counter concurrency-safe with a pessimistic lock?**
    “Not currently. A repository method for `PESSIMISTIC_WRITE` exists, but the job-search service calls ordinary `findById`; the method is not used in that quota path.”

61. **Do all the UI filters work?**
    “No. Job type and work mode are included in the LinkedIn URL, but experience and posted-date values are not applied, and SerpAPI only receives keyword and location.”

62. **Why might a result card lack its external listing button?**
    “The backend uses a `url` key, while the frontend checks `applyLink`. The provider result needs normalization.”

63. **What does Premium currently change?**
    “It changes the job-search limit to unlimited. The UI describes a one-time ₹129 plan.”

64. **How does checkout start?**
    “The frontend loads Razorpay Checkout, requests a backend order, and opens Checkout with the public key ID and returned order data.”

65. **How does the backend verify Razorpay's signature?**
    “It computes HMAC-SHA256 over `order_id|payment_id` using the server secret, hex-encodes it, and compares it with the supplied signature.”

66. **What important payment checks remain?**
    “The current code does not bind the order to the authenticated user, confirm payment state/amount with Razorpay, or show a webhook flow. Those checks and replay behavior need hardening.”

67. **What is the security problem with payment totals?**
    “The total endpoint returns all customer names/emails and payment summaries to any authenticated account because no admin authorization is configured.”

68. **Why does the amount appear as both 12900 and 129?**
    “The Razorpay order amount is in paise; the stored reporting amount is in rupees. The units should remain explicit in API naming and reporting.”

### Applications, reminders, and frontend behavior

69. **What statuses can an application have?**
    “Applied, Interview, Offer, and Rejected.”

70. **How are application records isolated by user?**
    “List queries include user ID, and ID-based read/update/delete methods query by both application ID and user ID.”

71. **How are reminders linked safely?**
    “Creation finds the referenced application using both application ID and current user ID before saving the reminder.”

72. **What causes a reminder email to be sent?**
    “It must be due, incomplete, and not already marked emailed, with mail delivery enabled.”

73. **How often does the scheduler run by default?**
    “Every 300,000 milliseconds, or five minutes, via the fixed-delay property.”

74. **Can two backend instances send the same reminder?**
    “The current query does not visibly claim/lock rows before sending, so multi-instance duplicate delivery is a risk to address.”

75. **How are dashboard counts calculated?**
    “The client fetches the user's resumes and applications and calculates the counts in React.”

76. **Is the dashboard response rate a formal metric?**
    “No. It counts every application status other than Applied as responded, including Rejected, so it is only a simple UI estimate.”

77. **Are router-level auth guards active?**
    “No. A `ProtectedRoute` component exists, but `App.jsx` routes are not wrapped with it. Some pages have local checks; APIs remain protected.”

78. **How does frontend startup handle a slow backend?**
    “It polls health every three seconds for up to two minutes, then marks the app ready even if the health request never succeeded. That timeout behavior should be improved.”

79. **What E2E user journeys are present?**
    “Auth, resume CRUD/PDF download, application/reminder CRUD, major page navigation, and a mobile viewport check.”

80. **Do current E2E tests verify real AI and payment providers?**
    “No. The resume test opens and closes the AI modal without generating content, and checkout/provider-success paths are not exercised.”

### Testing, reliability, and design decisions

81. **What backend tests exist?**
    “Five focused classes cover Gemini client behavior, analysis response parsing, application service ownership, demo-account seeding, and PDF output.”

82. **What do the current tests not prove?**
    “They do not prove full DB migrations, authentication through the actual HTTP filter chain, live third-party integrations, or production deployment behavior.”

83. **Why use Flyway?**
    “It versions SQL schema changes so database evolution is repeatable and separate from Hibernate's runtime mapping validation.”

84. **Why is external job scraping brittle?**
    “It depends on LinkedIn's guest HTML selectors and an external endpoint, which can change, rate-limit, or block requests.”

85. **How would you make job search more reliable?**
    “I would normalize provider responses behind adapters, encode query values, preserve provider errors, test against fixtures, and separate quota accounting from provider availability.”

86. **How would you improve payment security?**
    “I would persist a pending order tied to the user and expected amount/currency, verify order ownership and payment state, make callbacks idempotent, add tests, and restrict aggregate reporting to an authorized role.”

87. **How would you improve reminder delivery?**
    “I would log errors with reminder IDs, claim due rows atomically before sending, track attempts and next retry, and test delivery and duplicate behavior.”

88. **What API documentation is available?**
    “springdoc exposes Swagger UI and OpenAPI while the backend is running; source controller DTOs remain the authoritative contract.”

89. **What is the difference between Actuator health and the custom health endpoint?**
    “The app has a custom `/api/health` JSON endpoint used by the frontend and an Actuator `/actuator/health` endpoint exposed by configuration.”

90. **What is your honest production-readiness assessment?**
    “It has real end-to-end product workflows and a working modular architecture, but I would not claim production hardening until the payment/reporting authorization findings, cookie/CSRF policy, provider failure handling, concurrency, secret cleanup, and integration coverage are addressed.”

## 13. Suggested improvement roadmap

This is a recommended sequence, not a record of changes already performed.

### Priority 0 — Security and credentials

1. Replace the non-empty Gemini value in root `.env.example` with a harmless empty placeholder. If it is real, revoke/rotate it; review repository history and deployment configuration for exposure.
2. Restrict `/api/payment/total` to an explicit admin authority or remove it from the user-facing API. Add authorization tests proving an ordinary user receives 403.
3. Persist Razorpay orders with owner, expected amount/currency, and pending state. Require the submitted order to belong to the authenticated user and validate the payment with Razorpay's supported server-side mechanism before upgrading Premium.
4. Enforce secure cookie settings in production and decide on a CSRF defense consistent with the production domain topology.
5. Validate JWT secret length at startup; never silently derive a signing key from a weak configured value.

### Priority 1 — Correctness and reliability

1. Define one job-listing response DTO and map all providers to the frontend's expected field names. Encode provider query parameters; apply or remove unsupported filters in the UI.
2. Separate quota admission from provider execution, and update quota atomically under a lock or equivalent conditional database operation. Test concurrent requests and failures.
3. Return observable provider errors or partial-result metadata instead of silently turning every upstream error into an empty result.
4. Make reminder dispatch safe for multiple instances and visible in logs/metrics; test retries and duplicate suppression.
5. Add server-side validation and maximum lengths for AI inputs and email type, and expose clear user-safe provider error messages.
6. Replace the wake-up timeout's false-ready behavior with a clear unavailable state and explicit retry.

### Priority 2 — Test depth and maintainability

1. Add Spring integration tests for auth cookies, role checks, ownership, Flyway schema validation, and error mapping.
2. Add focused payment signature/ownership/idempotency tests and job-search quota concurrency tests.
3. Add deterministic provider contract tests using HTTP fixtures; do not depend on live LinkedIn/Gemini/SerpAPI for routine CI.
4. Add reminder scheduler tests with a mocked mail sender and multiple due reminders.
5. Decide whether analysis history is wanted. If yes, implement and test the V2 table; otherwise remove it through a safe forward migration rather than editing applied Flyway history.
6. Add route guards for the frontend and explicit not-found/error routes; keep backend authorization authoritative.
7. Align `docs/` and README with actual implementation after resolving the discrepancies in Section 10.

## 14. Two-week interview revision plan

| Day | Practice |
|---|---|
| 1 | Give the 30-second and two-minute project introduction without reading. Draw the runtime architecture. |
| 2 | Walk through signup, JWT cookie creation, filter authentication, and `GET /api/auth/me`. |
| 3 | Explain the resume schema, ownership queries, child replacement, and PDFBox generation. |
| 4 | Explain Flyway, Hibernate validation, UUID IDs, audit fields, and transactions. |
| 5 | Trace PDF upload through text extraction, Gemini request, schema validation, and failure handling. |
| 6 | Explain `RetryExecutor`; identify which Gemini failures retry and which do not. |
| 7 | Explain job providers, filters, quota semantics, provider failures, and the result-field mismatch. |
| 8 | Draw the payment sequence and explain HMAC; then explain the current order-ownership gap and `/total` authorization issue. |
| 9 | Explain reminders, due-query conditions, SMTP configuration, and multi-instance duplicate risk. |
| 10 | Review the React routes, Zustand stores, health wake-up hook, and missing route guards. |
| 11 | Review unit/E2E scope; explain precisely what was and was not tested. |
| 12 | Practice two security findings and propose small, testable fixes. |
| 13 | Practice the resume bullets and remove any claim you cannot prove from the source. |
| 14 | Do a mock interview: draw one flow, answer 10 random questions, and state one limitation and one next step. |

## 15. Quick pre-interview checklist

- [ ] Explain which backend is active and which one is retained legacy code.
- [ ] Draw the architecture without calling it microservices.
- [ ] Demonstrate one complete user flow from React page to controller, service, repository, and database.
- [ ] Explain cookie JWT authentication and the difference between authentication and role authorization.
- [ ] Explain the normalized resume model and the PDFBox responsibilities.
- [ ] Explain Gemini retries and the data sent to the external provider.
- [ ] Disclose that job search depends on external providers and some visible filters are not applied.
- [ ] Disclose the payment order-ownership and aggregate endpoint authorization gaps.
- [ ] State the actual test coverage; do not claim live-provider or full integration verification.
- [ ] Use only truthful resume claims and no invented metrics.

---

**Primary evidence:** current Java source, frontend source, Flyway migrations, Maven/npm manifests, Docker Compose, and tests. Existing markdown project notes were treated as secondary and checked against the implementation.
