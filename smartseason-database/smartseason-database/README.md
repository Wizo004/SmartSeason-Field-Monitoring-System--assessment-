# SmartSeason — Database (MySQL 8.x)

This package contains the raw SQL schema, indexes, and demo seed data for the
SmartSeason Field Monitoring System. The Django backend (`smartseason-backend`)
manages the same schema via Django migrations — these files are provided for
DBAs, manual provisioning, and grading.

## Layout

```
smartseason-database/
├── migrations/
│   └── 001_init_schema.sql      # Tables + FKs + indexes
├── seeds/
│   └── 001_demo_data.sql        # Demo users, fields, updates, audit logs
├── scripts/
│   ├── init_db.sh               # Apply schema + seed
│   └── reset_db.sh              # Drop + recreate + seed
└── docs/
    └── ERD.md                   # Entity Relationship overview
```

## Tables

| Table           | Purpose                                                  |
|-----------------|----------------------------------------------------------|
| `users`         | Admins (Coordinators) and Field Agents.                  |
| `fields`        | Crop fields, lifecycle stage, computed status.           |
| `field_updates` | Append-only stage/note submissions by agents.            |
| `audit_logs`    | Sensitive actions (logins, assignments, deletions).      |

## Indexes

Per the assessment, indexes exist on:
`users.role`, `fields.assigned_agent_id`, `fields.computed_status`,
`fields.current_stage`, `field_updates.stage`, plus `created_at` on every table
and a composite `(field_id, created_at)` for the activity feed.

## Quick start

```bash
# 1. Make sure MySQL 8.x is running locally
mysql --version

# 2. Apply schema + demo data
cd smartseason-database
./scripts/init_db.sh root 127.0.0.1
```

## Demo credentials

| Role        | Email                    | Password      |
|-------------|--------------------------|---------------|
| Admin       | admin@smartseason.io     | Admin@12345   |
| Field Agent | agent1@smartseason.io    | Agent@12345   |
| Field Agent | agent2@smartseason.io    | Agent@12345   |

> If the seeded password hashes don't authenticate against your Django build,
> run `python manage.py seed_demo` from `smartseason-backend/` instead — it
> regenerates the hashes using your project's password hasher.
