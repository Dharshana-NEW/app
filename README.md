# AI Spotlight

A production-grade, full-stack web application showcasing the importance and applications of Artificial Intelligence, with separate **User** and **Admin** dashboards.

- **Frontend:** React.js (SPA) + Bootstrap 5 + custom CSS + AOS scroll animations + Recharts
- **Backend:** Spring Boot (Java 17) REST API + Spring Security
- **Database:** MySQL / MariaDB (JPA + HikariCP connection pooling)
- **Auth:** Stateless JWT with role-based access control (`USER`, `ADMIN`)

---

## Features

### Public landing page (pre-login)
- Animated, responsive hero with AI-themed visuals
- Sections: *What is AI*, *AI across industries* (healthcare, education, business, daily life), *AI trends*, and a sign-up CTA
- Scroll-triggered fade/parallax animations (AOS)

### Authentication & sessions
- Sign up / log in with validation
- On login/register: session opened with `login_time`, IP and device (User-Agent) captured
- On logout: `logout_time` recorded and session duration computed
- Role-based routing enforced on **frontend** (protected routes) and **backend** (endpoint authorization)

### User dashboard
- Personalized welcome + profile card with live session stats
- AI resource library (articles, tools, learning) with search, type filters, tag filters and bookmarks

### Admin dashboard (ADMIN only)
- KPI cards: total users, active users (24h), total logins, average session
- Charts: Daily Active Users (line), Average Session Duration (area) — Recharts
- User analytics table: username/email, role, last login, last logout, session duration, login frequency, online status
- Search, column sort, pagination, and CSV export

### Scalability / production-readiness
| Requirement | Status |
|---|---|
| Stateless JWT (horizontal scale) | ✅ Implemented |
| HikariCP connection pooling | ✅ Implemented (`application.properties`) |
| Caching | ✅ Spring Cache (in-memory) on static resources; **swap to Redis for prod** |
| Rate limiting | ✅ Per-IP sliding window filter (`RateLimitFilter`) |
| Pagination | ✅ Admin analytics table (`Pageable`) |
| Monitoring | ✅ Spring Boot Actuator (`/api/actuator/*`) |
| Load balancing | 📄 Documented (Nginx + multiple instances) below |

---

## Project structure
```
/app
├── spring-backend/                # Spring Boot REST API
│   ├── pom.xml
│   ├── schema.sql                 # MySQL schema / migration script
│   └── src/main/
│       ├── resources/application.properties
│       └── java/com/aispotlight/
│           ├── AiSpotlightApplication.java
│           ├── config/            # SecurityConfig, RateLimitFilter, DataSeeder, GlobalExceptionHandler
│           ├── security/          # JwtService, JwtAuthenticationFilter, AuthPrincipal
│           ├── model/             # User, LoginLog, Role
│           ├── repository/        # UserRepository, LoginLogRepository
│           ├── dto/               # Request/response DTOs
│           ├── service/           # AuthService, AnalyticsService, ResourceService
│           └── controller/        # Auth, User, Admin, Public controllers
├── frontend/                      # React SPA
│   └── src/
│       ├── App.js, index.js, index.css
│       ├── api/client.js          # axios instance + JWT interceptor
│       ├── context/AuthContext.jsx
│       ├── components/            # DashNavbar, ProtectedRoute
│       ├── pages/                 # Landing, Login, Signup, UserDashboard, AdminDashboard
│       └── utils/format.js
├── API_DOCUMENTATION.md
└── scripts/bootstrap.sh           # re-provision services after a pod restart
```

---

## Prerequisites
- Java 17+, Maven 3.8+
- MySQL 8+ or MariaDB 10.6+
- Node 18+ and Yarn

---

## Local setup & run

### 1. Database
```bash
mysql -u root -p < spring-backend/schema.sql
```
(Or let Hibernate auto-create tables — it uses `ddl-auto=update`.)

### 2. Backend (Spring Boot)
```bash
cd spring-backend
# configure via env vars (defaults shown)
export SPRING_DATASOURCE_URL="jdbc:mysql://127.0.0.1:3306/ai_spotlight?useSSL=false&allowPublicKeyRetrieval=true"
export SPRING_DATASOURCE_USERNAME="aispotlight"
export SPRING_DATASOURCE_PASSWORD="aispotlight123"
export JWT_SECRET="<64-char-hex>"
export ADMIN_EMAIL="admin@example.com"
export ADMIN_PASSWORD="change-me"
export ADMIN_NAME="Admin"

mvn spring-boot:run           # dev
# or
mvn -DskipTests package && java -jar target/ai-spotlight-1.0.0.jar
```
Backend serves on **port 8001**; all routes are under `/api`.

### 3. Frontend (React)
```bash
cd frontend
yarn install
# .env
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
yarn start                     # http://localhost:3000
```

Default admin is seeded automatically on first boot from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

---

## Running inside this Emergent preview pod
Services are managed by supervisor:
```bash
supervisorctl status mariadb springboot frontend
tail -f /var/log/supervisor/springboot.out.log
```
After a **pod restart**, re-provision the Java/MySQL stack (they live outside the default supervisor image):
```bash
bash /app/scripts/bootstrap.sh
```

---

## Security best practices implemented
- **Password hashing:** BCrypt (`BCryptPasswordEncoder`)
- **SQL injection prevention:** Spring Data JPA (parameterized queries only)
- **CORS:** configurable allowed origins (`app.cors.allowed-origins`)
- **Input validation:** Jakarta Bean Validation on all request DTOs
- **Stateless sessions:** JWT, no server-side session store
- **Global error handling:** consistent JSON error envelope, no stack-trace leakage
- **Endpoint authorization:** `/api/admin/**` restricted to `ADMIN`

---

## Production deployment (recommended)
```
                ┌────────────┐
   Internet ──▶ │   Nginx    │  (TLS termination + load balancer)
                └─────┬──────┘
        ┌─────────────┼──────────────┐
        ▼             ▼              ▼
   Spring Boot   Spring Boot    Spring Boot   (stateless — scale horizontally)
        └─────────────┼──────────────┘
                      ▼
              ┌───────────────┐        ┌────────────┐
              │   MySQL (RW)  │        │   Redis    │  (shared cache + rate limit)
              └───────────────┘        └────────────┘
```
- Run N stateless Spring Boot instances behind Nginx `upstream` (round-robin / least-conn).
- Externalize cache and rate-limit buckets to **Redis** so limits are consistent across instances.
- Use a managed MySQL with read replicas; keep HikariCP pool sized per instance.
- Scrape `/api/actuator/prometheus` with Prometheus + Grafana for monitoring.

Example Nginx upstream:
```nginx
upstream ai_spotlight {
    least_conn;
    server app1:8001;
    server app2:8001;
    server app3:8001;
}
server {
    listen 443 ssl;
    location /api/ { proxy_pass http://ai_spotlight; }
    location /    { root /usr/share/nginx/html; try_files $uri /index.html; }
}
```

---

## API documentation
See [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md).
