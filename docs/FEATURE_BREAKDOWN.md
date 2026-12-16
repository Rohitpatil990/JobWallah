# JobWallah — Complete Feature Breakdown

Every feature below was discovered directly from the source code in `backend/` and `frontend/`.

---

## 1. Authentication & User Session Management
- **Source:** `auth.controller.js`, `verifyToken.js`, `generateTokenAndSetCookie.js`, `auth.store.js`, `Signup.jsx`, `Login.jsx`, `Navbar.jsx`, `Profile.jsx`.
- **Capabilities:**
  - User registration (`name`, `email`, `password`) with duplicate-email check and BCrypt password hashing (cost 10).
  - User login (`email`, `password`) with BCrypt verification.
  - Stateless JWT authentication (7-day expiry) delivered in an `HttpOnly` cookie named `token`.
  - Session hydration (`GET /api/auth/me`) returning the authenticated user's profile (excluding `password`) including `isPremium`, `premiumPurchaseDate`, `jobSearchCount`, `lastJobSearch`, `createdAt`.
  - Logout (`POST /api/auth/logout`) clearing the `token` cookie.
  - Optional demo-account creation at backend startup when `DEMO_ACCOUNT_EMAIL` and `DEMO_ACCOUNT_PASSWORD` are configured.

## 2. Profile & Career Dashboard
- **Source:** `Profile.jsx`.
- **Capabilities:**
  - Displays time-of-day greeting, user initials avatar, name, email, member-since date, and Free/Premium account status with Upgrade link.
  - Aggregates metrics client-side from resumes and applications: total resumes, total applications, interviews count (`status === 'Interview'`), and response rate (`status !== 'Applied'`).
  - Displays the 3 most recent applications and quick-action navigation cards.

## 3. Resume Builder & PDF Export
- **Source:** `resume.controller.js`, `resume.model.js`, `resume.store.js`, `CreateResume.jsx`, `MyResumes.jsx`, `ResumePreview.jsx`, `editors/*`.
- **Capabilities:**
  - Create, list, view by ID, update, and delete multiple resumes per authenticated user (enforcing `userId` ownership).
  - Structured resume sections:
    - `title`
    - `personalInfo` (`name`, `email`, `phone`, `location`, `linkedin`, `github`)
    - `summary`
    - `education[]` (`institution`, `degree`, `location`, `startDate`, `endDate`)
    - `experience[]` (`role`, `company`, `location`, `startDate`, `endDate`, `bullets[]`)
    - `projects[]` (`name`, `techStack[]`, `startDate`, `endDate`, `bullets[]`)
    - `skills` (`languages[]`, `frameworks[]`, `aiTools[]`, `databases[]`, `coreCS[]`)
    - `achievements[]`
  - Live preview in React and server-side A4 PDF generation (`POST /api/resume/download`) with centered contact header, clickable `mailto:` and `https://` links, section divider lines, and formatted bullet lists.

## 4. AI Resume Content Suggestions
- **Source:** `aiSuggestions.controller.js`, `geminiSuggestions.js`, `aiSuggestions.store.js`, `AIModal.jsx`.
- **Capabilities:**
  - Improve bullet points (`POST /api/ai-suggestions/improve-content`): accepts `content` and `numberOfPoints` (validated `1..10`), asks Gemini to rewrite into action-verb, quantifiable, ATS-friendly bullet lines, and returns `points: string[]`.
  - Improve professional summary (`POST /api/ai-suggestions/improve-summary`): accepts `content`, asks Gemini for a concise 2–3 sentence ATS-friendly summary, and returns `summary: string`.

## 5. AI Resume vs. Job Description Analysis
- **Source:** `aiAnalysis.controller.js`, `upload.js`, `pdfExtractor.js`, `geminiAnalysis.js`, `aiAnalysis.store.js`, `Analysis.jsx`.
- **Capabilities:**
  - Accepts multipart upload of a PDF resume (`resume` field, max 5 MB, `.pdf` / `application/pdf` only) and `jobDescription` text.
  - Extracts plain text from the PDF buffer in memory (never written publicly).
  - Sends resume text + job description to Gemini and parses structured JSON output:
    - `overallScore` (0–100)
    - `keywordMatch` (0–100)
    - `experienceMatch` (0–100)
    - `summary`
    - `matchedSkills[]`
    - `missingSkills[]`
    - `strengths[]`
    - `weaknesses[]`
    - `recommendations[]`

## 6. Job Application Tracker
- **Source:** `application.controller.js`, `application.model.js`, `application.store.js`, `Application.jsx`, `CreateApplication.jsx`, `EditApplication.jsx`.
- **Capabilities:**
  - Create, list (sorted newest first by `createdAt`), view by ID, update, and delete job applications owned by the authenticated user.
  - Fields: `company` (required), `role` (required), `status` (`Applied`, `Interview`, `Offer`, `Rejected`; default `Applied`), `appliedDate`, `notes`.
  - Status summary counters (`Applied`, `Interview`, `Offer`, `Total`) on the frontend.

## 7. Application Reminders & Scheduled Email Notifications
- **Source:** `reminder.controller.js`, `reminder.model.js`, `reminder.job.js`, `email.service.js`, `reminder.store.js`, `ReminderForm.jsx`, `ReminderList.jsx`.
- **Capabilities:**
  - Attach reminders (`title`, `remindAt`, `applicationId`) to an application owned by the user.
  - List all user reminders (populated with `application` summary: `_id`, `company`, `role`, `status`) or list reminders for a specific application, sorted ascending by `remindAt`.
  - Update reminder (`title`, `remindAt`, `completed`) and delete reminder.
  - Background scheduler running every 5 minutes finds reminders where `remindAt <= now`, `completed == false`, and `emailSent == false`, sends email to the user's email address via SMTP, and sets `emailSent = true`.

## 8. AI Email Generator
- **Source:** `aiEmail.controller.js`, `aiPrompt.js`, `geminiMail.js`, `aiEmail.store.js`, `AiEmailGenerator.jsx`.
- **Capabilities:**
  - Generates job-related emails (`emailType`: `cold_outreach`, `follow_up`, or `custom`) with a subject line and body.
  - Can be invoked either linked to a saved `applicationId` (pulling `company`, `role`, `status` after verifying ownership) or standalone with `manualCompany` and `manualRole`, plus `customContext`.
  - Returns `{ emailBody }`.

## 9. Job Discovery & Rate-Limited Search Quota
- **Source:** `jobSearch.controller.js`, `linkedinJobs.js`, `serpApiJobs.js`, `jobSearch.store.js`, `JobSearch.jsx`.
- **Capabilities:**
  - Authenticated job search (`POST /api/jobs/search`) accepting `keyword` (required), `location`, `jobType`, `remoteFilter`, `experienceLevel`, `dateSincePosted`.
  - Enforces a rolling 24-hour quota for free users:
    - If `lastJobSearch` is null or older than 24 hours, resets `jobSearchCount` to `0`.
    - Allows up to **3 searches per 24 hours**; 4th attempt returns `429 Too Many Requests`.
    - Premium users (`isPremium == true`) bypass the quota and receive `searchesRemaining: "unlimited"`.
  - Queries LinkedIn jobs and SerpAPI Google Jobs concurrently, merges up to 10 combined results, and reports per-source counts and `searchesRemaining`.

## 10. Premium Subscription & Razorpay Payments
- **Source:** `payment.controller.js`, `payment.model.js`, `payment.store.js`, `Premium.jsx`.
- **Capabilities:**
  - Create Razorpay order (`POST /api/payment/create-order`) for ₹129 (`12900` paise, `INR`, `premium_lifetime`).
  - Verify Razorpay payment signature (`POST /api/payment/verify`) using HMAC-SHA256 (`razorpay_order_id + "|" + razorpay_payment_id` signed with `RAZORPAY_KEY_SECRET`), upgrade `User.isPremium = true`, set `premiumPurchaseDate`, and persist a `Payment` record.
  - Check user premium status (`GET /api/payment/status`).
  - Admin/aggregate query (`GET /api/payment/total`) returning total payment count, sum amount, and payment history populated with user name/email.

## 11. Backend Health Check
- **Source:** `health.route.js`, `useBackendWakeUp.js`, `WakeUpLoader.jsx`.
- **Capabilities:**
  - Public endpoint `GET /api/health` returning `{ status: "ok", timestamp, message: "Backend is awake and ready!" }`.
