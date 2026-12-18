# JobWallah — System Architecture

## 1. Legacy Architecture (Node.js / Express / MongoDB)

```mermaid
flowchart LR
    Client["React SPA (Vite + Zustand + Axios)"]
    Express["Express 5 Server (Port 5000)"]
    Mongo["MongoDB (Mongoose)"]
    Gemini["Google Gemini API"]
    LinkedIn["LinkedIn Guest Jobs"]
    SerpAPI["SerpAPI Google Jobs"]
    Razorpay["Razorpay API"]
    SMTP["Gmail SMTP (Nodemailer)"]
    Cron["node-cron (*/5 * * * *)"]

    Client -- "REST + JWT Cookie" --> Express
    Express --> Mongo
    Express --> Gemini
    Express --> LinkedIn
    Express --> SerpAPI
    Express --> Razorpay
    Cron --> Mongo
    Cron --> SMTP
```

## 2. Target Architecture (Spring Boot 4.x + Java 21 + MySQL 8)

We adopt a **clean modular monolithic architecture** inside `backend-springboot/`, strictly layered as:

`Controller -> Service -> Repository -> MySQL`

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React 19 + Vite)"]
        UI["React Pages & Zustand Stores"]
        Axios["Axios Client (VITE_API_BASE_URL, withCredentials=true)"]
    end

    subgraph Backend["Spring Boot 4 Modular Monolith (Java 21)"]
        Security["Spring Security + JwtAuthenticationFilter + RateLimitFilter"]
        subgraph Modules["Domain Modules"]
            Auth["auth"]
            User["user"]
            Resume["resume (CRUD + PDFBox Export)"]
            AppMod["application"]
            Reminder["reminder + Scheduler"]
            AI["ai (Analysis + Suggestions + Email)"]
            Job["job (LinkedIn + SerpAPI + Quota)"]
            Payment["payment (Razorpay)"]
            Health["health"]
        end
        subgraph Integrations["External & Infra Services"]
            GeminiClient["GeminiClient (RestClient + Timeout + Retry)"]
            RazorpayClient["RazorpayClient (Java SDK / HMAC)"]
            JobClients["LinkedInJobScraper + SerpApiClient"]
            MailService["Spring Mail (JavaMailSender)"]
            PdfService["Apache PDFBox (Extract & Generate)"]
        end
    end

    MySQL[("MySQL 8 + Flyway + HikariCP")]

    UI --> Axios
    Axios -- "HTTP REST + HttpOnly JWT Cookie" --> Security
    Security --> Modules
    Modules --> Integrations
    Modules --> MySQL
```

## 3. Package Layout (`backend-springboot/src/main/java/com/jobwallah`)

```
com.jobwallah
├── JobWallahApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── CorsConfig.java
│   ├── RestClientConfig.java
│   ├── JacksonConfig.java
│   ├── OpenApiConfig.java
│   └── AsyncConfig.java
├── security/
│   ├── JwtService.java
│   ├── JwtAuthenticationFilter.java
│   ├── UserPrincipal.java
│   ├── CustomUserDetailsService.java
│   └── CookieService.java
├── common/
│   ├── entity/BaseAuditEntity.java
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   ├── ResourceNotFoundException.java
│   │   ├── BadRequestException.java
│   │   ├── ForbiddenException.java
│   │   ├── RateLimitExceededException.java
│   │   └── ExternalServiceException.java
│   └── util/RetryExecutor.java
├── health/
│   └── HealthController.java
├── auth/
│   ├── AuthController.java
│   ├── AuthService.java
│   └── dto/ (SignupRequest, LoginRequest, AuthResponse)
├── user/
│   ├── User.java
│   ├── UserRole.java
│   ├── UserRepository.java
│   └── dto/UserDto.java
├── resume/
│   ├── Resume.java (+ ResumeEducation, ResumeExperience, ResumeProject, ResumeSkill, ResumeAchievement)
│   ├── ResumeRepository.java
│   ├── ResumeService.java
│   ├── ResumePdfGenerator.java
│   ├── ResumePdfExtractor.java
│   ├── ResumeController.java
│   └── dto/ResumeDto.java
├── application/
│   ├── JobApplication.java
│   ├── ApplicationStatus.java
│   ├── JobApplicationRepository.java
│   ├── JobApplicationService.java
│   ├── JobApplicationController.java
│   └── dto/ (ApplicationRequest, ApplicationResponse, ApplicationUpdateResponse)
├── reminder/
│   ├── Reminder.java
│   ├── ReminderRepository.java
│   ├── ReminderService.java
│   ├── ReminderScheduler.java
│   ├── ReminderController.java
│   └── dto/ (CreateReminderRequest, UpdateReminderRequest, ReminderResponse)
├── ai/
│   ├── AiAnalysisController.java
│   ├── AiSuggestionsController.java
│   ├── AiEmailController.java
│   ├── AiService.java
│   └── dto/ (ResumeAnalysisResponse, ImproveContentRequest, ImproveSummaryRequest, GenerateEmailRequest, etc.)
├── job/
│   ├── JobSearchController.java
│   ├── JobSearchService.java
│   └── dto/ (JobSearchRequest, JobListingDto, JobSearchResponse)
├── payment/
│   ├── Payment.java
│   ├── PaymentStatus.java
│   ├── PaymentRepository.java
│   ├── PaymentService.java
│   ├── PaymentController.java
│   └── dto/ (CreateOrderResponse, VerifyPaymentRequest, PaymentStatusResponse, TotalPaymentsResponse)
└── integration/
    ├── gemini/GeminiApiClient.java
    ├── razorpay/RazorpayGateway.java
    ├── jobs/ (LinkedInJobClient.java, SerpApiJobClient.java)
    └── mail/EmailNotificationService.java
```

## 4. Key Architectural Decisions

1. **UUIDv4 String IDs (`VARCHAR(36)`) exposed as `_id` in JSON:**
   - Matches React store strict equality (`app._id === id`) and avoids exposing sequential database IDs.
2. **Normalized Relational Schema in MySQL 8:**
   - MongoDB's embedded resume arrays (`education`, `experience`, `projects`, `skills`, `achievements`) are normalized into child tables with `ON DELETE CASCADE` and ordered indices (`display_order`) instead of dumping untyped JSON blobs, enabling proper relational integrity, indexing, and clean JPA mapping.
3. **Resilient External Integrations:**
   - Dedicated `integration/` package wraps Gemini API, Razorpay, LinkedIn scraping, SerpAPI, and SMTP mail with explicit connect/read timeouts, exponential backoff + jitter retries on transient HTTP 5xx/429 errors, and structured schema validation.
4. **Concurrency & Idempotency:**
   - **Job search quota:** Pessimistic write lock (`SELECT ... FOR UPDATE`) on the `users` row during quota check & increment prevents race conditions when a user fires concurrent search requests.
   - **Razorpay payments:** Orders are persisted as `PENDING` in `payments` on creation, verified against the authenticated user + order ID, and finalized inside an ACID `@Transactional` block with a unique constraint on `razorpay_order_id` and `razorpay_payment_id` to guarantee idempotency across retries.
   - **Reminder scheduler:** Uses a transactionally claimed/locked query (or atomic update + single-row transaction) so a reminder email is never sent twice even if a job run overlaps.
