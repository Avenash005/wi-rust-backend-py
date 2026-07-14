# Project: WI Rust Backend Py

This repository contains a Python backend and a JavaScript frontend (Vite).

## Overview
- Backend: Python FastAPI/Flask-style app located in the `backend/` folder.
- Frontend: Vite + React located in the `frontend/` folder.

## Repository structure

- `backend/` — Python backend source, database scripts, and `requirements.txt`.
- `frontend/` — Vite + React app.
- `db.json` — local database file used by the backend (if applicable).

## Prerequisites

- Python 3.9+ (or compatible) for the backend
- Node.js 16+ and npm/yarn for the frontend

## Backend: setup & run

1. Create and activate a virtual environment inside `backend/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
pip install -r backend/requirements.txt
```

3. Configure environment variables in `backend/.env` (copy or edit the repo `.env` if present).

4. Run the backend (example):

```powershell
python backend/main.py
```

If your backend uses a framework (FastAPI/Flask), use the appropriate run command shown in `backend/main.py`.

## Frontend: setup & run

1. Install dependencies and start dev server:

```bash
cd frontend
npm install
npm run dev
```

2. Open the URL shown by Vite (usually `http://localhost:5173`).

## Database & migrations

- There is a migration helper `backend/migrate_mongo.py`. Review it before running. If using MongoDB, ensure you have the connection string set in environment variables.

## Notes

- Inspect `backend/requirements.txt` and `frontend/package.json` for exact versions and scripts.
- If anything here looks incorrect for your project, tell me what to include and I'll update the README.

## Contact

For development help, run the backend and frontend dev servers and open the browser console and backend logs.
# Netmeds Admin Medicine Approval Portal

A secure, high-fidelity administrative workflow portal designed for healthcare operations teams to review and approve medicine listings. This full-stack application features role-based authentication, a dynamic approval queue, a searchable audit log, listing ingestion, manual login, and **Google Single Sign-On (SSO)** integration.

---

## 🛠️ Tech Stack

- **Backend Service**: Python & FastAPI
- **Database Layer**: PostgreSQL (listening on port `5435`)
 - **Database Layer**: MongoDB (local `mongod` on port `27017` or remote connection via connection string)
- **Session Security**: JSON Web Tokens (JWT) stored in HTTP-Only cookies
- **Frontend SPA**: React & Vite, styled with a premium custom CSS design system
- **Package Managers**: `pip` (Python) and `npm` (Node/React)

---

## 📁 Project Structure

```text
├── backend/                        # Python FastAPI backend
│   ├── database.py                 # MongoDB connection and query logic
│   ├── main.py                     # API routes, JWT auth logic, and static SPA serving
│   ├── migrate_mongo.py            # MongoDB initialization & db.json migrator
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
└── mongodata/                      # Local MongoDB data directory (git-ignored)
```

---

## 💻 Getting Started

### 1. Database Server (MongoDB)

The application uses a local MongoDB server (default port `27017`) for development. You can start a local `mongod` using a data directory named `mongodata`:

```powershell
mongod --dbpath mongodata --port 27017 --bind_ip 127.0.0.1
```

Alternatively run a MongoDB instance via Docker or use a managed cluster; set `MONGODB_URI` in `backend/.env` to point the app at the desired server.

### 2. Backend Service (FastAPI)

1. Set up the virtual environment and install packages:
   ```powershell
   python -m venv backend/venv
   backend/venv/Scripts/activate
   backend/venv/Scripts/pip install -r backend/requirements.txt
   ```
   (The `requirements.txt` already includes `pymongo` to connect to MongoDB.)
2. Initialize the database and seed records:
   ```powershell
   backend/venv/Scripts/python backend/migrate_mongo.py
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
