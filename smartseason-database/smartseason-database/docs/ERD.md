# SmartSeason — Entity Relationship Diagram

```
┌──────────────┐        ┌────────────────┐        ┌────────────────┐
│   users      │◄──┐    │    fields      │◄──┐    │ field_updates  │
│──────────────│   │    │────────────────│   │    │────────────────│
│ id (PK)      │   ├────│ created_by_id  │   ├────│ field_id (FK)  │
│ full_name    │   │    │ assigned_agent │   │    │ agent_id (FK)  │
│ email (UQ)   │   │    │ name           │   │    │ stage          │
│ password     │   │    │ crop_type      │   │    │ notes          │
│ role         │   │    │ planting_date  │   │    │ created_at     │
│ is_active    │   │    │ current_stage  │   │    └────────────────┘
│ created_at   │   │    │ computed_status│
└──────────────┘   │    │ created_at     │
                   │    └────────────────┘
                   │
                   │    ┌────────────────┐
                   └────│  audit_logs    │
                        │────────────────│
                        │ user_id (FK)   │
                        │ action         │
                        │ entity         │
                        │ metadata (JSON)│
                        │ timestamp      │
                        └────────────────┘
```

## Cardinality

* `users (1)` ── `(N) fields` via `created_by_id` (admin authorship).
* `users (1)` ── `(N) fields` via `assigned_agent_id` (agent assignment).
* `fields (1)` ── `(N) field_updates` (cascade delete).
* `users (1)` ── `(N) field_updates` (set null on user delete).
* `users (1)` ── `(N) audit_logs` (set null on user delete).

## Computed status

Computed by the backend service layer (not stored as a generated column so the
window is configurable):

* **completed** → `current_stage = 'harvested'`
* **at_risk** → no `field_updates` in last 7 days **OR** latest note matches
  flagged keywords (`pest`, `disease`, `drought`, `flood`).
* **active** → otherwise.
