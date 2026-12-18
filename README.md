# JobWallah

**A full-stack career toolkit for building resumes, finding opportunities, and managing applications.**

JobWallah combines a React single-page application with a Java/Spring Boot API. It supports resume management and PDF generation, job discovery through Google Jobs/SerpAPI, application tracking, reminders, and optional AI-assisted writing and payment integrations.

> **Deployment note:** The active application is `frontend/` plus `backend-springboot/`. The `backend/` directory is a legacy Node.js/MongoDB reference implementation; it is not part of the current Docker Compose or Render deployment path.

## Contents

- [Product capabilities](#product-capabilities)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository layout](#repository-layout)
- [Run locally](#run-locally)
- [Configuration](#configuration)
- [API overview](#api-overview)
- [Tests and quality checks](#tests-and-quality-checks)
- [Deploy to Render](#deploy-to-render)
- [Security and operational notes](#security-and-operational-notes)
- [Known limitations](#known-limitations)
- [Technical audit](#technical-audit)
- [License](#license)

## Product capabilities

| Capability | Details |
|---|---|
| Accounts | Sign up, sign in, and sign out using an HttpOnly JWT cookie. |
| Resume management | Create, update, list, and delete resumes; generate a downloadable PDF. |
| AI-assisted resume tools | Analyze a PDF resume against a job description and request content suggestions through Gemini. Requires a server-side Gemini key. |
| Job discovery | Search Google Jobs through SerpAPI. Search availability depends on server configuration and provider quota. |
| Application tracking | Track an opportunity, prefill application details from job search, and manage application status. |
| Reminders | Create and manage reminders. SMTP delivery is optional and disabled by default. |
| Premium payments | Razorpay order and signature-verification flow is available when configured. Keep payment credentials unset until payment handling has been reviewed and explicitly enabled. |

Third-party integrations are optional. Missing provider configuration should not be replaced with scraping or hard-coded credentials.

## Architecture

```mermaid
flowchart LR
    Browser["Browser"]
    UI["React + Vite SPA"]
    API["Spring Boot REST API"]
    DB[("MySQL-compatible database<br/>Local: MySQL 8<br/>Deployment: TiDB")]
    Jobs["SerpAPI<br/>Google Jobs"]
    Gemini["Google Gemini<br/>Optional"]
    Pay["Razorpay<br/>Optional"]
    Mail["SMTP reminders<br/>Optional"]

    Browser --> UI
    UI -->|"HTTPS / JSON<br/>credentialed requests"| API
    API -->|"JPA / JDBC<br/>Flyway migrations"| DB
    API -.-> Jobs
    API -.-> Gemini
    API -.-> Pay
    API -.-> Mail
```

The backend follows a controller → service → repository pattern. Spring Data JPA manages persistence; Flyway applies schema migrations, and Hibernate validates entity mappings at startup. The frontend uses React Router for navigation, Zustand for feature state, and Axios for API communication.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, JavaScript/JSX, Vite 7, Tailwind CSS 4 |
| Frontend state and routing | Zustand, React Router |
| HTTP | Axios with credentialed requests |
| Backend | Java 21, Spring Boot 4.2.1, Spring MVC, Spring Security, Spring Data JPA |
| Database | MySQL 8 for local Compose; MySQL-compatible TiDB Cloud target |
| Schema management | Flyway |
| Authentication | JWT (JJWT), BCrypt password hashing, HttpOnly cookie |
| Documents | Apache PDFBox |
| API documentation | Springdoc OpenAPI / Swagger UI |
| Local orchestration | Docker Compose |

## Repository layout

```text
backend-springboot/   Active Spring Boot API, migrations, tests, and Dockerfile
frontend/             React/Vite application and frontend tests
backend/              Legacy Node.js/MongoDB reference implementation
docs/                 Supporting project documentation
docker-compose.yml    Local MySQL, Spring Boot API, and Vite development server
```

## Run locally

### Option A: Docker Compose

**Requirements:** Docker Desktop (or Docker Engine) with the Compose plugin.

1. Copy the root environment template:

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS/Linux, use `cp .env.example .env`.

2. Edit `.env` locally. Set a private database password and a unique JWT signing secret of at least 32 bytes. Treat any example values as placeholders; do not use them in a public deployment. Leave optional integration keys blank unless you intend to use those providers.

3. Build and start the application from the repository root:

   ```sh
   docker compose up --build
   ```

4. Open the local services:

   | Service | URL |
   |---|---|
   | Frontend | `http://localhost:5173` |
   | Backend liveness | `http://localhost:8080/api/health` |
   | Spring Actuator health | `http://localhost:8080/actuator/health` |
   | Swagger UI | `http://localhost:8080/swagger-ui.html` |
   | MySQL from host tools | `localhost:3307` |

Stop the services with `docker compose down`. The named MySQL volume is retained. **Only** use `docker compose down -v` when you intentionally want to delete that local database volume.

The Compose file starts the active Spring Boot backend, not the legacy Node.js service. Its local MySQL JDBC URL disables TLS for the isolated Docker network; do not copy that URL into a TiDB or production configuration.

### Option B: Run frontend and backend separately

**Requirements:** Java 21, Maven 3.9.16, Node.js 22 or later, npm, and a MySQL-compatible database.

For local development with the Compose MySQL container:

1. Start only the database:

   ```sh
   docker compose up -d mysql
   ```

2. From `backend-springboot/`, configure the local database URL and run the API. Spring loads optional `.env` files from the module working directory and its parent directory; a root `.env` can therefore supply local credentials. Process environment values take precedence.

   PowerShell:

   ```powershell
   Set-Location backend-springboot
   $env:DB_URL = "jdbc:mysql://localhost:3307/jobwallah?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   $env:DB_USERNAME = "root"
   mvn spring-boot:run
   ```

   The root `.env` must contain the same `DB_PASSWORD` used to initialize the Compose database and a private `JWT_SECRET`. Do not put credentials in the command history or commit them.

3. In a separate terminal, install frontend dependencies and start Vite:

   ```powershell
   Set-Location frontend
   npm ci
   $env:VITE_API_BASE_URL = "http://localhost:8080"
   npm run dev
   ```

For a remote TiDB connection, configure the database variables and TLS truststore described under [Database and TLS configuration](#database-and-tls-configuration). Never disable certificate or hostname verification to work around a connection problem.

## Configuration

Configuration is supplied through environment variables. `.env.example` files are templates, not a secure secret store. The backend-specific `backend-springboot/.env.example` is documentation only; Spring does not automatically load that filename. The backend optionally imports `.env` from its working directory and parent, while Docker Compose injects values from the root `.env`.

### Core backend settings

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | Runtime-provided on Render | HTTP port. Defaults to `8080` for local runs. |
| `DB_URL` | No | Full JDBC URL override. Compose sets a local-MySQL URL; leave unset for the configured TiDB URL. |
| `DB_HOST` | Yes for TiDB | TiDB endpoint hostname. |
| `DB_PORT` | No | TiDB port; defaults to `4000`. |
| `DB_NAME` | No | Database name; defaults to `jobwallah`. |
| `DB_USERNAME` | Yes | Database username. |
| `DB_PASSWORD` | Yes | Database password. Keep private. |
| `TIDB_CA_TRUSTSTORE_URL` | For TiDB TLS | URL of the Java truststore containing the trusted TiDB CA. |
| `TIDB_CA_TRUSTSTORE_TYPE` | For TiDB TLS | Truststore type; the deployment image uses `PKCS12`. |
| `TIDB_CA_TRUSTSTORE_PASSWORD` | For a custom truststore | Truststore password. Keep private if you use a custom store. |
| `JWT_SECRET` | Yes | Private JWT signing key; at least 32 bytes. |
| `JWT_EXPIRATION_MS` | No | JWT lifetime in milliseconds; defaults to seven days. |
| `CORS_ALLOWED_ORIGINS` | Production | Comma-separated exact frontend origins. Do not use a wildcard with credentialed requests. |
| `COOKIE_SECURE` | Production | Set to `true` over HTTPS. |
| `COOKIE_SAME_SITE` | Production | Use `None` for separate Render hostnames with `COOKIE_SECURE=true`; use `Lax` for compatible same-site deployments. |
| `DB_POOL_MAX`, `DB_POOL_MIN` | No | HikariCP pool bounds; defaults are `5` and `1`. |

### Optional integrations

| Variable | Purpose | Notes |
|---|---|---|
| `SERPAPI_API_KEY` | Google Jobs search | Secret; required for live provider results. A missing key is reported by the backend. |
| `GEMINI_API_KEY` | Resume analysis and AI suggestions | Secret; omit to keep Gemini features unavailable. |
| `GEMINI_MODEL` | Gemini model selection | Defaults to `gemini-3.1-flash-lite`. |
| `RAZORPAY_KEY_ID` | Razorpay checkout public identifier | Optional; only configure when payments are approved. |
| `RAZORPAY_KEY_SECRET` | Razorpay server-side signing secret | Secret; never expose through a `VITE_*` variable. |
| `VITE_RAZORPAY_KEY_ID` | Frontend Razorpay checkout identifier | Public browser configuration only; not a private key. |
| `MAIL_ENABLED` | Reminder email delivery switch | Defaults to `false`. Keep disabled unless email delivery is deliberately configured. |
| `MAIL_HOST`, `MAIL_PORT` | SMTP server settings | Optional; the default host/port are not a configured account. |
| `EMAIL_USER`, `EMAIL_PASS` | SMTP account credentials | Secrets; leave unset while email is disabled. |
| `DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD`, `DEMO_ACCOUNT_NAME` | Optional demo account seeding | Email and password must both be provided. Do not configure in production unless intentionally required. |
| `VITE_API_BASE_URL` | Frontend API origin | Required for a deployed frontend; use the backend HTTPS origin without an `/api` suffix. Public build-time configuration. |

`VITE_*` variables are embedded into the frontend build and are visible to users. Only public values belong there. Do not put passwords, API keys, JWT secrets, database URLs with credentials, or certificates in frontend environment variables.

### Database and TLS configuration

The default TiDB connection is assembled from `DB_HOST`, `DB_PORT`, and `DB_NAME` and uses MySQL Connector/J with `sslMode=VERIFY_IDENTITY`. Keep certificate and hostname verification enabled.

For a local TiDB connection, create a PKCS12 truststore containing the trusted CA certificate and set its file URL, type, and password in the backend process environment. Do not commit the certificate or truststore. On Windows, use a `file:/C:/...` URL and URL-encode spaces in the path.

The Render Docker image is configured to use the Java runtime truststore at:

```text
file:/opt/java/openjdk/lib/security/cacerts
```

with type `PKCS12` and the image truststore password `changeit`. The Dockerfile includes readability, type, and ISRG Root X1 fingerprint checks. Run a Docker build in your environment to verify the image before deployment; do not disable TLS checks if that build or connection fails.

## API overview

The API base path is `/api`. Swagger UI is available at `/swagger-ui.html`; the OpenAPI document is at `/v3/api-docs`.

| Area | Routes |
|---|---|
| Health | `GET /api/health` |
| Authentication | `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Resumes | `GET/POST /api/resume`, `GET/PUT/DELETE /api/resume/{id}`, `POST /api/resume/download` |
| Resume analysis | `POST /api/ai-analysis/analyze` |
| AI suggestions | `POST /api/ai-suggestions/improve-content`, `POST /api/ai-suggestions/improve-summary` |
| AI email draft | `POST /api/ai/generate` |
| Job search | `POST /api/jobs/search` |
| Applications | `GET/POST /api/application`, `GET/PUT/DELETE /api/application/{id}` |
| Reminders | `GET/POST /api/reminder`, `GET /api/reminder/application/{appId}`, `PUT/DELETE /api/reminder/{id}` |
| Payments | `POST /api/payment/create-order`, `POST /api/payment/verify`, `GET /api/payment/status`, `GET /api/payment/total` |

Most application routes require authentication. The API uses an HttpOnly JWT cookie and credentialed CORS; clients must use the configured frontend origin. The health endpoint is a liveness response and does not verify database readiness.

## Tests and quality checks

Run backend tests and package from `backend-springboot/`:

```sh
mvn test
mvn package -DskipTests
```

Run frontend checks from `frontend/`:

```sh
npm ci
npm run test:unit
npm run lint
npm run build
```

The Playwright E2E suite is started with `npm run test:e2e`. It requires the local backend and Docker Compose MySQL and uses test-account data. Run it only against an isolated disposable development database, never against a production or remote TiDB database.

## Deploy to Render

The repository contains deployment configuration and instructions; it does not create Render services or deploy automatically. No paid resources are required by these steps.

### Backend — Docker Web Service

1. Create a Web Service from this repository and select **Docker**.
2. Select branch `main`.
3. Set **Root Directory** to `backend-springboot`.
4. Set **Dockerfile Path** to `./Dockerfile` (relative to the selected root).
5. Set health check path to `/api/health`. Render provides `PORT`; the Spring application listens on `${PORT:8080}`. Do not hard-code a separate port.
6. Add the required TiDB, JWT, CORS, and cookie variables below. Enter secret values directly in Render’s private environment settings.

| Variable | Value / guidance | Secret |
|---|---|---:|
| `DB_HOST` | TiDB Cloud connection host | No |
| `DB_PORT` | `4000` | No |
| `DB_NAME` | `jobwallah` | No |
| `DB_USERNAME` | TiDB database username | **Yes** |
| `DB_PASSWORD` | TiDB database password | **Yes** |
| `DB_URL` | Leave unset to use the secure configured TiDB URL | No |
| `TIDB_CA_TRUSTSTORE_URL` | `file:/opt/java/openjdk/lib/security/cacerts` | No |
| `TIDB_CA_TRUSTSTORE_TYPE` | `PKCS12` | No |
| `TIDB_CA_TRUSTSTORE_PASSWORD` | `changeit` for the image truststore | No |
| `JWT_SECRET` | Random private key of at least 32 bytes | **Yes** |
| `CORS_ALLOWED_ORIGINS` | Exact HTTPS origin of the deployed frontend | No |
| `COOKIE_SECURE` | `true` | No |
| `COOKIE_SAME_SITE` | `None` for separate `onrender.com` hosts; `Lax` for same-site custom domains | No |
| `DB_POOL_MAX` / `DB_POOL_MIN` | `5` / `1` | No |
| `PORT` | Supplied by Render | No |

Optional: set `SERPAPI_API_KEY` for job search and `GEMINI_API_KEY` for AI features. Keep `MAIL_ENABLED=false` and leave SMTP variables unset unless email delivery is deliberately approved. Leave Razorpay variables unset unless real payment processing is deliberately approved. Do not configure demo-account credentials for a public service.

### Frontend — Static Site

1. Create a Static Site from the same repository and branch.
2. Set **Root Directory** to `frontend`.
3. Set **Build Command** to `npm ci && npm run build`.
4. Set **Publish Directory** to `dist`.
5. Set `VITE_API_BASE_URL` to the backend’s public HTTPS origin, without an `/api` suffix. This value is public.
6. Add a rewrite rule: source `/*`, destination `/index.html`, action **Rewrite**. This supports direct navigation and refreshes on React Router routes.

### TiDB network access

Render’s outbound network addresses depend on the service region. Obtain the backend service’s outbound CIDR ranges in Render and allow those specific ranges in TiDB Cloud Networking. Do not assume a local workstation allowlist applies, and do not use `0.0.0.0/0` as a workaround. Recheck the ranges if the service region changes. Preserve TLS certificate and hostname verification.

## Security and operational notes

- Keep `.env`, private keys, certificates, truststores, and all provider credentials out of Git.
- Generate a unique `JWT_SECRET` for each environment and store it only in the backend’s private environment configuration.
- Keep CORS origins exact and aligned with the frontend origin. Production cookies require HTTPS; browser third-party-cookie policies may affect separate frontend/backend hostnames.
- Job search uses the configured SerpAPI integration; there is no scraping fallback in the active Spring backend. The free account search limit is enforced by the API.
- AI and payment integrations are optional. No real email, AI request, or payment is required to run the core application.
- The legacy `backend/` implementation is not the active deployment target. Review and update it separately before running or deploying it.

## Known limitations

- Job search consumes one provider response per search; application-level pagination is not implemented.
- Some optional provider features cannot return live data until valid server-side credentials are configured.
- The `/api/health` endpoint indicates liveness; it is not a TiDB readiness check.
- Reminder delivery and payment lifecycle features require additional operational review before enabling them in a multi-instance or production environment.

## Technical audit

The source-based audit, test results, local measurements, and unverified deployment assumptions are documented in [JOBWALLAH_TECHNICAL_AUDIT_AND_MEASUREMENTS.md](./JOBWALLAH_TECHNICAL_AUDIT_AND_MEASUREMENTS.md). Local measurements are not production performance claims.

## License

No license file is currently included. All rights are reserved unless a license is added to this repository.
