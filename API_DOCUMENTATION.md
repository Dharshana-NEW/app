# AI Spotlight — REST API Documentation

Base URL (local): `http://localhost:8001/api`
Base URL (preview): `${REACT_APP_BACKEND_URL}/api`

Auth: JWT Bearer token. Send `Authorization: Bearer <token>` on protected endpoints.
Roles: `USER`, `ADMIN`. Admin endpoints require role `ADMIN`.

---

## Public

### GET /api/health
Health probe. → `200 { "status": "UP", "time": "..." }`

### GET /api/
API root. → `200 { "message": "AI Spotlight API is running", "status": "ok" }`

### GET /api/resources/preview
First 3 resources for the public landing preview. → `200 [ ResourceDto ]`

---

## Auth

### POST /api/auth/register
Body: `{ "name": string, "email": string, "password": string(min 6) }`
→ `200 { token, expiresInMs, sessionId, user }`
Errors: `400` validation, `409` email already exists.

### POST /api/auth/login
Body: `{ "email": string, "password": string }`
→ `200 { token, expiresInMs, sessionId, user }`
Errors: `401` invalid credentials.

### POST /api/auth/logout  🔒
Closes the latest open session and records duration. → `200 { message }`

### GET /api/auth/me  🔒
→ `200 { id, email, role }` (from token claims)

---

## User  🔒 (USER or ADMIN)

### GET /api/user/profile
→ `200 { user, stats: { totalLogins, totalDurationSeconds, lastLogin }, history: [LoginLog] }`

### GET /api/user/resources
→ `200 [ ResourceDto ]` — curated AI articles, tools, learning material.

`ResourceDto = { id, type(article|tool|learning), title, description, category, tags[], url, readTime, level }`

---

## Admin  🔒 (ADMIN only — 403 otherwise)

### GET /api/admin/analytics/summary
→ `200 { totalUsers, activeUsers24h, totalLogins, avgSessionSeconds }`

### GET /api/admin/analytics/users
Query: `search`, `page` (default 0), `size` (default 10, max 100), `sortBy` (name|email|role|createdAt), `order` (asc|desc)
→ `200 Page<UserAnalyticsDto>` (Spring pageable envelope: `content, totalElements, totalPages, number, size, ...`)

`UserAnalyticsDto = { userId, name, email, role, createdAt, lastLogin, lastLogout, lastSessionSeconds, totalLogins, totalDurationSeconds, online }`

### GET /api/admin/analytics/dau?days=14
Daily Active Users time series. → `200 [ { date, value } ]`

### GET /api/admin/analytics/session-trend?days=14
Average session duration (minutes) per day. → `200 [ { date, value } ]`

### GET /api/admin/logs?page=0&size=20
Paginated raw login logs. → `200 Page<LoginLog>`

---

## Monitoring (Spring Boot Actuator)
- `GET /api/actuator/health`
- `GET /api/actuator/metrics`
- `GET /api/actuator/prometheus`

## Rate limiting
All `/api/**` (except actuator) are rate-limited per client IP (sliding window).
Response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`.
Exceeding the limit → `429 { "error": "Too many requests. Please slow down." }`.

## Error format
```
{ "timestamp": "...", "status": 400, "error": "Bad Request", "detail": "human readable message" }
```
