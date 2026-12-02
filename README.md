# AI Spotlight

A full-stack web application that showcases the importance and real-world applications of Artificial Intelligence, with separate **User** and **Admin** dashboards, JWT-based role-based access control, and session analytics.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-REST%20API-brightgreen)
![React](https://img.shields.io/badge/React-SPA-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8%2B-blue)
![License](https://img.shields.io/badge/status-active-success)

![Landing page](docs/screenshots/01-landing-hero.png)

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture and Production Readiness](#architecture-and-production-readiness)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Security](#security)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React.js (SPA), Bootstrap 5, custom CSS, AOS scroll animations, Recharts, Axios |
| Backend | Spring Boot (Java 17), Spring Security, Spring Data JPA |
| Database | MySQL / MariaDB, HikariCP connection pooling |
| Authentication | Stateless JWT with role-based access control (`USER`, `ADMIN`) |
| Monitoring | Spring Boot Actuator |
| Build Tools | Maven, Yarn |

---

## Features

### Public landing page
- Animated, responsive hero section with AI-themed visuals
- Sections covering: What is AI, AI across industries (healthcare, education, business, daily life), AI trends, and a sign-up call to action
- Scroll-triggered fade and parallax animations (AOS)

### Authentication and sessions
- Sign up and log in with form validation
- On login or registration, a session is opened with `login_time`, IP address and device (User-Agent) captured
- On logout, `logout_time` is recorded and the session duration is computed
- Role-based routing enforced on the frontend (protected routes) and on the backend (endpoint authorization)

### User dashboard
- Personalized welcome and profile card with live session statistics
- AI resource library (articles, tools, learning) with search, type filters, tag filters and bookmarks

### Admin dashboard (ADMIN only)
- KPI cards: total users, active users (last 24 hours), total logins, average session duration
- Charts built with Recharts: Daily Active Users (line) and Average Session Duration (area)
- User analytics table showing username and email, role, last login, last logout, session duration, login frequency and online status
- Search, column sorting, pagination and CSV export

---

## Screenshots

### Landing page

| Hero section | AI across industries |
|:---:|:---:|
| ![Hero](docs/screenshots/01-landing-hero.png) | ![Industries](docs/screenshots/02-landing-industries.png) |

### Authentication

| Login | Sign up |
|:---:|:---:|
| ![Login](docs/screenshots/03-login.png) | ![Sign up](docs/screenshots/04-signup.png) |

### User dashboard

| Dashboard and profile card | AI resource library |
|:---:|:---:|
| ![User dashboard](docs/screenshots/05-user-dashboard.png) | ![Resource library](docs/screenshots/06-resource-library.png) |

### Admin dashboard

| KPI cards and charts | User analytics table |
|:---:|:---:|
| ![Admin overview](docs/screenshots/07-admin-overview.png) | ![Analytics table](docs/screenshots/08-admin-analytics-table.png) |

### Responsive design

![Mobile view](docs/screenshots/09-mobile-view.png)

---

## Architecture and Production Readiness

| Requirement | Status |
|-------------|--------|
| Stateless JWT (horizontal scaling) | Implemented |
| HikariCP connection pooling | Implemented (`application.properties`) |
| Caching | Spring Cache (in-memory) on static resources; swap to Redis for production |
| Rate limiting | Per-IP sliding window filter (`RateLimitFilter`) |
| Pagination | Implemented on the admin analytics table (`Pageable`) |
| Monitoring | Spring Boot Actuator (`/api/actuator/*`) |
| Load balancing | Documented (Nginx with multiple instances), see [Deployment](#deployment) |

---

## Project Structure

```
ai-spotlight/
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
│           ├── dto/               # Request and response DTOs
│           ├── service/           # AuthService, AnalyticsService, ResourceService
│           └── controller/        # Auth, User, Admin, Public controllers
├── frontend/                      # React SPA
│   └── src/
│       ├── App.js, index.js, index.css
│       ├── api/client.js          # Axios instance + JWT interceptor
│       ├── context/AuthContext.jsx
│       ├── components/            # DashNavbar, ProtectedRoute
│       ├── pages/                 # Landing, Login, Signup, UserDashboard, AdminDashboard
│       └── utils/format.js
├── docs/screenshots/              # README images
├── API_DOCUMENTATION.md
└── scripts/bootstrap.sh
```

---

## Getting Started

### Prerequisites
- Java 17+ and Maven 3.8+
- MySQL 8+ or MariaDB 10.6+
- Node 18+ and Yarn

### 1. Clone the repository
```bash
git clone https://github.com/Dharshana-NEW/<repository-name>.git
cd <repository-name>
```

### 2. Database
```bash
mysql -u root -p < spring-backend/schema.sql
```
Alternatively, let Hibernate create the tables automatically (`ddl-auto=update`).

### 3. Backend (Spring Boot)
```bash
cd spring-backend

# Configure through environment variables
export SPRING_DATASOURCE_URL="jdbc:mysql://127.0.0.1:3306/ai_spotlight?useSSL=false&allowPublicKeyRetrieval=true"
export SPRING_DATASOURCE_USERNAME="<db-username>"
export SPRING_DATASOURCE_PASSWORD="<db-password>"
export JWT_SECRET="<64-character-hex-secret>"
export ADMIN_EMAIL="admin@example.com"
export ADMIN_PASSWORD="<choose-a-strong-password>"
export ADMIN_NAME="Admin"

# Development
mvn spring-boot:run

# Or build and run the jar
mvn -DskipTests package && java -jar target/ai-spotlight-1.0.0.jar
```
The backend runs on port `8001` and all routes are under `/api`.

### 4. Frontend (React)
```bash
cd frontend
yarn install
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
yarn start
```
The app opens at `http://localhost:3000`.

> The default admin account is created automatically on first start from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

---

## Security

- **Password hashing:** BCrypt (`BCryptPasswordEncoder`)
- **SQL injection prevention:** Spring Data JPA with parameterized queries only
- **CORS:** configurable allowed origins (`app.cors.allowed-origins`)
- **Input validation:** Jakarta Bean Validation on all request DTOs
- **Stateless sessions:** JWT with no server-side session store
- **Global error handling:** consistent JSON error response with no stack-trace leakage
- **Endpoint authorization:** `/api/admin/**` is restricted to the `ADMIN` role
- **Rate limiting:** per-IP sliding window filter

---

## Deployment

Recommended production setup:

```
                ┌────────────┐
   Internet ──▶ │   Nginx    │  (TLS termination + load balancer)
                └─────┬──────┘
        ┌─────────────┼──────────────┐
        ▼             ▼              ▼
   Spring Boot   Spring Boot    Spring Boot   (stateless, scale horizontally)
        └─────────────┼──────────────┘
                      ▼
              ┌───────────────┐        ┌────────────┐
              │   MySQL (RW)  │        │   Redis    │  (shared cache + rate limit)
              └───────────────┘        └────────────┘
```

- Run several stateless Spring Boot instances behind an Nginx upstream (round-robin or least-conn).
- Move cache and rate-limit buckets to Redis so limits stay consistent across instances.
- Use a managed MySQL with read replicas, and size the HikariCP pool per instance.
- Scrape `/api/actuator/prometheus` with Prometheus and Grafana for monitoring.

Example Nginx configuration:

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
    location /     { root /usr/share/nginx/html; try_files $uri /index.html; }
}
```

---

## API Documentation

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

---

## Author

**Dharshana R**
[LinkedIn](https://linkedin.com/in/dharshanarajasekaran-47b5b02b1) | [GitHub](https://github.com/Dharshana-NEW)
