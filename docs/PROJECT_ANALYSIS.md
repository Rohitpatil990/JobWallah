# JobWallah — Complete Source Code Analysis

## 1. Executive Summary

**JobWallah** is a full-stack career productivity web application built originally with a **React + Vite + Tailwind CSS + Zustand** frontend (`frontend/`) and a **Node.js + Express 5 + MongoDB (Mongoose)** backend (`backend/`).

It enables job seekers to:
1. Register, authenticate via HTTP-only JWT cookies, and view a personalized career dashboard.
2. Build, edit, manage, and export ATS-friendly PDF resumes.
3. Improve resume bullet points and summaries using Google Gemini AI.
4. Upload a resume PDF and compare it against a job description using Google Gemini AI for ATS match scoring and gap analysis.
5. Search jobs across LinkedIn and Google Jobs (via SerpAPI), subject to a free-tier daily quota (3 searches per 24 hours) vs. unlimited searches for Premium users.
6. Track job applications (company, role, status, applied date, notes) and attach scheduled email reminders.
7. Generate tailored outreach and follow-up emails using Google Gemini AI.
8. Upgrade to a lifetime Premium plan (₹129 INR) via Razorpay checkout and backend HMAC-SHA256 verification.

---

## 2. Repository Inventory

### 2.1 Backend (`backend/`)
- **Entrypoint:** `backend/index.js` (Express 5 server, CORS, cookie-parser, route mounting, MongoDB connection, reminder cron startup).
- **Database:** `backend/db/connectDB.js` (Mongoose connection to `MONGO_URI`), `backend/seed.js` (70 synthetic users, resumes, applications, payments).
- **Middlewares:**
  - `backend/middlewares/verifyToken.js`: Extracts `token` cookie, verifies JWT with `JWT_SECRET`, loads `User` from MongoDB into `req.user`.
  - `backend/middlewares/upload.js`: Multer in-memory upload filter accepting `.pdf` files (`application/pdf`), max 5 MB.
- **Models (`backend/models/`):**
  - `user.model.js` (`User`)
  - `resume.model.js` (`Resume`)
  - `application.model.js` (`Application`)
  - `reminder.model.js` (`Reminder`)
  - `payment.model.js` (`Payment`)
  - `analysis.model.js` (`Analysis` — **unused/orphan model**, see Section 4)
- **Routes & Controllers:**
  - `auth.route.js` / `auth.controller.js` (`/api/auth`)
  - `resume.route.js` / `resume.controller.js` (`/api/resume`)
  - `aiAnalysis.route.js` / `aiAnalysis.controller.js` (`/api/ai-analysis`)
  - `aiSuggestions.route.js` / `aiSuggestions.controller.js` (`/api/ai-suggestions`)
  - `aiEmail.route.js` / `aiEmail.controller.js` (`/api/ai`)
  - `application.route.js` / `application.controller.js` (`/api/application`)
  - `reminder.route.js` / `reminder.controller.js` (`/api/reminder`)
  - `jobSearch.route.js` / `jobSearch.controller.js` (`/api/jobs`)
  - `payment.route.js` / `payment.controller.js` (`/api/payment`)
  - `health.route.js` (`/api/health`)
- **Utilities (`backend/utils/`):**
  - `generateTokenAndSetCookie.js`: Signs 7-day JWT and sets HTTP-only cookie `token`.
  - `pdfExtractor.js`: Uses `pdf2json` to extract text from uploaded PDF buffer.
  - `geminiAnalysis.js`: Calls `@google/generative-ai` for structured JSON ATS analysis.
  - `geminiSuggestions.js`: Calls `@google/generative-ai` to rewrite bullet points and summaries.
  - `aiPrompt.js` & `geminiMail.js`: Builds prompt for `cold_outreach` / `follow_up` / `custom` emails and calls Gemini REST API via `axios`.
  - `linkedinJobs.js`: Queries LinkedIn jobs via `linkedin-jobs-api` npm package.
  - `serpApiJobs.js`: Queries Google Jobs via `https://serpapi.com/search?engine=google_jobs`.
  - `email.service.js`: Nodemailer Gmail SMTP transporter sending `"Trackly Reminder"` emails.
  - `reminder.job.js`: `node-cron` task running every 5 minutes (`*/5 * * * *`) to dispatch due reminder emails.
  - `extractText.js`, `hash.js`, `scoring.js`: **Unused/orphan utilities** (not imported by any controller/route).

### 2.2 Frontend (`frontend/`)
- **Framework:** React 19, Vite 7, Tailwind CSS v4, React Router DOM 7, Zustand 5, Axios.
- **Configuration:** `frontend/src/utils/axios.js` configures `baseURL` (`http://localhost:5000` in dev, `https://jobwallah-backend-yo6q.onrender.com` in prod) with `withCredentials: true`.
- **Startup Wakeup:** `useBackendWakeUp.js` polls `GET /api/health` every 3 seconds (up to 120s) while showing `WakeUpLoader.jsx`, then calls `useAuthStore.getMe()`.
- **State Stores (`frontend/src/store/`):** `auth.store.js`, `resume.store.js`, `aiAnalysis.store.js`, `aiSuggestions.store.js`, `aiEmail.store.js`, `application.store.js`, `reminder.store.js`, `jobSearch.store.js`, `payment.store.js`, `toast.store.js`.
- **Pages (`frontend/src/pages/`):** `Landing`, `Signup`, `Login`, `Profile`, `ResumeLanding`, `MyResumes`, `CreateResume`, `Analysis`, `Application`, `CreateApplication`, `EditApplication`, `AiEmailGenerator`, `JobSearch`, `Premium`.

---

## 3. Environment Variables Discovered

| Variable | Used In | Purpose |
|---|---|---|
| `PORT` | `backend/index.js` | Server port (default `5000`) |
| `MONGO_URI` | `backend/db/connectDB.js` | MongoDB connection string (replaced by MySQL `DB_URL` in Spring Boot) |
| `JWT_SECRET` | `verifyToken.js`, `generateTokenAndSetCookie.js` | Secret key for signing/verifying JWT tokens |
| `GEMINI_API_KEY` | `geminiAnalysis.js`, `geminiSuggestions.js`, `geminiMail.js` | Google Gemini API key |
| `GEMINI_MODEL` | `geminiAnalysis.js`, `geminiSuggestions.js`, `geminiMail.js` | Gemini model ID (fallback `gemini-3.1-flash-lite` / `gemini-1.5-flash`) |
| `RAZORPAY_KEY_ID` | `payment.controller.js` | Razorpay API Key ID |
| `RAZORPAY_KEY_SECRET` | `payment.controller.js` | Razorpay API Key Secret (also used for HMAC-SHA256 verification) |
| `SERPAPI_API_KEY` | `serpApiJobs.js` | SerpAPI key for Google Jobs search (optional; returns `[]` if absent) |
| `EMAIL_USER` | `email.service.js` | Gmail SMTP username |
| `EMAIL_PASS` | `email.service.js` | Gmail SMTP app password |
| `VITE_RAZORPAY_KEY_ID` | `frontend/src/pages/Premium.jsx` | Public Razorpay key ID for Checkout modal |

---

## 4. Ambiguities, Quirks & Migration Risks Identified

1. **Orphan/Unused Code in Node.js Backend:**
   - `analysis.model.js` (note typos `strengthd`, `imporvements`), `extractText.js` (imports `pdf-parse` and `mammoth`, neither in `package.json`), `hash.js`, and `scoring.js` are never imported anywhere. Resume vs. JD analysis in production uses `aiAnalysis.controller.js` + `geminiAnalysis.js` + `pdfExtractor.js` statelessly.
2. **Frontend `_id` Strict Equality Coupling:**
   - Frontend stores and pages (`application.store.js`, `reminder.store.js`, `resume.store.js`, `MyResumes.jsx`, `CreateResume.jsx`, `Application.jsx`, `ReminderList.jsx`) reference `._id` and compare `entity._id === id` where `id` comes from React Router URL params (string).
   - **Mitigation:** Spring Boot DTOs will expose `_id` as a `String` (UUIDv4) so strict `===` comparisons and URL routing continue working without modifying frontend logic.
3. **Inconsistent JSON Shapes Across Node.js Endpoints:**
   - `PUT /api/application/:id` returns `{ message, updatedApplication }` (key is `updatedApplication`, not `application`).
   - `/api/reminder` endpoints return raw Reminder objects / arrays directly (with `application` populated in `GET /api/reminder`), whereas `/api/application` and `/api/resume` wrap responses in `{ message, ... }`.
   - **Mitigation:** Spring Boot controllers/DTOs will preserve exact JSON field names and wrapper structures for 100% frontend compatibility.
4. **Date/Time Input Formats from Frontend:**
   - `ReminderForm.jsx` sends `remindAt` from `<input type="datetime-local">` (e.g., `"2026-12-15T14:30"` without seconds or timezone).
   - `CreateApplication.jsx` / `EditApplication.jsx` send `appliedDate` from `<input type="date">` (e.g., `"2026-12-15"` or `""`).
   - **Mitigation:** Custom Jackson deserialization / flexible date-time parsing for both `yyyy-MM-dd'T'HH:mm` and ISO-8601 timestamps, treating blank strings as `null`.
5. **Security Gaps in Original Backend (To Fix Properly in Spring Boot):**
   - `verifyToken.js` catches JWT verification errors and returns `500` instead of `401`.
   - `createOrder` did not persist a `Payment` record in `PENDING` state, and `verifyPayment` overwrote user fields without checking order ownership or preventing duplicate `razorpayPaymentId` submissions.
   - `GET /api/payment/total` had no ownership/admin restriction and exposed all users' names, emails, and payments to any authenticated user (we will document this and restrict or scope safely while checking if any frontend page calls `/api/payment/total` — notably **no frontend file calls `/api/payment/total`**).
   - `updateApplication` / `updateResume` passed raw `req.body` directly into `findByIdAndUpdate` (mass assignment vulnerability). Spring Boot will use explicit request DTOs.
   - `email.service.js` and `reminder.job.js` swallowed exceptions silently (`catch (error) {}`). Spring Boot will log errors cleanly and avoid marking `emailSent = true` when mail delivery fails.
   - `generateTokenAndSetCookie.js` hardcoded `secure: true, sameSite: "None"`, which prevents cookies over plain HTTP in non-localhost environments. Spring Boot will make cookie `Secure` and `SameSite` configurable per environment.
6. **LinkedIn Jobs Scraping Dependency (`linkedin-jobs-api`):**
   - `linkedin-jobs-api` scrapes LinkedIn's public guest jobs endpoint (`linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search`), which has no Java SDK equivalent and can be rate-limited or blocked by LinkedIn.
   - **Mitigation:** Implement a dedicated Java HTTP + Jsoup scraper targeting the same LinkedIn guest endpoint with timeouts, User-Agent headers, and graceful fallback (returning `[]` on upstream failure just like Node.js does).
7. **Dead/Broken Frontend Files:**
   - `frontend/src/components/ProtectedRoute.jsx` forgets `({ children })` parameter and is unused in `App.jsx`. Left untouched per strict non-destructive frontend rule.
8. **Hardcoded Brand Inconsistency:**
   - `email.service.js` and `reminder.job.js` still say `"Trackly"` / `"Trackly Reminder"`. We preserve `"Trackly Reminder"` or make brand configurable via env while keeping functionality identical.
