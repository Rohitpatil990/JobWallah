# JobWallah

JobWallah is a full-stack career productivity application for managing resumes, exploring job listings, and tracking job applications. The active application uses a React frontend and a Java Spring Boot API backed by MySQL.

The `backend/` directory contains the earlier Node.js/MongoDB implementation. The supplied Docker Compose setup runs `backend-springboot/`; the Node.js backend is retained as a reference and is not started by Compose.

## Features

- Register and sign in with HTTP-only JWT cookies.
- Create, edit, list, and delete resumes; download resumes as PDF.
- Upload a PDF resume for AI-assisted comparison with a job description.
- Request AI-generated resume content suggestions and outreach email drafts.
- Search Google Jobs through SerpAPI.
- Track job applications and schedule reminders.
- Configure Razorpay payment order creation and verification for the Premium plan.
- Enforce a daily job-search limit for free accounts.

Third-party features require their respective API or SMTP credentials. AI, SerpAPI, Razorpay, and mail credentials are not included in this repository.

## Technology

- **Backend:** Java 21, Spring Boot 4.2, Spring MVC, Spring Security, Spring Data JPA, Maven
- **Data:** MySQL 8, Flyway migrations
- **Backend integrations:** JWT (JJWT), Google Gemini, Razorpay, SerpAPI, JavaMail, PDFBox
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
- Java 21, Maven 3.9.16, MySQL 8, Node.js 22+, and npm

## Run with Docker Compose

From the repository root, create a local environment file and set your own values:

```powershell
Copy-Item .env.example .env
```

Edit `.env` before starting. Set a private `DB_PASSWORD` and a unique `JWT_SECRET` of at least 32 bytes. The example values are placeholders for local development, not production credentials. Leave optional integration keys blank unless you have configured those services.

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

The application can connect to TiDB Cloud Starter using `DB_HOST`, `DB_PORT`, and `DB_NAME`. TLS certificate and hostname verification are enabled with Connector/J `sslMode=VERIFY_IDENTITY`. Flyway applies the existing schema migrations at startup.

For local TiDB Cloud use, download the [ISRG Root X1 certificate](https://letsencrypt.org/certs/isrgrootx1.pem), which TiDB Cloud Starter uses as its trusted root, then import it into a PKCS12 truststore. In PowerShell, set the truststore password privately and create the truststore:

```powershell
New-Item -ItemType Directory -Force "$HOME\Documents\tidb" | Out-Null
$env:TIDB_CA_CERT_PATH = "$HOME\Documents\tidb\isrgrootx1.pem"
$env:TIDB_CA_TRUSTSTORE_FILE = "$HOME\Documents\tidb\tidb-ca.p12"
$env:TIDB_CA_TRUSTSTORE_PASSWORD = [guid]::NewGuid().ToString("N")
keytool -importcert -noprompt -trustcacerts -alias isrg-root-x1 `
  -file $env:TIDB_CA_CERT_PATH `
  -keystore $env:TIDB_CA_TRUSTSTORE_FILE `
  -storetype PKCS12 `
  -storepass $env:TIDB_CA_TRUSTSTORE_PASSWORD

$env:DB_USERNAME = Read-Host "TiDB DB_USERNAME"
$secureDbPassword = Read-Host "TiDB DB_PASSWORD" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential("", $secureDbPassword)).Password
$env:TIDB_CA_TRUSTSTORE_URL = "file:/C:/Users/YourName/Documents/tidb/tidb-ca.p12"
$env:TIDB_CA_TRUSTSTORE_TYPE = "PKCS12"
```

Replace `YourName` with your Windows account folder in `TIDB_CA_TRUSTSTORE_URL`; URL-encode spaces as `%20`. Set `TIDB_CA_TRUSTSTORE_PASSWORD` to the password generated for the store and set these variables in the same PowerShell terminal before launching the backend. On Render, do not use this Windows path: the Dockerfile imports ISRG Root X1 into the Java 21 runtime image's truststore. Set `TIDB_CA_TRUSTSTORE_URL=file:/opt/java/openjdk/lib/security/cacerts`, `TIDB_CA_TRUSTSTORE_TYPE=PKCS12`, and `TIDB_CA_TRUSTSTORE_PASSWORD=changeit`; the built-in truststore password is not a private credential. The Docker build checks that this runtime truststore is readable, PKCS12, and contains the imported certificate; this check still needs a successful Docker build to verify the actual image. The sample values in `backend-springboot/.env.example` are documentation only; Spring Boot does not load `.env.example`.

For Docker Compose's local MySQL service, its configured `DB_URL` continues to override the TiDB default. For any other local MySQL database, set `DB_URL` to its full JDBC URL.

### Spring Boot API

From `backend-springboot/`, use Java 21 and Maven 3.9.16:

```powershell
mvn spring-boot:run
```

The backend imports optional `.env` files from its working directory and its parent directory, so the repository-root `.env` is loaded when running from `backend-springboot/`. Process environment variables take precedence. Set `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD`, `TIDB_CA_TRUSTSTORE_URL`, `TIDB_CA_TRUSTSTORE_PASSWORD`, and `JWT_SECRET` in the ignored repository-root `.env` or process environment. `DB_URL` is only needed to override the TiDB default. `JWT_SECRET` must be a private value of at least 32 bytes. Set `CORS_ALLOWED_ORIGINS` to the frontend origin if it differs from `http://localhost:5173`. Never put real keys in either `.env.example` file.

### Frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
$env:VITE_API_BASE_URL = "http://localhost:8080"
npm run dev
```

## Configuration

Copy `.env.example` to `.env` for Compose. `.env` files are ignored by Git; do not commit real credentials. The backend-specific `backend-springboot/.env.example` is a reference template, not an automatically loaded configuration file.

| Variable | Purpose |
| --- | --- |
| `DB_URL` | Optional full JDBC URL override (Compose sets the internal MySQL URL); otherwise the TiDB URL is assembled from the variables below |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | TiDB-compatible MySQL host, port, and database name |
| `DB_USERNAME`, `DB_PASSWORD` | Database credentials; configure privately in the process environment |
| `TIDB_CA_TRUSTSTORE_URL`, `TIDB_CA_TRUSTSTORE_TYPE`, `TIDB_CA_TRUSTSTORE_PASSWORD` | File URL, type, and password for the TiDB CA truststore. Render uses the Java truststore in the Docker image. |
| `JWT_SECRET` | Private signing secret; use at least 32 bytes |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins |
| `COOKIE_SECURE`, `COOKIE_SAME_SITE` | Set `true` and `None` for Render's separate `onrender.com` service domains |
| `DB_POOL_MAX`, `DB_POOL_MIN` | HikariCP pool bounds; default is 5 / 1 for the free-tier service |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini API access for AI features; set a valid key to use resume analysis, suggestions, and AI email drafts. The model defaults to `gemini-3.1-flash-lite`. |
| `SERPAPI_API_KEY` | Secret; required for Google Jobs search. Without it, the API reports that search is not configured and does not consume the user's daily search allowance. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Optional payment integration; leave unset until payments are explicitly approved |
| `MAIL_HOST`, `MAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `MAIL_ENABLED` | Optional reminder email delivery; disabled by default |
| `VITE_API_BASE_URL` | Spring API URL used by the frontend |
| `DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD` | Optional credentials for creating a demo account at backend startup; if used, provide both privately |

## Deploy on Render

This repository is prepared for manual setup; it does not create Render services.

### Spring Boot Docker Web Service

1. Create a **Web Service** from this repository and select **Docker**.
2. Set **Root Directory** to `backend-springboot`; use `Dockerfile` as the Dockerfile path relative to that root. The Docker build context is therefore the backend directory.
3. Use the existing `main` branch. Render supplies `PORT`; the application listens on `${PORT:8080}`. Do not add a manual `PORT` value. Set the health check path to `/api/health`.
4. Add the environment variables below. Enter every secret value privately in Render; do not put credentials in the repository or frontend environment.

| Variable | Value | Secret? |
| --- | --- | --- |
| `DB_HOST` | TiDB Cloud endpoint host from its Connect dialog | No |
| `DB_PORT` | `4000` | No |
| `DB_NAME` | `jobwallah` | No |
| `DB_USERNAME` | TiDB database username | **Yes** |
| `DB_PASSWORD` | TiDB database password | **Yes** |
| `DB_URL` | Leave unset; the default URL enables `sslMode=VERIFY_IDENTITY` | No |
| `TIDB_CA_TRUSTSTORE_URL` | `file:/opt/java/openjdk/lib/security/cacerts` | No |
| `TIDB_CA_TRUSTSTORE_TYPE` | `PKCS12` | No |
| `TIDB_CA_TRUSTSTORE_PASSWORD` | `changeit` (built-in Java truststore password) | No |
| `JWT_SECRET` | Random private value, at least 32 bytes | **Yes** |
| `CORS_ALLOWED_ORIGINS` | Exact HTTPS origin of the Render Static Site, e.g. `https://<site>.onrender.com` | No |
| `COOKIE_SECURE` | `true` | No |
| `COOKIE_SAME_SITE` | `None` for separate Render domains; `Lax` for same-site custom domains | No |
| `DB_POOL_MAX` / `DB_POOL_MIN` | `5` / `1` | No |
| `SERPAPI_API_KEY` | Key from your SerpAPI account; required for Google Jobs results | **Yes** |
| `GEMINI_API_KEY` | Optional; omit to keep AI integrations unavailable | **Yes, if configured** |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` (default) | No |
| `JWT_EXPIRATION_MS` | `604800000` (7 days; default) | No |
| `PORT` | Supplied by Render; do not set manually | No |
| `MAIL_HOST` | `smtp.gmail.com` (default; unused while mail is disabled) | No |
| `MAIL_PORT` | `587` (default; unused while mail is disabled) | No |
| `EMAIL_USER` / `EMAIL_PASS` | Leave unset while mail is disabled | **Yes, if configured** |
| `MAIL_FROM_NAME` | `Trackly` (default) | No |
| `MAIL_ENABLED` | `false` | No |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Leave unset; payment integration stays disabled | **Yes for secret** |

`PORT` is provided by Render; do not hardcode it. Job search will not return live results until a valid `SERPAPI_API_KEY` is entered. Use your existing account/free quota; this project does not create or purchase a provider plan. Leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` unset. Do not set `MAIL_ENABLED=true` or configure mail credentials for this deployment. Leave `GEMINI_API_KEY` unset unless you separately choose to enable AI features.

Render's default frontend and backend hosts are separate browser sites. Use `COOKIE_SAME_SITE=None` with `COOKIE_SECURE=true`; unsafe API requests are also checked against the exact configured `CORS_ALLOWED_ORIGINS`. Some browsers block cross-site cookies regardless of this setting. If you already control a domain, using frontend and backend subdomains under the same registrable domain and `COOKIE_SAME_SITE=Lax` is more compatible; no domain purchase is required for this preparation.

### React Static Site

1. Create a **Static Site** from the same repository and select the `main` branch.
2. Set **Root Directory** to `frontend`.
3. Set build command to `npm ci && npm run build`, publish directory to `dist`.
4. Set the frontend environment variable:

   | Variable | Value | Secret? |
   | --- | --- | --- |
   | `VITE_API_BASE_URL` | Backend public HTTPS origin, e.g. `https://<backend>.onrender.com` (no `/api` suffix) | No |

5. In the Static Site's **Redirects/Rewrites** settings, add a rule with **Source** `/*`, **Destination** `/index.html`, and **Action** **Rewrite** so direct visits and refreshes on React Router paths serve the app.

`VITE_API_BASE_URL` is the only frontend variable required. Vite variables are public and embedded in built assets; never put passwords, tokens, private keys, or other secrets in `VITE_*` variables. Do not set `VITE_RAZORPAY_KEY_ID` unless real payments are approved.

### TiDB network access

TiDB Cloud Starter is accessed over its public endpoint and enforces authorized-network rules. Do not rely on a local computer IP allowlist. In the Render backend service's **Connect → Outbound** panel, retrieve the outbound CIDR ranges for its selected region and authorize those ranges in TiDB's **Settings → Networking** firewall rules. Recheck the ranges when changing Render region or if connectivity stops; Render notes that dedicated static outbound IPs are an add-on, so they are not required here. Do not use `0.0.0.0/0` as a workaround. Keep TLS certificate and hostname verification enabled.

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

The Playwright E2E suite requires a local Spring API and the local Docker Compose MySQL database. Its cleanup connects directly to that local MySQL service; never run it against a production or remote TiDB database.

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
