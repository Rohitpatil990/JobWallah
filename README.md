# JobWallah

JobWallah is a full-stack career productivity application for managing resumes, exploring job listings, and tracking job applications. The active application uses a React frontend and a Java Spring Boot API backed by MySQL.

The `backend/` directory contains the earlier Node.js/MongoDB implementation. The supplied Docker Compose setup runs `backend-springboot/`; the Node.js backend is retained as a reference and is not started by Compose.

## Features

- Register and sign in with HTTP-only JWT cookies.
- Create, edit, list, and delete resumes; download resumes as PDF.
- Upload a PDF resume for AI-assisted comparison with a job description.
- Request AI-generated resume content suggestions and outreach email drafts.
- Search LinkedIn job listings and, when configured, Google Jobs through SerpAPI.
- Track job applications and schedule reminders.
- Configure Razorpay payment order creation and verification for the Premium plan.
- Enforce a daily job-search limit for free accounts.

Third-party features require their respective API or SMTP credentials. AI, SerpAPI, Razorpay, and mail credentials are not included in this repository.

## Technology

- **Backend:** Java 21, Spring Boot 3.4, Spring MVC, Spring Security, Spring Data JPA, Maven
- **Data:** MySQL 8, Flyway migrations
- **Backend integrations:** JWT (JJWT), Google Gemini, Razorpay, SerpAPI, LinkedIn guest job listings, JavaMail, PDFBox, Jsoup
- **Frontend:** React 19, Vite 7, Tailwind CSS 4, React Router 7, Zustand, Axios
- **Legacy reference backend:** Node.js, Express, and MongoDB/Mongoose (`backend/`)
- **Local orchestration:** Docker Compose

## Project layout

```text
backend-springboot/   Active Spring Boot API, Flyway migrations, and tests
frontend/             React application
backend/              Earlier Node.js/MongoDB reference backend
docs/                 Project and API documentation
docker-compose.yml    Local MySQL, Spring Boot, and frontend services
```

## Requirements

- Docker Desktop with Docker Compose (recommended), or
- Java 21, Maven 3.9+, MySQL 8, Node.js 22+, and npm

## Run with Docker Compose

From the repository root, create a local environment file and set your own values:

```powershell
Copy-Item .env.example .env
```

Edit `.env` before starting. Set a private `DB_PASSWORD` and a unique `JWT_SECRET` of at least 32 characters. The example values are placeholders for local development, not production credentials. Leave optional integration keys blank unless you have configured those services.

Start the application:

```powershell
docker compose up --build
```

Available services:

| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Spring Boot API | http://localhost:8080 |
| API health | http://localhost:8080/actuator/health |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| MySQL from the host | `localhost:3307` |

Stop the services with `docker compose down`. The MySQL data volume is retained. Use `docker compose down -v` only when you intend to delete that local database data.

## Run services locally

### Database

Create a MySQL database named `jobwallah`. Configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` for the Spring Boot application. Flyway applies the schema migrations at startup.

### Spring Boot API

From `backend-springboot/`, use Java 21 and Maven:

```powershell
mvn spring-boot:run
```

Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` in the process environment first. `JWT_SECRET` must be a private value of at least 32 characters. Set `CORS_ALLOWED_ORIGINS` to the frontend origin if it differs from `http://localhost:5173`.

### Frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
$env:VITE_API_BASE_URL = "http://localhost:8080"
npm run dev
```

## Configuration

Copy `.env.example` to `.env` for Compose. `.env` files are ignored by Git; do not commit real credentials.
The backend-specific `backend-springboot/.env.example` is a reference for running the API directly; Spring Boot does not load that file automatically.

| Variable | Purpose |
| --- | --- |
| `DB_URL` | JDBC URL for MySQL (Compose sets the internal service URL) |
| `DB_USERNAME`, `DB_PASSWORD` | MySQL credentials |
| `JWT_SECRET` | Private signing secret; use at least 32 characters |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini API access for AI features; set a valid key to use resume analysis, suggestions, and AI email drafts. The model defaults to `gemini-3.1-flash-lite`. |
| `SERPAPI_API_KEY` | Optional Google Jobs search |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional Razorpay integration |
| `MAIL_HOST`, `MAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `MAIL_ENABLED` | Optional reminder email delivery; disabled by default in Compose |
| `VITE_API_BASE_URL` | Spring API URL used by the frontend |
| `DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD` | Optional credentials for creating a demo account at backend startup; if used, provide both privately |

The legacy data seeder (`backend/seed.js`) clears and recreates its MongoDB collections. Run it only against a disposable database and set `SEED_USER_PASSWORD` to a private value of at least 12 characters first.

## Tests and checks

Run the Spring Boot tests from `backend-springboot/`:

```powershell
mvn test
```

Build the frontend and run its linter from `frontend/`:

```powershell
npm ci
npm run build
npm run lint
```

## API

Swagger UI is available at `http://localhost:8080/swagger-ui.html` when the backend is running. The OpenAPI document is served at `/v3/api-docs`.

The API uses the `/api` prefix. Except for health and authentication entry points, endpoints require the JWT cookie.

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Authentication | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Resumes | `POST /api/resume`, `GET /api/resume`, `GET /api/resume/{id}`, `PUT /api/resume/{id}`, `DELETE /api/resume/{id}`, `POST /api/resume/download` |
| Resume analysis | `POST /api/ai-analysis/analyze` |
| Resume suggestions | `POST /api/ai-suggestions/improve-content`, `POST /api/ai-suggestions/improve-summary` |
| AI email drafts | `POST /api/ai/generate` |
| Job search | `POST /api/jobs/search` |
| Applications | `POST /api/application`, `GET /api/application`, `GET /api/application/{id}`, `PUT /api/application/{id}`, `DELETE /api/application/{id}` |
| Reminders | `POST /api/reminder`, `GET /api/reminder`, `GET /api/reminder/application/{appId}`, `PUT /api/reminder/{id}`, `DELETE /api/reminder/{id}` |
| Payments | `POST /api/payment/create-order`, `POST /api/payment/verify`, `GET /api/payment/status`, `GET /api/payment/total` |

## License

No license file is currently included. All rights are reserved unless a license is added to this repository.
