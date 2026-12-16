# JobWallah — Existing API Documentation

Base URLs:
- Original Node.js dev: `http://localhost:5000`
- Migrated Spring Boot dev: `http://localhost:8080`
Authentication Mechanism: JWT stored in HTTP-only cookie named `token` (7-day expiry).

---

## 1. Health Endpoint

### `GET /api/health`
- **Auth:** Public
- **Response `200 OK`:**
```json
{
  "status": "ok",
  "timestamp": "2026-12-15T17:00:00.000Z",
  "message": "Backend is awake and ready!"
}
```

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/signup`
- **Auth:** Public
- **Request Body:**
```json
{ "name": "string", "email": "string", "password": "string" }
```
- **Responses:**
  - `201 Created` (sets `token` cookie): `{ "message": "User has been created", "user": { "_id": "...", "name": "...", "email": "...", "jobSearchCount": 0, "lastJobSearch": null, "isPremium": false, "premiumPurchaseDate": null, "razorpayOrderId": null, "razorpayPaymentId": null, "createdAt": "...", "updatedAt": "..." } }`
  - `400 Bad Request`: `{ "message": "Please fill all the fields" }` or `{ "message": "User already exist" }`

### `POST /api/auth/login`
- **Auth:** Public
- **Request Body:**
```json
{ "email": "string", "password": "string" }
```
- **Responses:**
  - `200 OK` (sets `token` cookie): `{ "message": "User logged in", "user": { ... } }`
  - `400 Bad Request`: `{ "message": "Please fill all the fields" }` / `{ "message": "Sign up first" }` / `{ "message": "Wrong credentials" }`

### `POST /api/auth/logout`
- **Auth:** Public
- **Responses:**
  - `200 OK` (clears `token` cookie): `{ "message": "User logged out" }`

### `GET /api/auth/me`
- **Auth:** Required (`token` cookie)
- **Responses:**
  - `200 OK`: `{ "message": "User found", "user": { ... } }`
  - `401 Unauthorized`: `{ "message": "No Token" }` or `{ "message": "Unauthorised" }`

---

## 3. Resumes (`/api/resume`) — All endpoints require Auth

### `POST /api/resume`
- **Request Body:**
```json
{
  "title": "Professional Resume",
  "personalInfo": { "name": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "" },
  "summary": "",
  "education": [{ "institution": "", "degree": "", "location": "", "startDate": "", "endDate": "" }],
  "experience": [{ "role": "", "company": "", "location": "", "startDate": "", "endDate": "", "bullets": [""] }],
  "projects": [{ "name": "", "techStack": [""], "startDate": "", "endDate": "", "bullets": [""] }],
  "skills": { "languages": [""], "frameworks": [""], "aiTools": [""], "databases": [""], "coreCS": [""] },
  "achievements": [""]
}
```
- **Response `201 Created`:** `{ "message": "Resume created successfully", "resume": { "_id": "...", "userId": "...", ... } }`

### `GET /api/resume`
- **Response `200 OK`:** `{ "message": "Resumes fetched successfully", "resumes": [ ... ] }`

### `GET /api/resume/:id`
- **Responses:**
  - `200 OK`: `{ "message": "Resume fetched successfully", "resume": { ... } }`
  - `404 Not Found`: `{ "message": "Resume not found" }`

### `PUT /api/resume/:id`
- **Request Body:** Same schema as `POST /api/resume`
- **Responses:**
  - `200 OK`: `{ "message": "Resume updated successfully", "resume": { ... } }`
  - `404 Not Found`: `{ "message": "Resume not found" }`

### `DELETE /api/resume/:id`
- **Responses:**
  - `200 OK`: `{ "message": "Resume deleted successfully" }`
  - `404 Not Found`: `{ "message": "Resume not found" }`

### `POST /api/resume/download`
- **Request Body:** Resume JSON object (may be unsaved)
- **Response `200 OK`:** Binary PDF stream
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="<title>.pdf"`

---

## 4. AI Resume Analysis (`/api/ai-analysis`) — Requires Auth

### `POST /api/ai-analysis/analyze`
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `resume`: PDF file (`application/pdf`, `.pdf`, max 5 MB)
  - `jobDescription`: string
- **Responses:**
  - `200 OK`:
```json
{
  "message": "Analysis completed successfully",
  "analysis": {
    "overallScore": 78,
    "matchedSkills": ["Java", "Spring Boot"],
    "missingSkills": ["Kubernetes"],
    "strengths": ["..."],
    "weaknesses": ["..."],
    "recommendations": ["..."],
    "keywordMatch": 75,
    "experienceMatch": 80,
    "summary": "..."
  }
}
```
  - `400 Bad Request`: `{ "message": "Resume PDF is required" }` / `{ "message": "Job description is required" }` / `{ "message": "Could not extract text from PDF" }`

---

## 5. AI Resume Suggestions (`/api/ai-suggestions`) — Requires Auth

### `POST /api/ai-suggestions/improve-content`
- **Request Body:** `{ "content": "string", "numberOfPoints": 3 }` (`numberOfPoints` between `1` and `10`)
- **Responses:**
  - `200 OK`: `{ "message": "Content improved successfully", "points": ["...", "..."] }`
  - `400 Bad Request`: `{ "message": "Content is required" }` or `{ "message": "Number of points must be between 1 and 10" }`

### `POST /api/ai-suggestions/improve-summary`
- **Request Body:** `{ "content": "string" }`
- **Responses:**
  - `200 OK`: `{ "message": "Summary improved successfully", "summary": "..." }`
  - `400 Bad Request`: `{ "message": "Content is required" }`

---

## 6. AI Email Generator (`/api/ai`) — Requires Auth

### `POST /api/ai/generate`
- **Request Body:**
```json
{
  "emailType": "cold_outreach | follow_up | custom",
  "applicationId": "optional-app-id",
  "manualCompany": "optional-if-no-applicationId",
  "manualRole": "optional-if-no-applicationId",
  "customContext": "optional string"
}
```
- **Responses:**
  - `200 OK`: `{ "emailBody": "Subject: ...\n\n..." }`
  - `400 Bad Request`: `{ "message": "emailType is required" }` or `{ "message": "Application not found" }`

---

## 7. Job Applications (`/api/application`) — Requires Auth

### `POST /api/application`
- **Request Body:** `{ "company": "string", "role": "string", "status": "Applied|Interview|Offer|Rejected", "appliedDate": "YYYY-MM-DD", "notes": "string" }`
- **Response `201 Created`:** `{ "message": "Application created successfully", "application": { "_id": "...", "user": "...", "company": "...", "role": "...", "status": "Applied", "appliedDate": "...", "notes": "...", "createdAt": "...", "updatedAt": "..." } }`

### `GET /api/application`
- **Response `200 OK`:** `{ "message": "Applications fetched successfully", "applications": [ ... ] }` (sorted by `createdAt` desc)

### `GET /api/application/:id`
- **Responses:**
  - `200 OK`: `{ "message": "Application fetched successfully", "application": { ... } }`
  - `403 Forbidden`: `{ "message": "Unauthorized" }`
  - `404 Not Found`: `{ "message": "Application not found" }`

### `PUT /api/application/:id`
- **Request Body:** Partial or full application fields (`company`, `role`, `status`, `appliedDate`, `notes`)
- **Responses:**
  - `200 OK`: `{ "message": "Application updated successfully", "updatedApplication": { ... } }`
  - `403 Forbidden`: `{ "message": "Unauthorized" }`
  - `404 Not Found`: `{ "message": "Application not found" }`

### `DELETE /api/application/:id`
- **Responses:**
  - `200 OK`: `{ "message": "Application deleted successfully" }`
  - `403 Forbidden` / `404 Not Found`

---

## 8. Reminders (`/api/reminder`) — Requires Auth

### `POST /api/reminder`
- **Request Body:** `{ "title": "string", "remindAt": "2026-12-15T10:30", "applicationId": "string" }`
- **Responses:**
  - `201 Created`: `{ "_id": "...", "user": "...", "application": "...", "title": "...", "remindAt": "...", "completed": false, "emailSent": false, "createdAt": "...", "updatedAt": "..." }`
  - `400 Bad Request`: `{ "message": "All fields are required" }` or `{ "message": "Application not found" }`

### `GET /api/reminder`
- **Response `200 OK`:** Array of reminder objects sorted by `remindAt` asc, with `application` populated (`{ "_id", "company", "role", "status" }`).

### `GET /api/reminder/application/:appId`
- **Response `200 OK`:** Array of reminder objects for `:appId`, sorted by `remindAt` asc.

### `PUT /api/reminder/:id`
- **Request Body:** `{ "title"?: "string", "remindAt"?: "datetime", "completed"?: boolean }`
- **Responses:**
  - `200 OK`: Updated reminder object directly.
  - `404 Not Found`: `{ "message": "Reminder not found" }`

### `DELETE /api/reminder/:id`
- **Responses:**
  - `200 OK`: `{ "message": "Reminder Deleted" }`
  - `400/404`: `{ "message": "Reminder not found" }`

---

## 9. Job Search (`/api/jobs`) — Requires Auth

### `POST /api/jobs/search`
- **Request Body:**
```json
{
  "keyword": "Software Engineer",
  "location": "India",
  "jobType": "full time",
  "remoteFilter": "remote",
  "experienceLevel": "entry level",
  "dateSincePosted": "past Week"
}
```
- **Responses:**
  - `200 OK`:
```json
{
  "success": true,
  "message": "Jobs fetched successfully",
  "data": {
    "jobs": [
      {
        "title": "...",
        "company": "...",
        "location": "...",
        "description": "...",
        "salary": "...",
        "jobType": "...",
        "postedDate": "...",
        "applyLink": "...",
        "source": "linkedin | google"
      }
    ],
    "total": 10,
    "sources": { "linkedin": 5, "google": 5 },
    "searchesRemaining": 2
  }
}
```
  - `400 Bad Request`: `{ "success": false, "message": "Keyword is required" }`
  - `429 Too Many Requests`: `{ "success": false, "message": "Daily search limit reached. Upgrade to premium for unlimited searches." }`

---

## 10. Payments (`/api/payment`) — Requires Auth

### `POST /api/payment/create-order`
- **Response `200 OK`:**
```json
{
  "success": true,
  "order": { "id": "order_xxx", "amount": 12900, "currency": "INR" }
}
```

### `POST /api/payment/verify`
- **Request Body:**
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "hex_hmac"
}
```
- **Responses:**
  - `200 OK`: `{ "success": true, "message": "Payment verified successfully" }`
  - `400 Bad Request`: `{ "success": false, "message": "Payment verification failed" }`

### `GET /api/payment/status`
- **Response `200 OK`:** `{ "success": true, "isPremium": true, "premiumPurchaseDate": "..." }`

### `GET /api/payment/total`
- **Response `200 OK`:**
```json
{
  "success": true,
  "totalPayments": 17,
  "totalAmount": 2193,
  "currency": "INR",
  "paymentDetails": [ { "_id": "...", "userId": { "_id": "...", "name": "...", "email": "..." }, "amount": 129, "currency": "INR", "plan": "premium_lifetime", "createdAt": "..." } ]
}
```
