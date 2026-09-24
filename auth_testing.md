# AI Spotlight — Auth Testing Playbook

Stack: **Spring Boot (Java) + MariaDB/MySQL + React**. JWT Bearer-token auth (stateless, no cookies).

## 1. Database verification
```
mysql --socket=/app/data/mysql-run/mysqld.sock -u root ai_spotlight -e "SELECT id,name,email,role FROM users;"
mysql --socket=/app/data/mysql-run/mysqld.sock -u root ai_spotlight -e "SELECT COUNT(*) FROM login_logs;"
```
- Verify admin exists with role ADMIN.
- Verify `password_hash` is a BCrypt hash (starts with `$2a$` or `$2b$`).

## 2. API testing (base = http://localhost:8001/api)
```
# Login (admin)
curl -s -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dharshanadharshana472@gmail.com","password":"dharsh@1828"}'
# -> returns { token, expiresInMs, sessionId, user{...role:ADMIN} }

# Use token
TOKEN=... 
curl -s http://localhost:8001/api/auth/me -H "Authorization: Bearer $TOKEN"

# Admin-only (should 200 for ADMIN)
curl -s http://localhost:8001/api/admin/analytics/summary -H "Authorization: Bearer $TOKEN"

# Admin-only without token -> 403
curl -s -o /dev/null -w "%{http_code}" http://localhost:8001/api/admin/analytics/summary   # 403

# Register a user -> role USER
curl -s -X POST http://localhost:8001/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"QA User","email":"qa@demo.com","password":"qa12345"}'

# USER token hitting admin route -> 403 (role enforcement)
```

## 3. Role-based access expectations
- USER token -> `/api/admin/**` returns 403.
- No token -> protected routes return 403/401.
- Frontend: `/admin` route redirects non-admins to `/dashboard`; unauthenticated users to `/login`.

## 4. Session tracking
- On login/register a `login_logs` row is created with `login_time` and open `logout_time`.
- On `POST /api/auth/logout` the latest open session gets `logout_time` + `duration_seconds`.
