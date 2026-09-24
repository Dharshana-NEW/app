-- =====================================================================
-- AI Spotlight — MySQL / MariaDB schema (reference migration script)
-- Hibernate (ddl-auto=update) auto-creates these tables on first run.
-- This script is provided for manual provisioning / production migrations.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS ai_spotlight
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ai_spotlight;

-- Application user (adjust host/password for your environment)
CREATE USER IF NOT EXISTS 'aispotlight'@'localhost' IDENTIFIED BY 'aispotlight123';
CREATE USER IF NOT EXISTS 'aispotlight'@'127.0.0.1' IDENTIFIED BY 'aispotlight123';
GRANT ALL PRIVILEGES ON ai_spotlight.* TO 'aispotlight'@'localhost';
GRANT ALL PRIVILEGES ON ai_spotlight.* TO 'aispotlight'@'127.0.0.1';
FLUSH PRIVILEGES;

-- ---------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT NOT NULL AUTO_INCREMENT,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
    created_at    DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- login_logs  (session tracking / analytics)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS login_logs (
    id               BIGINT NOT NULL AUTO_INCREMENT,
    user_id          BIGINT NOT NULL,
    user_email       VARCHAR(190),
    login_time       DATETIME(6) NOT NULL,
    logout_time      DATETIME(6) NULL,
    duration_seconds BIGINT NULL,
    device_info      VARCHAR(512),
    ip_address       VARCHAR(64),
    PRIMARY KEY (id),
    KEY idx_login_logs_user (user_id),
    KEY idx_login_logs_login_time (login_time),
    CONSTRAINT fk_login_logs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
