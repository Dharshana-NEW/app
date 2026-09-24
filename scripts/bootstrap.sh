#!/usr/bin/env bash
# Idempotent bootstrap for the Spring Boot + MariaDB stack.
# Re-run this after a pod restart to restore supervisor programs and services.
set -e

echo "[bootstrap] Ensuring MariaDB data dir..."
mkdir -p /app/data/mysql /app/data/mysql-run /app/logs
if [ ! -d "/app/data/mysql/mysql" ]; then
  mariadb-install-db --user=root --datadir=/app/data/mysql --auth-root-authentication-method=normal
fi

echo "[bootstrap] Restoring supervisor program configs..."
cp -f /app/scripts/mariadb.conf /etc/supervisor/conf.d/mariadb.conf 2>/dev/null || true
cp -f /app/scripts/springboot.conf /etc/supervisor/conf.d/springboot.conf 2>/dev/null || true

echo "[bootstrap] Building Spring Boot jar if missing..."
if [ ! -f /app/spring-backend/target/ai-spotlight-1.0.0.jar ]; then
  (cd /app/spring-backend && mvn -q -DskipTests package)
fi

echo "[bootstrap] Reloading supervisor..."
supervisorctl reread
supervisorctl update
supervisorctl stop backend 2>/dev/null || true
supervisorctl restart mariadb springboot 2>/dev/null || true

echo "[bootstrap] Done."
