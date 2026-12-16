# JobWallah — Implementation Roadmap

## Phase 1: Complete Source Analysis & Documentation (Completed)
- Inspect all backend models, controllers, routes, middlewares, and utilities.
- Inspect all frontend pages, Zustand stores, hooks, and Axios configuration.
- Produce `PROJECT_ANALYSIS.md`, `FEATURE_BREAKDOWN.md`, `EXISTING_API_DOCUMENTATION.md`, `SYSTEM_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `MIGRATION_MAPPING.md`, and `IMPLEMENTATION_ROADMAP.md`.

## Phase 2: Spring Boot Project Foundation & MySQL Schema
- Scaffold `backend-springboot/` (Maven, Java 21, Spring Boot 3.4.x).
- Configure `application.yml`, `application-test.yml`, HikariCP, Jackson, OpenAPI/Swagger, CORS, and `GlobalExceptionHandler`.
- Implement Flyway migrations (`V1__init_schema.sql`, `V2__seed_demo_account.sql`).
- Implement `HealthController` (`GET /api/health`).

## Phase 3: Security & Authentication Module
- Implement `User` entity, `UserRepository`, `JwtService`, `CookieService`, `JwtAuthenticationFilter`, `SecurityConfig`.
- Implement `AuthService` and `AuthController` (`/api/auth/signup`, `/login`, `/logout`, `/me`).
- Add unit & integration tests for Auth + JWT cookie flow.

## Phase 4: Core Domain CRUD Modules (Resume, Application, Reminder)
- **Resume Module:** Normalized entities (`Resume`, `ResumeEducation`, `ResumeExperience`, `ResumeProject`, `ResumeSkill`, `ResumeAchievement`), CRUD service with ownership verification, and `ResumePdfGenerator` using Apache PDFBox.
- **Application Module:** `JobApplication` entity, repository, CRUD service with `403` ownership checks, exact `updatedApplication` contract.
- **Reminder & Scheduler Module:** `Reminder` entity, CRUD service, `ReminderScheduler` (`*/5 * * * *`), and `EmailNotificationService` using Spring Mail.

## Phase 5: AI, Job Search & Payment Integrations
- **Gemini Integration & AI Module:** `GeminiApiClient` with timeouts + exponential backoff & jitter retries; `ResumePdfExtractor` (Apache PDFBox + PDF validation); `AiAnalysisController`, `AiSuggestionsController`, `AiEmailController`.
- **Job Search Module:** `LinkedInJobClient` (Jsoup guest API parser) + `SerpApiJobClient` executed concurrently via `CompletableFuture`, `JobSearchService` with pessimistic write locking on `users` for the 3-per-24h free quota.
- **Payment Module:** `RazorpayGateway` + `PaymentService` with `PENDING` order persistence, HMAC-SHA256 constant-time signature verification, idempotency checks, and transactional user upgrade.

## Phase 6: Verification, Frontend Integration & Delivery
- Spring backend compiles on Java 21 and the focused JUnit/Mockito suite passes.
- Frontend Axios is configured for `VITE_API_BASE_URL`; the Vite production build passes.
- Docker configuration provides MySQL 8, Spring Boot, and the React development server.
- Remaining external-service verification requires real Gemini, Razorpay, SerpApi, and SMTP credentials.
