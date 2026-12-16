# JobWallah — Node.js to Spring Boot Migration Mapping

## 1. Module & File Mapping

| Node.js File | Spring Boot Equivalent | Notes |
|---|---|---|
| `backend/index.js` | `JobWallahApplication.java`, `SecurityConfig.java`, `CorsConfig.java` | Embedded Tomcat, global CORS + filters |
| `backend/db/connectDB.js` | `application.yml` + HikariCP + Flyway | MySQL 8 connection pool & schema migrations |
| `backend/middlewares/verifyToken.js` | `JwtAuthenticationFilter.java`, `JwtService.java`, `CustomUserDetailsService.java` | Reads `token` cookie (or `Bearer` header), returns `401` on invalid/missing token |
| `backend/utils/generateTokenAndSetCookie.js` | `CookieService.java` | Generates `HttpOnly` cookie `token` (7 days, configurable `Secure`/`SameSite`) |
| `backend/middlewares/upload.js` | `MultipartConfig` (`application.yml`) + PDF validation in `AiAnalysisController` / `ResumePdfExtractor` | 5 MB limit, validates extension + `application/pdf` + PDF magic bytes `%PDF` |
| `backend/routes/health.route.js` | `HealthController.java` | `GET /api/health` |
| `backend/controllers/auth.controller.js` | `AuthController.java`, `AuthService.java` | `/api/auth/signup`, `/login`, `/logout`, `/me` |
| `backend/controllers/resume.controller.js` | `ResumeController.java`, `ResumeService.java`, `ResumePdfGenerator.java` | CRUD + Apache PDFBox A4 export with clickable links |
| `backend/controllers/aiAnalysis.controller.js` + `pdfExtractor.js` + `geminiAnalysis.js` | `AiAnalysisController.java`, `AiService.java`, `ResumePdfExtractor.java`, `GeminiApiClient.java` | PDFBox extraction + Gemini JSON structured ATS analysis |
| `backend/controllers/aiSuggestions.controller.js` + `geminiSuggestions.js` | `AiSuggestionsController.java`, `AiService.java`, `GeminiApiClient.java` | Bullet & summary improvement |
| `backend/controllers/aiEmail.controller.js` + `aiPrompt.js` + `geminiMail.js` | `AiEmailController.java`, `AiService.java`, `GeminiApiClient.java` | Ownership-checked application email generation |
| `backend/controllers/application.controller.js` | `JobApplicationController.java`, `JobApplicationService.java` | CRUD + ownership enforcement (`403` on non-owner) |
| `backend/controllers/reminder.controller.js` | `ReminderController.java`, `ReminderService.java` | CRUD + populated `application` summary |
| `backend/utils/reminder.job.js` + `email.service.js` | `ReminderScheduler.java`, `EmailNotificationService.java` | `@Scheduled(cron = "0 */5 * * * *")` + `JavaMailSender` |
| `backend/controllers/jobSearch.controller.js` + `linkedinJobs.js` + `serpApiJobs.js` | `JobSearchController.java`, `JobSearchService.java`, `LinkedInJobClient.java`, `SerpApiJobClient.java` | Pessimistic-locked 3/24h free quota + parallel LinkedIn/SerpAPI queries |
| `backend/controllers/payment.controller.js` | `PaymentController.java`, `PaymentService.java`, `RazorpayGateway.java` | Order creation, HMAC-SHA256 verification, idempotent DB transaction |

---

## 2. Endpoint Compatibility Matrix

All existing routes and HTTP methods remain **100% preserved**:

| Method | Path | Auth | Preserved Contract Details |
|---|---|---|---|
| `GET` | `/api/health` | Public | `{ status: "ok", timestamp, message }` |
| `POST` | `/api/auth/signup` | Public | Sets `token` cookie; `201 { message, user }` |
| `POST` | `/api/auth/login` | Public | Sets `token` cookie; `200 { message, user }` |
| `POST` | `/api/auth/logout` | Public | Clears `token` cookie; `200 { message }` |
| `GET` | `/api/auth/me` | Auth | `200 { message, user }` |
| `POST` | `/api/resume` | Auth | `201 { message, resume }` |
| `GET` | `/api/resume` | Auth | `200 { message, resumes }` |
| `GET` | `/api/resume/:id` | Auth | `200 { message, resume }` |
| `PUT` | `/api/resume/:id` | Auth | `200 { message, resume }` |
| `DELETE` | `/api/resume/:id` | Auth | `200 { message }` |
| `POST` | `/api/resume/download` | Auth | `200 application/pdf` binary attachment |
| `POST` | `/api/ai-analysis/analyze` | Auth | Multipart `resume` + `jobDescription`; `200 { message, analysis }` |
| `POST` | `/api/ai-suggestions/improve-content` | Auth | `200 { message, points }` |
| `POST` | `/api/ai-suggestions/improve-summary` | Auth | `200 { message, summary }` |
| `POST` | `/api/ai/generate` | Auth | `200 { emailBody }` |
| `POST` | `/api/application` | Auth | `201 { message, application }` |
| `GET` | `/api/application` | Auth | `200 { message, applications }` |
| `GET` | `/api/application/:id` | Auth | `200 { message, application }` |
| `PUT` | `/api/application/:id` | Auth | `200 { message, updatedApplication }` |
| `DELETE` | `/api/application/:id` | Auth | `200 { message }` |
| `POST` | `/api/reminder` | Auth | `201 ReminderDto` |
| `GET` | `/api/reminder` | Auth | `200 ReminderDto[]` (with `application` summary) |
| `GET` | `/api/reminder/application/:appId` | Auth | `200 ReminderDto[]` |
| `PUT` | `/api/reminder/:id` | Auth | `200 ReminderDto` |
| `DELETE` | `/api/reminder/:id` | Auth | `200 { message: "Reminder Deleted" }` |
| `POST` | `/api/jobs/search` | Auth | `200 { success, message, data: { jobs, total, sources, searchesRemaining } }` |
| `POST` | `/api/payment/create-order` | Auth | `200 { success, order: { id, amount, currency } }` |
| `POST` | `/api/payment/verify` | Auth | `200 { success, message }` |
| `GET` | `/api/payment/status` | Auth | `200 { success, isPremium, premiumPurchaseDate }` |
| `GET` | `/api/payment/total` | Auth | `200 { success, totalPayments, totalAmount, currency, paymentDetails }` |

---

## 3. Frontend Integration Adjustments Required
- `frontend/src/utils/axios.js`: Replace hardcoded `http://localhost:5000` / Render URL with `import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"`.
- Add `frontend/.env.example` documenting `VITE_API_BASE_URL` and `VITE_RAZORPAY_KEY_ID`.
- Keep all React pages, Zustand stores, and UI components unchanged!
