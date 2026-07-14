# Netmeds Admin Medicine Approval Portal

A secure, high-fidelity administrative workflow portal designed for healthcare operations teams to review and approve medicine listings. This full-stack application features role-based authentication, a dynamic approval queue, a searchable audit log, listing ingestion, manual login, and **Google Single Sign-On (SSO)** integration.

---

## 🛠️ Tech Stack

- **Backend Service**: Python & FastAPI
- **Database Layer**: PostgreSQL (listening on port `5435`)
- **Session Security**: JSON Web Tokens (JWT) stored in HTTP-Only cookies
- **Frontend SPA**: React & Vite, styled with a premium custom CSS design system
- **Package Managers**: `pip` (Python) and `npm` (Node/React)

---

## 📁 Project Structure

```text
├── backend/                        # Python FastAPI backend
│   ├── database.py                 # PostgreSQL connection and SQL query logic
│   ├── main.py                     # API routes, JWT auth logic, and static SPA serving
│   ├── migrate.py                  # Postgres schema initialization & db.json migrator
│   ├── db.json                     # Initial database seeding dump
│   └── requirements.txt            # Python dependencies
├── frontend/                       # React frontend SPA
│   ├── src/
│   │   ├── components/             # Reusable React components (Sidebar, Header, Views, etc.)
│   │   ├── App.jsx                 # Application shell & state manager
│   │   ├── index.css               # Visual styles and animations stylesheet
│   │   └── main.jsx                # React mount entrypoint
│   ├── package.json                # React NPM configurations
│   └── vite.config.js              # Vite server & API proxy configurations
└── pgdata/                         # Local PostgreSQL database cluster (git-ignored)
```

---

## 💻 Getting Started

### 1. Database Server (PostgreSQL)

The application runs on a local PostgreSQL instance listening on port `5435` with `trust` (passwordless) authentication.

To start the database server:
```bash
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D "pgdata" -l "pgdata\logfile" start
```

### 2. Backend Service (FastAPI)

1. Set up the virtual environment and install packages:
   ```bash
   python -m venv backend/venv
   backend/venv/Scripts/pip install -r backend/requirements.txt
   backend/venv/Scripts/pip install psycopg2-binary
   ```
2. Initialize tables and migrate database seed records:
   ```bash
   backend/venv/Scripts/python backend/migrate.py
   ```
3. Start the FastAPI server (running on port `3000`):
   ```bash
   backend/venv/Scripts/python backend/main.py
   ```

### 3. Frontend dev server (React/Vite)

1. Navigate to the frontend directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite development server (listening on port `5173`):
   ```bash
   npm run dev
   ```
Once both servers are running, open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Test Accounts & Roles

The system supports **Manual Password Sign-In** and **Google SSO Sign-In**:

| Email | Password | Role | Expected System Behavior |
| :--- | :--- | :--- | :--- |
| `sai.pragadesh@netmeds.com` | `SuperAdmin123!` | Super Admin | Access to Dashboard, Queue, Logs, and Uploads. |
| `admin@netmeds.com` | `Admin123!` | Admin | Access to Dashboard, Queue, Logs, and Uploads. |
| `visitor@netmeds.com` | `Visitor123!` | Visitor | Triggers the **403 Access Denied** lock screen. |
