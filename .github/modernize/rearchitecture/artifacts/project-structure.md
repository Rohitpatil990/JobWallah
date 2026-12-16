# Project Structure

- Project type: fullstack monorepo-style application.
- Frontend: React 19 + Vite, Zustand stores, React Router, Axios.
- Original backend: Node.js 20+ Express 5, Mongoose/MongoDB, JWT cookies, Multer, PDFKit, Gemini SDK, Razorpay SDK.
- Target backend: Java 21 Spring Boot 3.4.3, Spring Security, Spring Data JPA, Flyway, MySQL.
- Functional domains: auth, user, resume, applications, reminders, payments, job search, AI analysis/suggestions/email, health.
- Main layers: React pages/components/stores; Express routes/controllers/models/utils; Spring controllers/services/repositories/entities/DTOs.
