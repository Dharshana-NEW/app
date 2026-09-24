# AI Spotlight — PRD

## Problem Statement
Production-grade full-stack web app showcasing the importance/applications of AI, with separate User and Admin dashboards. Stack (user-chosen): React + Bootstrap 5 frontend, Spring Boot (Java) REST backend, MySQL/MariaDB, JWT auth with RBAC (USER, ADMIN).

## Architecture
- **Frontend** (`/app/frontend`): React SPA (CRA+craco), Bootstrap 5, AOS scroll animations, Recharts, axios with JWT interceptor. Routes: `/`, `/login`, `/signup`, `/dashboard` (USER/ADMIN), `/admin` (ADMIN). Served on port 3000.
- **Backend** (`/app/spring-backend`): Spring Boot 3.2, Spring Security, JPA, HikariCP, Actuator, in-memory Spring Cache, custom per-IP rate limiter. JWT Bearer auth (jjwt). Served on port 8001 under `/api`.
- **DB**: MariaDB (MySQL-compatible), datadir `/app/data/mysql` (persistent). Tables: `users`, `login_logs`.
- **Process mgmt**: supervisor programs `mariadb`, `springboot`, `frontend`. Uvicorn `backend` intentionally stopped. Re-provision after pod restart via `/app/scripts/bootstrap.sh`.

## User Personas
- **Visitor**: browses the animated landing page to learn about AI.
- **User**: registers, views personalized dashboard + AI resource library.
- **Admin**: monitors user analytics, sessions, and engagement charts.

## Core Requirements (static)
1. Animated public landing (what AI is, industries, trends, CTA) — responsive.
2. JWT auth + RBAC enforced on frontend (ProtectedRoute) and backend (`/api/admin/**` = ADMIN).
3. Session tracking: login_time, logout_time, duration, device/IP.
4. User dashboard: profile + session stats + AI resources (search/filter/bookmark).
5. Admin dashboard: KPIs, DAU + session-duration charts, analytics table (search/sort/pagination/CSV).
6. Scalability: stateless JWT, HikariCP pooling, caching, rate limiting, pagination, Actuator; load balancer documented.
7. Deliverables: folder structure, API docs, MySQL schema, README, security best practices.

## Implemented (2026-06)
- ✅ Full Spring Boot backend (auth, user, admin analytics, public, actuator) — MySQL/MariaDB via JPA
- ✅ JWT auth + BCrypt + RBAC; admin seeded from env (DHARSHANA)
- ✅ Session logging + duration; time-aware online status (stale >30min = offline)
- ✅ Rate limiting (120/min/IP), HikariCP, Spring Cache (resources), pagination, Actuator
- ✅ React frontend: animated landing, signup/login (validation), user + admin dashboards
- ✅ Recharts DAU + session charts; analytics table with search/sort/pagination/CSV
- ✅ 7 demo users + 14 days of seeded login history
- ✅ Docs: README, API_DOCUMENTATION.md, schema.sql, auth_testing.md
- ✅ E2E tested: 100% backend (14 tests), 100% frontend (10 flows)

## Backlog / Next
- P1: Redis-backed cache + rate-limit buckets for multi-instance consistency
- P1: Password reset (forgot-password) flow + email integration
- P2: Admin: date-range filter, role filter, per-user drill-down session history view
- P2: User: interactive AI playground widget; resource pagination
- P2: Dockerfile + docker-compose (Nginx LB + N Spring Boot instances + MySQL + Redis)
