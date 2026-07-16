# Developer & Setup Guide

This guide details the step-by-step procedure to set up, configure, run, and test the **Netmeds Admin Medicine Approval Portal** on your local machine.

---

## 📋 Prerequisites

Ensure you have the following installed before starting:
- **Node.js**: Version 16.x or newer (includes `npm`).
- **Python**: Version 3.9, 3.10, or 3.11.
- **MongoDB**: Community Edition or Atlas.
- **Environment**: PowerShell (Windows) or Terminal (macOS/Linux).

---

## 🛠️ Step-by-Step Setup

Follow these steps to configure the application services.

### 1. Database Server (MongoDB)
The application expects a running MongoDB instance. By default, it looks for a local instance running on port `27017`.

1. In the repository root directory, create a folder named `mongodata` to store database files:
   ```powershell
   mkdir mongodata
   ```
2. Start the local MongoDB daemon pointing to the data directory:
   ```powershell
   mongod --dbpath mongodata --port 27017 --bind_ip 127.0.0.1
   ```
   *Keep this window open to maintain the database connection.*

---

### 2. Backend Service (FastAPI)
Next, initialize the Python virtual environment and seed database contents.

1. Open a new terminal in the project root folder.
2. Initialize and activate the virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv backend/venv
     backend/venv/Scripts/activate
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv backend/venv
     source backend/venv/bin/activate
     ```
3. Install backend dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
4. Seed the database with the initial dump (`db.json`):
   ```bash
   python backend/migrate_mongo.py
   ```
5. Start the FastAPI server (listening on port `3000`):
   ```bash
   python backend/main.py
   ```
   *Keep this window open to handle API requests.*

---

### 3. Frontend Dev Server (React & Vite)
Launch the frontend user interface.

1. Open a third terminal in the project root folder.
2. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
3. Install Node packages:
   ```bash
   npm install
   ```
4. Start the Vite hot-reloading development server (listening on port `5173`):
   ```bash
   npm run dev
   ```
5. Open your web browser and navigate to [http://localhost:5173](http://localhost:5173).

---

## ⚙️ Configuration (.env)

A `.env` configuration file can be created in the project root or the `backend/` directory to override default parameters:

```env
# MongoDB Connection string
MONGODB_URI=mongodb://localhost:27017/

# FastAPI server port
PORT=3000

# Secret key used for signing JWT cookies
JWT_SECRET=netmeds-medicine-approval-secret-key-12345
```

---

## 🔑 Test Accounts & Expected Behaviors

Use these credentials to sign in and verify role-based permissions:

| Email | Password | Role | Expected Behavior |
| :--- | :--- | :--- | :--- |
| `sai.pragadesh@netmeds.com` | `SuperAdmin123!` | Super Admin | Access to Dashboard, Queue, Logs, and Uploads. |
| `admin@netmeds.com` | `Admin123!` | Admin | Access to Dashboard, Queue, Logs, and Uploads. |
| `visitor@netmeds.com` | `Visitor123!` | Visitor | Triggers the **403 Access Denied** lock screen view. |

---

## 🔧 Troubleshooting & Tips

### MongoDB Connection Errors
- **Symptom**: FastAPI server logs errors such as `ServerSelectionTimeoutError`.
- **Solution**: Check if `mongod` is running. In your backend terminal, try testing the connection string by running `ping 127.0.0.1` or checking if another instance is occupying port `27017`.

### Port Conflicts
- By default, Vite runs on port `5173` and FastAPI runs on port `3000`.
- If port `3000` is already in use, you can set the `PORT` environment variable in `.env` to a different port (e.g. `PORT=3500`), but make sure you update the `proxy` property in [vite.config.js](file:///d:/wi%20rust%20backend%20py/frontend/vite.config.js) to match.

### Re-seeding the Database
- If you wish to wipe the database and start fresh with the initial mock data, drop the `netmeds_db` database using a MongoDB GUI/Shell and re-run:
  ```bash
  python backend/migrate_mongo.py
  ```
