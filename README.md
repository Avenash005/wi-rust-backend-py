# Netmeds Admin Medicine Approval Portal

A secure, high-fidelity administrative workflow portal designed for healthcare operations teams to review, audit, and approve medicine listings. This full-stack application features role-based authentication, a dynamic approval queue, a searchable audit log, listing ingestion, and session security.

---

## 🗺️ Portal Core Capabilities (Mind Map)

```mermaid
mindmap
  root((Netmeds Admin Portal))
    Authentication
      Manual Email Sign-In
      Role-based Access Rules
      JWT Session Cookies
      Secure 403 Lockout
    Medicine Queue
      Priority FIFO Queue
      Detailed Listing Cards
      One-Click Approval
      Modal Rejection Comments
    Ingestion
      FastAPI Upload Endpoint
      Interactive Input Form
      Immediate Stats Update
    Audit System
      Search & Filter Logs
      Paginated Log Viewer
      Rejection Reason Trace
      CSV Logs Export
```

---

## 🏗️ System Architecture & Data Flow

The portal uses a client-server Single Page Application (SPA) model. In production, the FastAPI server acts as both the API gateway and the static asset provider.

```mermaid
graph LR
    subgraph Client [Browser Client SPA]
        React[React / Vite SPA]
        CSS[Custom CSS UI Engine]
    end

    subgraph Backend [FastAPI Backend Service]
        FastAPI[FastAPI App Engine]
        JWT[JWT Authentication Layer]
        Static[Static Assets Server]
    end

    subgraph DB [Database Layer]
        Mongo[(MongoDB Server)]
    end

    React <-->|HTTPS API / JWT Cookie| FastAPI
    FastAPI <-->|pymongo Driver| Mongo
    FastAPI -.->|Serves Static Files| React
```

### React Component Architecture
State, session management, and client routing are coordinated from a central state manager [App.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/App.jsx):

```mermaid
graph TD
    App["App.jsx (Core State & Router)"] --> Header["Header.jsx (Profile/Notification)"]
    App --> Sidebar["Sidebar.jsx (Navigation Tabs)"]
    App --> ViewSelector{"View Selector State"}

    ViewSelector -->|Dashboard| Dashboard["DashboardView.jsx"]
    ViewSelector -->|Queue| Queue["QueueView.jsx"]
    ViewSelector -->|Logs| Logs["LogsView.jsx"]
    ViewSelector -->|Upload| Upload["UploadForm.jsx"]
    ViewSelector -->|Settings| Settings["SettingsView.jsx"]
    ViewSelector -->|Denied| Denied["DeniedView.jsx"]
    ViewSelector -->|Login| Login["LoginView.jsx"]

    Queue --> RejectionModal["ModalRejection.jsx"]
    Queue --> SuccessOverlay["OverlaySuccess.jsx"]
    Upload --> SuccessOverlay
```

---

## 🔌 API Endpoints Chart

Below is the directory of HTTP endpoints exposed by the FastAPI server. All restricted endpoints verify authorization state from the JWT `token` cookie.

| Method | Endpoint Path | Description | Required Authorization | Payload / Parameters |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Authenticates user credentials & sets JWT cookie | Public | Body: `{ email, password }` |
| **POST** | `/api/auth/logout` | Clears the authenticated session cookie | Public | None |
| **GET** | `/api/auth/me` | Fetches active profile status decoded from cookie | Authenticated | None |
| **GET** | `/api/dashboard/stats` | Fetches counts for pending, approved, and rejected listings | Admin / Super Admin | None |
| **GET** | `/api/dashboard/activity` | Fetches the 4 most recent audit logs for activity list | Admin / Super Admin | None |
| **GET** | `/api/medicines/queue` | Fetches the next pending listing and queue status | Admin / Super Admin | None |
| **POST** | `/api/medicines/{id}/approve` | Approves a listing and updates audit log statistics | Admin / Super Admin | URL Param: `id` |
| **POST** | `/api/medicines/{id}/reject` | Rejects a listing with reason and updates statistics | Admin / Super Admin | URL Param: `id`<br>Body: `{ reason }` |
| **GET** | `/api/logs` | Query paginated audit log entries with filters | Admin / Super Admin | Query: `query`, `action`, `dateRange`, `page`, `limit` |
| **POST** | `/api/medicines/upload` | Submits a new medicine listing into the pending queue | Admin / Super Admin | Body: `{ name, manufacturer, category, dosage, price, licenceNumber, expiryDate, description }` |

---

## 🗃️ MongoDB Collections Schema

The database `netmeds_db` contains four primary collections. Below is the field schema chart:

### 1. `users`
*Account credentials and permissions roles.*
- `_id` (`String`): Unique identifier (e.g. `"USR-1"`)
- `name` (`String`): Full name
- `email` (`String`): Email address (unique index)
- `passwordHash` (`String`): Bcrypt-hashed password
- `role` (`String`): Role (options: `"Super Admin"`, `"Admin"`, `"Visitor"`)

### 2. `medicines`
*Medicine listings submitted and pending audit.*
- `_id` (`String`): Unique listing ID (sequential prefix `NMD-XXXX`)
- `name` (`String`): Scientific/brand name
- `manufacturer` (`String`): Manufacturer name
- `category` (`String`): Medicine category
- `dosage` (`String`): Dosage (e.g. `"500mg tablet"`)
- `price` (`String`): Display price (e.g. `"Rs. 28.00"`)
- `licenceNumber` (`String`): Manufacturing licence code
- `expiryDate` (`String`): Expiry date (`"YYYY-MM-DD"`)
- `description` (`String`): Clinical details
- `status` (`String`): Queue status (options: `"pending"`, `"approved"`, `"rejected"`)

### 3. `logs`
*Historical decisions record.*
- `_id` (`String`): Log entry ID (sequential prefix `LOG-XXXX`)
- `adminId` (`String`): Reviewer User ID
- `adminName` (`String`): Reviewer Name
- `medicineName` (`String`): Medicine reviewed
- `action` (`String`): Action taken (`"Approved"` or `"Rejected"`)
- `rejectionReason` (`String`): Reason string, or `"-"` if approved
- `timestamp` (`String`): Event timestamp (`"YYYY-MM-DD HH:MM"`)

### 4. `stats`
*Dashboard running counts.*
- `_id` (`String`): Fixed key `"dashboard_stats"`
- `pending` / `approved` / `rejected` (`Int`): Total count in each state
- `pendingToday` / `approvedToday` / `rejectedToday` (`Int`): Running daily totals

---

## 📁 Repository Directory Structure

```text
.
├── backend/                       # Python FastAPI Backend
│   ├── database.py                # MongoDB pymongo models & query layer
│   ├── main.py                    # API routes, JWT authentication, and static SPA serving
│   ├── migrate_mongo.py           # Database migration helper (seeds db.json)
│   ├── db.json                    # Initial mock database seeds
│   ├── Procfile                   # Process configuration for Heroku/Render
│   ├── runtime.txt                # Python environment version
│   └── requirements.txt           # Python application dependencies
├── frontend/                      # React Frontend SPA (Vite builder)
│   ├── src/
│   │   ├── components/            # UI components (Dashboard, Queue, Logs, Settings)
│   │   ├── App.jsx                # Central state manager, routes, session control
│   │   ├── index.css              # Styling system stylesheet
│   │   └── main.jsx               # React SPA mount entrypoint
│   ├── package.json               # Frontend dependencies and npm scripts
│   └── vite.config.js             # Vite development server and API proxy config
├── mongodb_schema.md              # Detailed database schema specifications
├── DEVELOPMENT.md                 # Full developer setup & configuration manual
├── ARCHITECTURE.md                # System design & component diagrams details
├── API_DOCUMENTATION.md           # API endpoints request/response schemas
├── LICENSE                        # MIT Open Source License
└── README.md                      # Overview & Main Reference (this file)
```

---

## 🚀 Quick Start (Local Run)

Below are the commands to run the application components:

1. **MongoDB**: Start `mongod` pointing to a local directory:
   ```powershell
   mongod --dbpath mongodata --port 27017 --bind_ip 127.0.0.1
   ```
2. **Backend**: Initialize and activate virtual environment, install packages, seed database, and run FastAPI:
   ```powershell
   python -m venv backend/venv
   # Windows:
   backend/venv/Scripts/activate
   # macOS/Linux: source backend/venv/bin/activate

   pip install -r backend/requirements.txt
   python backend/migrate_mongo.py
   python backend/main.py
   ```
3. **Frontend**: Install package dependencies and start Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open your browser and load [http://localhost:5173](http://localhost:5173).

---

## 🔑 Test Accounts

| Email | Password | Role | Expected Action |
| :--- | :--- | :--- | :--- |
| `sai.pragadesh@netmeds.com` | `SuperAdmin123!` | Super Admin | Access to Dashboard, Queue, Logs, and Ingestion. |
| `admin@netmeds.com` | `Admin123!` | Admin | Access to Dashboard, Queue, Logs, and Ingestion. |
| `visitor@netmeds.com` | `Visitor123!` | Visitor | Lockout triggered showing **403 Access Denied**. |
