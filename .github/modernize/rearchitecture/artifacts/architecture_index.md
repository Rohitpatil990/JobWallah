# Architecture Index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global artifacts
- `unit_graph.yaml`: unit boundaries, signatures, dependencies, dynamic entrypoints, and shared refs.
- `migration_boundary.yaml`: implementation scope. Use must_rewrite; source anchors are not targets.
- `wire_contracts.yaml`: filter by `unit` for external API contracts.
- `shared_modules.yaml`: filter by `used_by_units`.
- `cross_unit_state.yaml`: filter where writer.unit or reader.unit matches your unit.
- `seams.yaml`: filter by cut_between and honor declared frozen sides.
- `project-structure.md`, `tech-stack.md`, `data-model.md`: implementation context only.

### Unit: auth
- trigger: POST/GET auth routes
- read: `units/auth/behavior.yaml`, `units/auth/bindings.yaml`, `units/auth/unit_decomposition.yaml`
- relevant globals: wire_contracts unit auth; shared_modules used_by_units auth; cross_unit_state jwt-cookie-auth.
- done evidence: auth tests pass and JWT cookie/login/logout/me contracts preserved.

### Unit: resume
- trigger: resume CRUD and PDF download
- read: `units/resume/behavior.yaml`, `units/resume/bindings.yaml`, `units/resume/unit_decomposition.yaml`
- relevant globals: wire_contracts unit resume; shared_modules used_by_units resume.
- done evidence: owner isolation, CRUD, PDF download, and resume child entities verified.

### Unit: applications
- trigger: application CRUD
- read: `units/applications/behavior.yaml`, `units/applications/bindings.yaml`, `units/applications/unit_decomposition.yaml`
- relevant globals: shared_modules used_by_units applications; cross_unit_state current-user-principal.
- done evidence: owner isolation and status CRUD tests pass.

### Unit: reminders
- trigger: reminder CRUD and scheduled email
- read: `units/reminders/behavior.yaml`, `units/reminders/bindings.yaml`, `units/reminders/unit_decomposition.yaml`
- relevant globals: shared_modules used_by_units reminders.
- done evidence: due reminder sends once and API ownership tests pass.

### Unit: payments
- trigger: Razorpay order/status/verify routes
- read: `units/payments/behavior.yaml`, `units/payments/bindings.yaml`, `units/payments/unit_decomposition.yaml`
- relevant globals: wire_contracts unit payments; shared_modules used_by_units payments.
- done evidence: invalid signatures fail and duplicate callbacks do not duplicate payment/premium state.

### Unit: job-search
- trigger: POST /api/jobs/search
- read: `units/job-search/behavior.yaml`, `units/job-search/bindings.yaml`, `units/job-search/unit_decomposition.yaml`
- relevant globals: shared_modules used_by_units job-search.
- done evidence: 3-search limit, premium bypass, provider timeout, and combined result behavior pass.

### Unit: ai-suggestions
- trigger: AI content/summary endpoints
- read: `units/ai-suggestions/behavior.yaml`, `units/ai-suggestions/bindings.yaml`, `units/ai-suggestions/unit_decomposition.yaml`
- done evidence: validation and Gemini timeout/failure behavior pass.

### Unit: ai-analysis
- trigger: multipart resume analysis
- read: `units/ai-analysis/behavior.yaml`, `units/ai-analysis/bindings.yaml`, `units/ai-analysis/unit_decomposition.yaml`
- done evidence: 5MB PDF limit, text extraction, Gemini response, and cache behavior pass.

### Unit: ai-email
- trigger: POST /api/ai/generate
- read: `units/ai-email/behavior.yaml`, `units/ai-email/bindings.yaml`, `units/ai-email/unit_decomposition.yaml`
- relevant globals: shared_modules used_by_units ai-email.
- done evidence: application-derived context and manual context workflows pass.

### Unit: health
- trigger: GET /api/health
- read: `units/health/behavior.yaml`, `units/health/bindings.yaml`, `units/health/unit_decomposition.yaml`
- done evidence: unauthenticated readiness response matches frontend wake-up contract.
