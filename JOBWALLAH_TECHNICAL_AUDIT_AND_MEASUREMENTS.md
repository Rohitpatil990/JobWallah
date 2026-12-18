# JobWallah Technical Audit and Measurements

**Audit date:** 2026-12-18

**Scope:** Repository source, configuration, migrations, tests, build files, and deployment instructions. No application code, database records, services, or the interview handbook were changed.

## Evidence labels

- **Verified from source code** — directly inspected in the current repository.
- **Verified through test** — an existing test or build command passed.
- **Measured locally** — measured against this local development environment only.
- **Observed in production** — observed against a deployed production service. No such observations were made in this audit.
- **Unverified** — not safely or technically established in this audit.
- **Planned/not implemented** — mentioned or represented as a future/optional capability but not implemented in the active runtime.

## 1. Executive Summary

- **Verified from source code:** The active deployment path is React/Vite plus the Spring Boot backend in `backend-springboot/`. The Node/Express/MongoDB application under `backend/` is explicitly retained as a legacy reference and is not used by the current Docker Compose or Render instructions.
- **Verified through test:** Spring Boot tests passed **27/27**; frontend unit tests passed **4/4**; frontend lint, production build, and the HTTP-only local page probe passed. The Spring Boot package build also passed.
- **Measured locally:** The synchronous PDF generator averaged **3.115 ms** per synthetic resume over 100 measured iterations. Two Vite development-server routes returned HTTP 200 in 100/100 requests each; their response times are not production measurements.
- **Security finding:** The active frontend dependency audit found 0 advisories. The legacy Node backend lockfile audit found **21 advisories: 3 critical, 11 high, and 7 moderate**. The legacy payment verifier also lacks the Spring implementation’s order-owner check.
- **Unverified:** No backend HTTP endpoint was available on `localhost:8080`; no TiDB, Gemini, SerpAPI, Razorpay, SMTP, or production request was made. Docker Engine was unavailable, so no image build or runtime truststore verification was performed.
- **Audit-only outcome:** No application/configuration/database changes were made. The requested Markdown report is the only intended new repository file.

## 2. Repository and Git Status

| Item | Result | Evidence |
|---|---|---|
| Current branch | `main` | `git branch --show-current` |
| HEAD | `1dde0912259d67e877e904e06d9d46c0dc001e3a` — `Prepare JobWallah for Render deployment` | `git log -1` |
| Tracked file count | 262 | `git ls-files` |
| Reachable commit count | 7 | `git rev-list --all --count` |
| Initial working tree | Clean; no modified or non-ignored untracked files | `git status --short --untracked-files=all` |
| Initial whitespace check | Passed | `git diff --check` |
| Handbook PDF | Not found at the repository root or among tracked PDFs | `Test-Path`; `git ls-files '*JobWallah*Handbook*.pdf'` |

Git author metadata attributes all seven reachable commits to Rohit Patil. This is evidence of commit attribution, not proof that the author personally wrote every line. The commit history identifies work areas including the Spring Boot foundation, authentication/API fixes, Gemini integration, frontend reliability, interview-preparation documentation, and Render preparation. The latest commit changes 24 files; examples include the Dockerfile, SerpAPI service/tests, job-search UI/store/tests, and application-prefill helper/tests.

**Credential hygiene — verified by a limited pattern scan:** The scan checked the seven reachable Git commits for common structured Google/GitHub/Razorpay/AWS credentials, literal JWT-shaped strings, and private-key blocks; it found no matches. No certificate or truststore file is tracked; the tracked environment-template files are `.env.example`, `backend-springboot/.env.example`, and `frontend/.env.example`. The frontend production assets also had no match for those common structured formats. This is a heuristic scan, not proof that every possible secret format is absent.

The root and Spring environment templates contain nonblank, placeholder-like values for some sensitive variable names (including `DB_PASSWORD`/`JWT_SECRET` in the root template and `JWT_SECRET` in the Spring template). Values are intentionally omitted here. The scan cannot prove a nonblank sample is synthetic; keep template secrets blank or unmistakably non-deployable. The ignored local `.env` was not read or printed.

## 3. Verified Technology Stack

| Area | Verified implementation |
|---|---|
| Frontend | React **19.2.4**, JavaScript/JSX (not TypeScript), Vite **7.3.8**, npm **11.6.2**, Node **24.12.0** in this environment. Resolved versions came from `npm ls --depth=0`; declared ranges are in `frontend/package.json`. |
| Frontend state/routing/network | Zustand **5.0.10**; React Router DOM **7.18.8**; Axios **1.22.0**. |
| Frontend styling/UI | Tailwind CSS **4.1.18** through `@tailwindcss/vite`, custom CSS, and `react-icons` **5.5.0**; no separate component library was found. |
| Backend | Java **21**; local runtime **21.0.13.1**; Spring Boot **4.2.1**; Maven **3.9.16**. |
| Backend libraries | Spring MVC/Security/Data JPA/Validation/Actuator/Mail; Flyway; MySQL Connector/J; JJWT **0.12.6**; Apache PDFBox **3.0.3**; Springdoc **3.3.0**. See `backend-springboot/pom.xml`. |
| Database | Active backend uses MySQL Connector/J and Hibernate’s MySQL dialect. The configured target is TiDB Cloud Starter, which is MySQL-compatible; the actual server version and live compatibility were not queried. Local Compose describes MySQL 8. |
| Legacy backend | Node/Express/Mongoose/MongoDB, in `backend/`; package and source are retained but are not the current deployment path. |

## 4. Frontend Architecture

- **Verified from source code:** `frontend/src/main.jsx` mounts React under `BrowserRouter`; `frontend/src/App.jsx` defines routes for profile/authentication, resume creation/listing/analysis, applications/reminders, job search, AI email, and Premium.
- **Verified from source code:** Feature state and API actions are organized in Zustand stores under `frontend/src/store/` (`auth`, `applications`, `resumes`, `reminders`, `jobSearch`, `payments`, and AI stores).
- **Verified from source code:** `frontend/src/utils/axios.js` creates one Axios client with `baseURL` from `VITE_API_BASE_URL` (fallback `http://localhost:8080`) and `withCredentials: true`. Authentication uses the backend cookie rather than storing the JWT in frontend storage.
- **Verified from source code:** Forms use native HTML constraints and backend Jakarta Validation; no dedicated form-validation framework was found. Several backend DTOs still lack maximum sizes (see Security Audit).
- **Verified from source code:** Resume preview is rendered in React; PDF generation is server-side. The frontend downloads the backend response as a Blob. No frontend PDF-generation library was found.
- **Verified from source code:** `ProtectedRoute` and `RedirectRoute` components exist but are not referenced in `App.jsx`. This is a route UX gap, not an API authorization bypass: backend endpoints require authentication.
- **Verified from source code:** `useBackendWakeUp` polls `/api/health` every 3 seconds, stops on success, and stops waiting after 120 seconds. It does not show a backend error after that timeout.
- **Verified from source code:** Job tracking navigates to `/applications/new`; `getApplicationPrefillFromJob` copies company/title and adds location/listing URL/source to Notes. There are no structured application-location or listing-URL fields in the persistence DTO/model.
- **Verified from source code:** Frontend optional integrations load Razorpay Checkout and use `VITE_RAZORPAY_KEY_ID`; a Vite variable is public by design and must never contain a private key.

## 5. Backend Architecture

- **Verified from source code:** `JobWallahApplication` enables JPA auditing, scheduling, and async processing. Controllers are grouped by auth, application tracking, job search, resume, reminders, AI, payments, and health. The general flow is controller → service → Spring Data repository → JPA/Hikari → MySQL-compatible JDBC.
- **Verified from source code:** Security is stateless. `JwtAuthenticationFilter` accepts the configured cookie or a Bearer token, verifies the JWT, loads the current user, and creates a `UserPrincipal`. `AuthService` hashes passwords with BCrypt cost 10. `JwtService` rejects signing keys shorter than 32 UTF-8 bytes; token expiry defaults to seven days.
- **Verified from source code:** `CookieService` sets `HttpOnly`; `Secure` and `SameSite` are configurable. Defaults are `COOKIE_SECURE=false` and `COOKIE_SAME_SITE=Lax`, so production must override them for HTTPS/cross-origin service domains.
- **Verified from source code:** Spring Security disables framework CSRF token handling but inserts `CsrfOriginFilter`, which blocks unsafe methods unless the `Origin` exactly matches configured origins. CORS allows credentials with an explicit origin list. `CsrfOriginFilterTest` covers trusted and untrusted origins.
- **Verified from source code:** Registration/login DTOs validate nonblank input, email shape, and lengths. Global exception handling maps validation/client errors and external-provider failures to JSON responses. Unexpected exceptions are logged and returned as generic 500 responses.
- **Verified from source code:** Backend logs use SLF4J; application and security package levels are INFO. Retry logs include exception messages. The reminder scheduler currently swallows send failures without logging.
- **Verified from source code:** External HTTP clients have a 5-second connect timeout; Gemini read timeout defaults to 30 seconds; job/SerpAPI and Razorpay calls use the 10-second external-client timeout. Gemini retries transient 429/5xx failures twice with jitter; job search has no retry.
- **Verified from source code:** `ResumePdfGenerator.generate` is synchronous and returns PDF bytes. `ResumePdfExtractor` enforces a 5 MiB limit, checks extension/content type and `%PDF` magic bytes, then uses PDFBox.
- **Verified from source code:** `PaymentService` creates Razorpay orders and verifies HMAC signatures; payment activation is conditional on Razorpay credentials. No webhook or refund controller was found.
- **Verified from source code:** `AsyncConfig` declares a 4-core/12-max executor and `@EnableAsync` is enabled, but no `@Async` use was found. The primary HTTP work remains synchronous.

## 6. Database Design

**Provider/version:** **Unverified live.** Source config is MySQL-compatible; the user’s deployment target is TiDB Cloud Starter. No database connection, version query, migration, or data operation was performed during this audit.

**Verified from migration source:** `V1__init_schema.sql` creates 10 tables; `V2__analysis_cache.sql` adds `resume_analyses`, for 11 total.

| Tables | Purpose and relationships |
|---|---|
| `users` | Account, password hash, role, job-search count/window, premium fields; unique email and optimistic `version`. |
| `resumes` | Owner and personal details; FK to users with cascade delete. |
| `resume_educations`, `resume_experiences`, `resume_projects`, `resume_skills`, `resume_achievements` | Ordered resume child collections; FKs to resumes with cascade delete. |
| `job_applications` | Company, role, status, date, notes; FK to user with cascade delete. |
| `reminders` | User/application, title, time, completed/email-sent flags; FKs to users and applications with cascade delete. |
| `payments` | User/order/payment IDs, amount, status, currency/plan; order and payment IDs are unique. |
| `resume_analyses` | Resume/job text, input hash, score and analysis fields; FK to user, unique input hash. No Spring entity/repository/service reference was found. |

Primary keys are 36-character string IDs generated as UUIDs. The schema uses InnoDB, `utf8mb4`, and MySQL-compatible types. Important indexes include `(user_id, created_at)` for resumes/applications/payments, parent plus `display_order` for resume children, and `(completed, email_sent, remind_at)` for due-reminder scans. A unique constraint protects user email and payment/order identifiers.

**Verified from source code:** Service operations use `@Transactional`; read operations are marked read-only. JPA uses `ddl-auto: validate`, `open-in-view: false`, batch size 25, and Hikari defaults of 5 maximum/1 minimum connections. Flyway has two migrations and `baseline-on-migrate=true`.

**Risks from source:** List endpoints are unpaginated; the admin payment-total path loads every payment and associated user details. The due-reminder scheduler loads all due reminders in one pass. `resume_analyses` appears to be unused schema, not a functioning cache.

## 7. API Inventory

All paths below are in the active Spring Boot backend. Unless noted, `SecurityConfig` requires authentication. Public here means Spring authorization permits the route; unsafe requests still pass the Origin filter.

| Route | Methods | Access/behavior |
|---|---|---|
| `/api/health` | GET | Public liveness response. |
| `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | POST | Public; sets/clears the HttpOnly JWT cookie. |
| `/api/auth/me` | GET | Authenticated current-user response. |
| `/api/jobs/search` | POST | Authenticated SerpAPI Google Jobs search and free-plan allowance. |
| `/api/application` | GET, POST | List/create current user’s tracked applications. |
| `/api/application/{id}` | GET, PUT, DELETE | Owner-scoped read/update/delete. |
| `/api/resume` | GET, POST | List/create current user’s resumes. |
| `/api/resume/{id}` | GET, PUT, DELETE | Owner-scoped read/update/delete. |
| `/api/resume/download` | POST | Synchronous PDF generation from request content. |
| `/api/reminder` | GET, POST | List/create current user’s reminders. |
| `/api/reminder/application/{appId}` | GET | Owner-scoped reminder list for an application. |
| `/api/reminder/{id}` | PUT, DELETE | Owner-scoped update/delete. |
| `/api/ai-analysis/analyze` | POST | Authenticated PDF/job-description analysis. |
| `/api/ai-suggestions/improve-content`, `/api/ai-suggestions/improve-summary` | POST | Authenticated Gemini-generated suggestions. |
| `/api/ai/generate` | POST | Authenticated AI email-draft generation; does not send email. |
| `/api/payment/create-order`, `/api/payment/verify` | POST | Authenticated Razorpay order/verification. |
| `/api/payment/status` | GET | Current user’s premium status. |
| `/api/payment/total` | GET | ADMIN role only; returns payment totals/details. |
| `/actuator/health` | GET | Health actuator endpoint is exposed and permitted. `/actuator/info` is exposed but not explicitly public. |
| `/swagger-ui/**`, `/v3/api-docs/**` | GET | Swagger UI/API docs are permitted publicly. |

## 8. Performance Measurements

All measurements are local development observations, not production results. No backend API process was listening on port 8080, and no database-backed endpoint was started because the application’s local environment can point to TiDB and endpoint tests could write records.

### Local Vite HTTP measurements

Test conditions: Windows; AMD Ryzen 5 6600H; 12 logical processors; 15.3 GiB RAM; Node 24.12.0; the already-running local Vite development server was confirmed by its Vite client and React entry markers. A PowerShell/.NET `HttpClient` made 100 sequential GETs to each route, read each response body, and counted only HTTP 200 as success. No API credentials, cookies, or database were involved. Throughput is sequential requests divided by elapsed wall time, not a concurrent load test.

| Endpoint | Method | Requests | Success/fail | Avg ms | Median ms | p95 ms | p99 ms | Min–max ms | Sequential req/s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `http://127.0.0.1:5173/` | GET | 100 | 100 / 0 | 9.12 | 6.13 | 12.43 | 16.33 | 4.53–231.34 | 105.31 |
| `http://127.0.0.1:5173/job-search` | GET | 100 | 100 / 0 | 7.66 | 7.19 | 8.53 | 21.87 | 5.69–36.33 | 130.15 |

These are development-server HTML responses only. They do not measure React browser rendering, API calls, Render, or production CDN performance.

### Backend API endpoints

| Endpoint | Result |
|---|---|
| `GET /api/health` | Not measured: `localhost:8080` did not respond. The source endpoint exists, but no backend server was started. |
| Registration/login, job search, application, resume, reminder, AI, payment | Not measured over HTTP. They require a backend and/or database/provider. No production/local `.env` was read to connect to TiDB or paid services. |

## 9. Feature-Specific Benchmarks

### Resume/PDF

- **Verified from source code:** `ResumeController.download` directly calls `ResumePdfGenerator.generate` and returns a PDF attachment; this operation is synchronous. The generator creates an in-memory PDF with PDFBox and handles page breaks.
- **Measured locally:** Direct Java invocation of `ResumePdfGenerator.generate` with one fixed synthetic resume: 10 warmups followed by 100 measured calls on JDK 21.0.13.1 / the hardware above. **100/100 completed**; mean PDF size **1,528 bytes**; average **3.115 ms**, median **2.783 ms**, p95 **5.027 ms**, p99 **7.928 ms**, min **1.636 ms**, max **8.179 ms**.
- This is a small, single-threaded generator microbenchmark, not endpoint latency or throughput. No heap profiler was used. `ResumePdfGeneratorTest.includesAllResumeSectionsAndContinuesAcrossPages` verifies multi-page content, but its test duration is not a generation-time benchmark.

### Gemini AI

- **Verified from source code:** Provider/model are configurable via `GEMINI_API_KEY` and `GEMINI_MODEL`; default model is `gemini-3.1-flash-lite`. `GeminiClient` posts to the configured Google Generative Language Interactions endpoint, sends the key in an HTTP header, sets `store=false`, and extracts model-output steps. Connect/read timeouts and retry behavior are configured.
- **Verified through test:** `GeminiClientTest` covers structured/plain output, missing key, transient retry, non-transient errors, and timeout mapping. The tests use a mock HTTP server.
- **Unverified:** No real provider request was made; successful live response, latency, token usage, billing, and invalid real-key behavior are unknown. No paid request was made.
- **Risk:** Resume/job-description text is included in the provider prompt. `store=false` is sent, but provider data handling was not independently verified. Text-generation endpoints have no per-user rate limit or explicit content-size cap.

### Job search

- **Verified from source code:** Active implementation uses SerpAPI Google Jobs only; it has a 10-second external-client timeout and no retry. Missing API key and provider failures return explicit errors. The free allowance is three searches in a rolling 24-hour window and increments only after a successful provider response.
- **Verified through test:** `JobSearchServiceTest` covers result normalization, HTTPS-only application URLs, share-link fallback, posted-age filtering, missing key, and failed-provider quota behavior.
- **Filtering:** Keyword plus job type, work mode, and experience are concatenated into the provider query; location is sent separately. Date filtering is applied locally after fetching. Unknown/unrecognized provider date strings are allowed through rather than rejected.
- **Pagination:** Not implemented; one provider response is consumed, then locally filtered. There is no internal page/offset contract or provider next-page token handling.
- **Concurrency risk from source:** The search transaction performs the external request before saving the increment. It reads via `findById`, not the available pessimistic `findByIdForUpdate`; concurrent requests can both call the provider after passing the same quota check, and optimistic versioning may then conflict at commit.
- **Unverified:** No live SerpAPI call was made in this audit, so provider latency, quotas, live filter fidelity, and live application URLs are unknown.

### Payments and reminders

- **Verified from source code:** Payment order creation uses a fixed INR amount; verification checks the authenticated user’s stored order ID and an HMAC signature before setting premium. No actual transaction was run. No provider-side captured-status/amount lookup, webhook, refund workflow, or durable failed-payment workflow was found.
- **Verified from source code:** Reminders can be stored and scheduled. SMTP sending is disabled by default (`MAIL_ENABLED=false`); no email was sent. The scheduler retries indirectly on later scans but silently ignores failures.

## 10. Testing and Code Quality

| Command/check | Result |
|---|---|
| `mvn test` (from `backend-springboot/`) | **Passed:** 27 tests, 0 failures, 0 errors, 0 skipped; 17.451 s. |
| `mvn package -DskipTests` | **Passed:** packaged executable Spring Boot JAR; 10.038 s. |
| `npm run test:unit` (from `frontend/`) | **Passed:** 4 tests, 0 failures, 0 skipped; 705.6527 ms. |
| `npm run lint` | **Passed** via standalone runtime validation. |
| `npm run build` | **Passed** via standalone runtime validation. |
| Local HTTP-only frontend probe | **Passed:** HTTP 200 at `/` on port 5174 via the existing standalone validation plan. |
| Frontend `npm audit` | **Passed:** 0 reported vulnerabilities. |
| Legacy backend `npm audit` | **Finding:** 21 advisories (7 moderate, 11 high, 3 critical) in the legacy lockfile dependency tree. |
| `git diff --check` | **Passed** before report creation; final report whitespace check is recorded in final verification. |

Backend tests are focused unit/controller tests using mocks and `MockRestServiceServer`; no Spring application-context/database integration test was found. The POM declares H2 and Testcontainers dependencies, but the reviewed test source does not exercise a live database. Frontend has two unit-test files and four Playwright E2E specs.

**E2E not run:** `frontend/e2e/test-support.js` requires Docker Compose/MySQL, creates a test account, and deletes that account in its `finally` cleanup. Running it would modify database records, contrary to the audit constraints. Docker Engine was also unavailable.

**Test parser note:** The standalone validation runner passed all four assertions but could not parse Node’s TAP output into counts. The direct `npm run test:unit` run independently confirmed 4 passed.

The Spring tests emitted Mockito/Byte Buddy dynamic-agent warnings on this JDK; they did not fail. No JaCoCo or other coverage report was generated, so no coverage percentage is claimed. ESLint is the frontend static check. No Maven vulnerability scanner is configured or available in the repository; Maven dependency CVE status is therefore unverified.

## 11. Security Audit

### Positive controls verified in source

- BCrypt password hashing (cost 10); JWT signing-key minimum of 32 bytes; token expiry; HttpOnly cookie.
- Exact-origin CORS with credentials and an unsafe-method Origin filter.
- Owner-scoped application/resume/reminder lookups and AI email lookup; ADMIN-only payment totals.
- JPA repository/derived queries and parameterized JPQL; no raw user-concatenated SQL found in the active Spring path.
- PDF upload size, extension, MIME, and magic-byte checks.
- Provider keys are read from server configuration; frontend environment variables are public and should only contain public configuration.
- `.gitignore` and `.dockerignore` exclude `.env` files, build output, and certificate/truststore/private-key extensions.

### Findings

| Severity | Finding and impact | Evidence / status |
|---|---|---|
| **High (conditional; legacy service only)** | The legacy Node payment verifier accepts a valid Razorpay signature but does not check that the order belongs to the authenticated user. It updates `isPremium` before inserting the payment record and does not use a transaction. If this legacy service is deployed, a valid signed payment could be replayed against another account; a duplicate payment insert can fail after the premium update. | **Verified from source code:** `backend/controllers/payment.controller.js`, `verifyPayment`; route is authenticated in `backend/routes/payment.route.js`. Not the Docker/Render backend. |
| **High (dependency risk; legacy lockfile only)** | `npm audit` reports **21 advisories: 3 critical, 11 high, 7 moderate**, including findings in `mongodb`, `proxy-addr`, `axios`, `multer`, `nodemailer`, `body-parser`, and transitive packages. The legacy package’s dependencies are not installed locally; the audit used its lockfile. Do not deploy this backend without remediation and re-audit. | **Measured/verified by command:** `npm audit` in `backend/`; package findings are from `backend/package-lock.json`. |
| **Medium** | Active Spring payment verification checks user/order ownership and HMAC, but does not query Razorpay to confirm captured status and actual amount/currency. There is no webhook/refund flow. This leaves payment-state validation dependent on the browser-return signature flow. | **Verified from source code:** `PaymentService.verify`, `PaymentService.createOrder`; live payment behavior untested. |
| **Medium** | Gemini endpoints have no user-level request quota or explicit text-size cap. Authenticated users can submit repeated/large prompts, risking unexpected provider cost and resource use. Resume/JD content is sent to Google; user disclosure/retention policy should be explicit. | **Verified from source code:** `AiAnalysisController`, `AiSuggestionsController`, `AiEmailController`, `GeminiClient`; no live API call made. |
| **Medium** | Job-search quota checks are not serialized before the external call. Concurrent requests can race, consume multiple provider requests, or conflict at commit. A pessimistic-lock repository method exists but is not used by `JobSearchService`. | **Verified from source code:** `JobSearchService.search`, `UserRepository.findByIdForUpdate`; sequential unit tests do not cover concurrency. |
| **Medium** | Reminder delivery catches and ignores every exception. Failures are not observable; multiple application instances can select the same due reminder and send duplicates because there is no claim/lock. | **Verified from source code:** `ReminderScheduler.processDueReminders`; SMTP is disabled by default. |
| **Medium (configuration-dependent)** | Cookie defaults are `Secure=false` and `SameSite=Lax`. Incorrect production environment settings can weaken cookie transport protections or break cross-origin auth. | **Verified from source code:** `application.yml`, `AppProperties`, `CookieService`. Render instructions require secure/appropriate SameSite settings; deployment is unverified. |
| **Low** | Login distinguishes “sign up first” from “wrong credentials”, allowing account enumeration; no login/signup throttling was found. Signup password minimum is six characters. | **Verified from source code:** `AuthService.login`, `SignupRequest`; no brute-force test performed. |
| **Low** | Logout clears the browser cookie but does not revoke the JWT server-side; a copied token remains valid until expiry (default seven days). | **Verified from source code:** `AuthController.logout`, `CookieService`, `JwtService`. |
| **Low** | Several DTOs accept unbounded strings/lists; application company/role have no max matching DB column sizes, resume fields/lists have no limits, and reminder update omits `@Valid`. Large inputs or overlength DB values can cause resource use or persistence errors. | **Verified from source code:** `ApplicationDtos`, `ResumeDtos`, `ReminderController.update`, `AiSuggestionsController`. |
| **Informational** | `/api/health` is liveness only and always returns 200 from its controller; it does not verify TiDB/Flyway readiness. | **Verified from source code:** `HealthController.health`. |
| **Informational** | Tracked environment examples contain nonblank placeholder-like sensitive assignments. No common structured secret patterns were found in seven commits, but heuristics cannot prove every sample is fake. | **Verified by limited scan:** variable names only; values intentionally omitted. |

`SecurityConfig` disables Spring’s built-in CSRF token mechanism, but the custom Origin filter is a browser-oriented mitigation for unsafe methods. It should remain aligned with CORS origins; non-browser clients that omit `Origin` will be rejected for unsafe requests.

## 12. Deployment Architecture

- **Verified from source/config:** Render’s backend is a Docker Web Service using `backend-springboot/Dockerfile` with that directory as build context. The image uses Java 21 JDK/JRE stages, Maven 3.9.16, imports ISRG Root X1 into the runtime Java truststore, checks PKCS12 readability and the configured fingerprint as non-root, and runs as `jobwallah`.
- **Verified from source/config:** Spring uses `server.port: ${PORT:8080}`. `EXPOSE 8080` is a container hint; Render’s `PORT` value takes precedence.
- **Verified from source/config:** The TiDB JDBC URL defaults to `sslMode=VERIFY_IDENTITY` and the Java runtime truststore. Keep `DB_URL` unset in production unless intentionally providing an equally verified secure URL. Hikari defaults are 5/1.
- **Verified from source/config:** Flyway runs migrations at startup; Hibernate validates the schema. `DemoAccountSeeder` writes a demo account only if its optional variables are configured.
- **Verified from README/config:** Render backend variables include `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, CORS/cookie settings, TiDB truststore settings, pool limits, and optional AI/search/payment/mail/demo settings. Secret values must remain private; this report lists names only.
- **Verified from source/config:** Frontend uses build-time `VITE_API_BASE_URL`, appends `/api/...` paths, and sends credentialed requests. The Render Static Site build/publish settings and `/*` → `/index.html` rewrite exist only in README instructions, not a Render Blueprint file.
- **Unverified:** Docker Engine was unavailable (`docker info` failed); no image was built, so the actual selected image’s truststore and fingerprint assertion were not executed here. No Render service, dashboard setting, outbound CIDR, TiDB allowlist, TLS connection, or startup migration was inspected.
- **Unverified:** `GET /api/health` returned no response on local port 8080. No production health response was observed.

`docker-compose.yml` runs the Spring backend against local MySQL 8 and explicitly overrides `DB_URL` with `useSSL=false`; this is local-only Compose configuration and must not be copied into Render/TiDB settings. The legacy `backend/` service is not referenced by the Render instructions.

## 13. Reliability and Scalability

- **Verified from source code:** The Hikari pool is intentionally small (5 max/1 min) for a low-resource deployment; this is a capacity cap, not evidence of production throughput.
- **Verified from source code:** Job search calls SerpAPI synchronously from a transaction; Gemini and payment requests are synchronous too. `AsyncConfig` is not used by the main request flows.
- **Verified from source code:** No API pagination was found. User resume/application/reminder lists and admin payment details can grow without response-size bounds.
- **Verified from source code:** AI retries transient 429/5xx twice; SerpAPI has a timeout but no retry. Email scheduler can retry on later scans because `email_sent` remains false, but failures are silent and multi-instance deduplication is absent.
- **Measured locally:** PDF generation and Vite page request results are in Sections 8–9. They are single-process/local tests and must not be extrapolated to Render.
- **Unverified:** Render free-instance cold starts, TiDB network latency, external provider availability/quotas, connection-pool saturation, and production concurrency.

## 14. Implemented vs Unimplemented Features

| Feature | Status |
|---|---|
| JWT signup/login/logout and current-user lookup | **Implemented in active Spring backend**; no live DB test in this audit. |
| Resume CRUD and server-side PDF download | **Implemented**; generator test and local microbenchmark passed. |
| PDF resume upload/extraction for AI analysis | **Implemented** with 5 MiB checks; no real user file/provider call. |
| AI resume analysis, resume suggestions, AI email draft | **Implemented conditionally** on Gemini configuration; email endpoint generates text only. Live model use unverified. |
| Google Jobs search through SerpAPI | **Implemented conditionally** on SerpAPI key; one response page only, no scraping fallback in Spring. Live provider result unverified here. |
| Application tracking | **Implemented**; job title/company prefill and location/listing URL are preserved in Notes, not dedicated columns. |
| Reminder records/scheduling | **Implemented**; SMTP delivery optional and disabled by default. |
| Premium order/signature verification | **Implemented conditionally** on Razorpay credentials; provider capture-state verification, webhook, refunds, and failure lifecycle are not implemented. |
| Resume analysis cache | **Planned/not implemented in active code:** migration creates `resume_analyses`, but no matching entity/repository/service was found. |
| LinkedIn job source | **Present only in legacy Node backend**; current Spring search uses SerpAPI only. |
| Render Static Site rewrite | **Documented/manual dashboard configuration**, not checked against a live Render service. |
| Pagination/general API rate limiting | **Not implemented** beyond the per-user daily job-search allowance. |
| Password reset/email verification | **Not found** in active routes. |

## 15. Technical Risks and Limitations

1. The legacy backend must not be mistaken for the deployed backend. It contains a separate MongoDB implementation, a LinkedIn jobs package, a different payment verifier, and an npm lockfile with critical/high advisories.
2. The active Spring payment path is stronger about order ownership, but still needs authoritative provider payment-state/amount checks before enabling real payments.
3. AI request size/usage controls, authentication throttling, and search-quota concurrency protection are absent.
4. Reminder email failures are silent and delivery is not safe for multiple replicas.
5. Backend API, database, external-service, and production performance were not measured; no TiDB records were touched.
6. Docker image/truststore build and runtime remain unverified because Docker Engine was unavailable.
7. Maven dependency CVEs and code coverage remain unverified; npm audit does not cover Maven.
8. The requested `JobWallah_Complete_Interview_Handbook.pdf` was not present in the repository. No handbook file was modified.

## 16. Interview-Relevant Engineering Decisions

Topics the implementation supports explaining:

- **Layered monolith:** Spring controllers, services, repositories, DTOs, and entities are split by domain; this reduces coupling without introducing distributed-service complexity.
- **Cookie JWT session:** JWT is HttpOnly-cookie based with stateless server-side authentication; explain why `Secure`, `SameSite`, exact CORS, and Origin checks must be configured together.
- **Database migration strategy:** Flyway owns schema creation and Hibernate validates mappings; TiDB is accessed through MySQL Connector/J with hostname-verified TLS.
- **Owner scoping:** Repository methods include user IDs when accessing applications, resumes, reminders, and related AI email context to prevent cross-account object access.
- **Provider boundary:** Google Jobs is fetched through SerpAPI rather than scraped in the active backend; provider errors are mapped and the free quota increments only after a successful response.
- **Server-side PDF:** PDFBox produces a downloadable attachment and page-breaks long content; this avoids browser-side PDF dependencies but keeps generation synchronous and memory-based.
- **External-call tradeoffs:** Explicit timeouts and bounded Gemini retries improve failure behavior; holding database transactions during some external calls is a scalability tradeoff to improve.
- **Migration evolution:** `resume_analyses` exists in schema but is not wired into the runtime; describe it as unused schema, not a working cache.

**Contribution attribution:** Git author metadata shows the repository commits under Rohit Patil, and source/commit evidence includes Spring security, Gemini request handling, SerpAPI failure/quota tests, application-prefill tests, and Render TLS Docker checks. This is evidence of repository-attributed work, not a guarantee that every existing module or line was personally authored.

## 17. Recommended Improvements

Prioritized recommendations; **not applied** in this audit:

1. Keep the legacy Node backend out of deployment. If it is retained as runnable code, remediate its 21 lockfile advisories and repair payment order ownership/transaction behavior; otherwise document/retire it after approval.
2. Before enabling Razorpay, confirm provider-side payment is captured and amount/currency/order match, add idempotent state transitions, and define webhook/refund/failure handling.
3. Add bounded input sizes and per-user rate limits for authentication and paid AI endpoints; reduce account-enumeration differences.
4. Make production cookie security fail closed (or validate production configuration at startup); keep exact CORS and Origin allowlists.
5. Make the job-search quota atomic under concurrency and avoid holding a DB transaction through the SerpAPI request.
6. Add observable email failure handling and a claim/lock/outbox strategy before running multiple backend instances.
7. Add pagination and limits to list/admin endpoints; avoid materializing all payment rows for totals.
8. Add isolated database integration tests and safe API smoke tests against disposable local data; do not use production TiDB for test fixtures.
9. Run a Docker build and verify startup/migrations against a non-production TiDB database; do not disable TLS verification.
10. Add a Maven dependency vulnerability scan and a coverage tool/report if those checks are required; do not infer coverage from test count.
11. Keep `.env.example` secret values blank or clearly synthetic and ensure local secrets remain ignored.

## 18. Verified Facts vs Unverified Claims

| Claim | Status |
|---|---|
| Active Render code path is Spring Boot 4.2.1/Java 21 with React/Vite frontend | **Verified from source code** |
| Backend unit tests and frontend unit tests pass | **Verified through test** |
| Frontend lint/build pass | **Verified through test** |
| Legacy npm tree reports 21 advisories; active frontend tree reports 0 | **Verified through `npm audit`** |
| PDFBox direct generation timings in Section 9 | **Measured locally** |
| Local Vite HTTP status/latency values in Section 8 | **Measured locally** |
| `/api/health` is a live/DB-ready check | **Unverified; source shows liveness-only response** |
| Render Docker image builds and contains the validated runtime truststore | **Unverified; Docker Engine unavailable** |
| TiDB connection, migrations, outbound allowlist, and Render CORS/cookie behavior | **Unverified; no live connection/deployment** |
| Live Gemini/SerpAPI/Razorpay/SMTP behavior or cost | **Unverified; no provider calls** |
| Resume analysis cache and payment webhook/refund handling | **Planned/not implemented in active code** |
| Production latency, throughput, capacity, and uptime | **Unverified; no production observations** |
