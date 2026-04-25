# 🌱 SmartSeason — Field Monitoring System

A production-quality full-stack application for tracking crop progress across
multiple fields during a growing season. Coordinators (Admins) plan and assign
fields; Field Agents submit lifecycle updates from the ground.

> Stack: **Django 5 + DRF + MySQL 8** (backend) · **React 18 + Vite + Bootstrap 5** (frontend)

---

## 📦 Repository layout

```
smartseason/
├── smartseason-backend/     # Django REST API + JWT + audit logging
├── smartseason-frontend/    # React + Bootstrap 5 SPA
├── smartseason-database/    # Raw MySQL schema, indexes, seed data
└── README.md                # ← you are here
```

---

## 🧠 Architecture decisions

| Decision                    | Why                                                           |
|----------------------------|---------------------------------------------------------------|
| Django + DRF                | Mature, batteries-included; great ORM and permissions.        |
| MySQL 8                    | Required by spec; strong relational + JSON metadata support.  |
| JWT (SimpleJWT) auth       | Stateless, easy refresh, no server session storage.           |
| Service layer in `fields/` | Keeps `computed_status` logic isolated and testable.          |
| Append-only `field_updates`| Audit-friendly; status derives from history, never overwritten.|
| React Query                | Caching, retries, auto-refetch — matches the spec exactly.    |
| Bootstrap 5                | Required by spec; fast to deliver an accessible UI.           |
| React Hook Form + Zod      | Schema-first validation, clean error rendering.               |

### Assumptions

* One agent per field at a time (assignment overwrites).
* Stage progression is **not** strictly enforced — agents may correct mistakes.
* `at_risk` window defaults to **7 days** (configurable via env `AT_RISK_DAYS`).
* Flagged keywords for at-risk: `pest`, `disease`, `drought`, `flood`.
* `audit_logs.metadata` stored as JSON for flexibility.

### Field status logic

Computed by the backend service layer on every read/write:

```
if current_stage == 'harvested'                          → completed
elif no updates in last AT_RISK_DAYS days                → at_risk
elif latest note contains flagged keyword                → at_risk
else                                                      → active
```

---

## 🔑 Demo credentials

| Role        | Email                    | Password      |
|-------------|--------------------------|---------------|
| Admin       | admin@smartseason.io     | Admin@12345   |
| Field Agent | agent1@smartseason.io    | Agent@12345   |
| Field Agent | agent2@smartseason.io    | Agent@12345   |

---

## 🚀 End-to-end setup guide

The guide below assumes a clean machine (macOS / Linux / WSL). Windows users
can substitute the equivalent installers; commands inside virtualenvs are the
same.

### 0. Prerequisites — what to install

| Tool        | Version | Why                                 | Install                                              |
|-------------|---------|-------------------------------------|------------------------------------------------------|
| Python      | ≥ 3.11  | Django backend                      | https://www.python.org/downloads/                    |
| Node.js     | ≥ 20    | React frontend                      | https://nodejs.org/                                  |
| MySQL       | ≥ 8.0   | Primary database                    | https://dev.mysql.com/downloads/mysql/               |
| Git         | latest  | Cloning the repo                    | https://git-scm.com/                                 |
| Build tools | —       | For `mysqlclient` Python wheel      | macOS: `xcode-select --install` · Debian: `sudo apt install build-essential libmysqlclient-dev pkg-config python3-dev` |

Verify:

```bash
python3 --version   # 3.11+
node --version      # v20+
npm --version
mysql --version     # 8.0+
git --version
```

---

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/smartseason.git
cd smartseason
```

---

### 2. Set up MySQL

Start the MySQL server, then create the database and a dedicated user:

```bash
mysql -u root -p
```

```sql
CREATE DATABASE smartseason CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'smartseason'@'localhost' IDENTIFIED BY 'smartseason_pw';
GRANT ALL PRIVILEGES ON smartseason.* TO 'smartseason'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

(Optional) apply the raw schema + seed without Django:

```bash
cd smartseason-database
./scripts/init_db.sh smartseason 127.0.0.1
cd ..
```

---

### 3. Backend — Django REST API

```bash
cd smartseason-backend

# 3.1 Create + activate a virtualenv
python3 -m venv .venv
source .venv/bin/activate           # Windows: .venv\Scripts\activate

# 3.2 Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 3.3 Configure environment
cp .env.example .env
# Edit .env and set:
#   SECRET_KEY=<any long random string>
#   DEBUG=True
#   DB_NAME=smartseason
#   DB_USER=smartseason
#   DB_PASSWORD=smartseason_pw
#   DB_HOST=127.0.0.1
#   DB_PORT=3306
#   CORS_ALLOWED_ORIGINS=http://localhost:5173
#   AT_RISK_DAYS=7

# 3.4 Run migrations (creates all tables)
python manage.py migrate

# 3.5 Seed demo users + fields + updates
python manage.py seed_demo

# 3.6 Start the API
python manage.py runserver 0.0.0.0:8000
```

The API is now live at **http://127.0.0.1:8000/api/**.
Logs stream to `smartseason-backend/logs/app.log` and `logs/error.log`.

#### Run backend tests

```bash
python manage.py test
```

---

### 4. Frontend — React + Bootstrap 5

Open a **second terminal** (leave the backend running):

```bash
cd smartseason-frontend

# 4.1 Install dependencies
npm install

# 4.2 Configure environment
cp .env.example .env
# Edit .env:
#   VITE_API_BASE_URL=http://127.0.0.1:8000/api
#   VITE_USE_MOCK=false

# 4.3 Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser and log in with the demo
credentials above.

#### Run frontend tests

```bash
npm test
```

---

### 5. Verifying the stack

1. Login at `http://localhost:5173/login` as `admin@smartseason.io`.
2. You should land on **Admin Dashboard** showing seeded fields & charts.
3. Open the **Fields** page → assign a field to an agent.
4. Log out, log back in as `agent1@smartseason.io`.
5. Open **My Fields** → click a field → submit a stage update.
6. Switch back to admin → **Updates Monitor** should refresh within 15 s.

---

## 🌐 Environment variables reference

### Backend (`smartseason-backend/.env`)

| Var                    | Example                       | Notes                                |
|------------------------|-------------------------------|--------------------------------------|
| `SECRET_KEY`           | `change-me-to-a-long-string`  | Django signing key                   |
| `DEBUG`                | `True`                        | Set `False` in production            |
| `ALLOWED_HOSTS`        | `localhost,127.0.0.1`         | Comma-separated                      |
| `DB_NAME`              | `smartseason`                 | MySQL database name                  |
| `DB_USER`              | `smartseason`                 | MySQL user                           |
| `DB_PASSWORD`          | `smartseason_pw`              | MySQL password                       |
| `DB_HOST`              | `127.0.0.1`                   | MySQL host                           |
| `DB_PORT`              | `3306`                        | MySQL port                           |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173`       | Frontend origin                      |
| `AT_RISK_DAYS`         | `7`                           | Status window for `at_risk`          |
| `JWT_ACCESS_MINUTES`   | `60`                          | Access token TTL                     |
| `JWT_REFRESH_DAYS`     | `7`                           | Refresh token TTL                    |

### Frontend (`smartseason-frontend/.env`)

| Var                  | Example                          | Notes                              |
|----------------------|----------------------------------|------------------------------------|
| `VITE_API_BASE_URL`  | `http://127.0.0.1:8000/api`      | Where the SPA calls the API        |
| `VITE_USE_MOCK`      | `false`                          | `true` to run without the backend  |

---

## 📚 API quick reference

| Method | Path                          | Auth      | Role         |
|--------|-------------------------------|-----------|--------------|
| POST   | `/api/auth/register/`         | public    | —            |
| POST   | `/api/auth/login/`            | public    | —            |
| POST   | `/api/auth/refresh/`          | public    | —            |
| POST   | `/api/auth/logout/`           | required  | any          |
| GET    | `/api/users/me/`              | required  | any          |
| GET    | `/api/users/agents/`          | required  | admin        |
| GET    | `/api/fields/`                | required  | role-scoped  |
| POST   | `/api/fields/`                | required  | admin        |
| GET    | `/api/fields/{id}/`           | required  | role-scoped  |
| PATCH  | `/api/fields/{id}/`           | required  | admin        |
| DELETE | `/api/fields/{id}/`           | required  | admin        |
| POST   | `/api/fields/{id}/assign/`    | required  | admin        |
| GET    | `/api/updates/`               | required  | role-scoped  |
| POST   | `/api/updates/`               | required  | field_agent  |
| GET    | `/api/dashboard/admin/`       | required  | admin        |
| GET    | `/api/dashboard/agent/`       | required  | field_agent  |

Full Swagger/OpenAPI is available at `http://127.0.0.1:8000/api/docs/` once
the backend is running.

---

## 🩺 Troubleshooting

| Symptom                                       | Fix                                                                |
|-----------------------------------------------|--------------------------------------------------------------------|
| `mysqlclient` install fails                   | Install build tools (`libmysqlclient-dev` / Xcode CLT).            |
| `Access denied for user`                      | Re-check `.env` `DB_*` vars; recreate the MySQL user.              |
| Frontend says “Network Error”                 | Backend not running, or `VITE_API_BASE_URL` mismatched.            |
| 401 loops in browser                          | Clear `localStorage` (`ss.tokens`) and log in again.               |
| “CORS blocked” in console                     | Add the frontend origin to `CORS_ALLOWED_ORIGINS` in backend `.env`.|
| Demo seed passwords fail                      | Run `python manage.py seed_demo` (regenerates hashes via Django).  |

---

## 📤 Optional: deployment

* **Backend**: any container host (Render, Railway, Fly.io, AWS ECS). Use a
  managed MySQL (PlanetScale, RDS, Aiven). Set `DEBUG=False`, real
  `SECRET_KEY`, restrict `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`.
* **Frontend**: `npm run build` → deploy `dist/` to Vercel / Netlify / S3.
  Set `VITE_API_BASE_URL` to your deployed API origin.

---

## 📝 License

MIT — for assessment / demo purposes.
