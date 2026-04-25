-- =============================================================================
-- SmartSeason — Initial Schema (MySQL 8.x)
-- Migration: 001_init_schema
-- Purpose:   Create core tables (users, fields, field_updates, audit_logs)
--            with proper normalization, foreign keys, and indexes.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS smartseason
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smartseason;

-- -----------------------------------------------------------------------------
-- USERS
-- Stores both Admins (Coordinators) and Field Agents.
-- `role` is constrained via ENUM and indexed (frequent filter for /agents).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name       VARCHAR(150)    NOT NULL,
  email           VARCHAR(190)    NOT NULL,
  password        VARCHAR(255)    NOT NULL,           -- Django PBKDF2 hash
  role            ENUM('admin','field_agent') NOT NULL DEFAULT 'field_agent',
  is_active       TINYINT(1)      NOT NULL DEFAULT 1,
  created_at      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
                                  ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role),
  KEY idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- FIELDS
-- A field belongs to (created_by) an admin and is optionally assigned to a
-- field agent. `current_stage` is the lifecycle enum. `computed_status` is
-- denormalized for fast dashboard queries; it is recomputed by the backend
-- service layer whenever updates are written or on read for freshness.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fields (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name              VARCHAR(150)    NOT NULL,
  crop_type         VARCHAR(100)    NOT NULL,
  planting_date     DATE            NOT NULL,
  current_stage     ENUM('planted','growing','ready','harvested')
                                    NOT NULL DEFAULT 'planted',
  computed_status   ENUM('active','at_risk','completed')
                                    NOT NULL DEFAULT 'active',
  location          VARCHAR(200)    NULL,
  size_acres        DECIMAL(10,2)   NULL,
  assigned_agent_id BIGINT UNSIGNED NULL,
  created_by_id     BIGINT UNSIGNED NULL,
  created_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at        DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
                                    ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_fields_assigned_agent (assigned_agent_id),
  KEY idx_fields_created_by (created_by_id),
  KEY idx_fields_stage (current_stage),
  KEY idx_fields_status (computed_status),
  KEY idx_fields_created_at (created_at),
  KEY idx_fields_planting_date (planting_date),
  CONSTRAINT fk_fields_agent
    FOREIGN KEY (assigned_agent_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_fields_creator
    FOREIGN KEY (created_by_id)     REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- FIELD_UPDATES
-- Append-only log of agent submissions. Drives `computed_status` (At Risk if
-- no updates within configurable window) and the activity dashboards.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS field_updates (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  field_id    BIGINT UNSIGNED NOT NULL,
  agent_id    BIGINT UNSIGNED NULL,
  stage       ENUM('planted','growing','ready','harvested') NOT NULL,
  notes       TEXT            NULL,
  created_at  DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_updates_field (field_id),
  KEY idx_updates_agent (agent_id),
  KEY idx_updates_stage (stage),
  KEY idx_updates_created_at (created_at),
  KEY idx_updates_field_created (field_id, created_at),
  CONSTRAINT fk_updates_field
    FOREIGN KEY (field_id) REFERENCES fields(id) ON DELETE CASCADE,
  CONSTRAINT fk_updates_agent
    FOREIGN KEY (agent_id) REFERENCES users(id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- AUDIT_LOGS
-- Captures sensitive actions (logins, role changes, assignments, deletes).
-- `metadata` is JSON for flexible structured context.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NULL,
  action     VARCHAR(80)     NOT NULL,
  entity     VARCHAR(80)     NOT NULL,
  metadata   JSON            NULL,
  timestamp  DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_audit_user (user_id),
  KEY idx_audit_action (action),
  KEY idx_audit_entity (entity),
  KEY idx_audit_timestamp (timestamp),
  CONSTRAINT fk_audit_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
