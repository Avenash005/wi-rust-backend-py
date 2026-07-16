# API Documentation

This document describes the REST API endpoints provided by the FastAPI backend service of the **Netmeds Admin Medicine Approval Portal**.

---

## 🔒 Authentication & Headers

The API uses standard JSON Web Tokens (JWT) for session management and authorization.

- **Session Cookie**: After logging in, the server sets an `HTTP-Only` cookie named `token` containing the JWT.
- **CSRF & SameSite**: The cookie uses `SameSite=Lax` to safeguard cross-site transfers.
- **Response Format**: All successful responses and error payloads return standard JSON (content type `application/json`).
- **Authorization Scopes**:
  - `Public`: Access does not require any session cookie.
  - `Authenticated`: Requires a valid `token` cookie session.
  - `Admin`: Requires a valid `token` cookie session where the decoded role is either `Super Admin` or `Admin`. If the role is `Visitor`, a `403 Forbidden` response is returned.

---

## 🛠️ Endpoint Index

| Method | Endpoint | Description | Scope |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Authenticates manual credentials & sets JWT cookie | Public |
| **POST** | `/api/auth/logout` | Clears the authenticated session cookie | Public |
| **GET** | `/api/auth/me` | Fetches active profile status decoded from JWT cookie | Authenticated |
| **GET** | `/api/dashboard/stats` | Fetches counts for pending, approved, and rejected listings | Admin |
| **GET** | `/api/dashboard/activity` | Fetches the 4 most recent audit activities | Admin |
| **GET** | `/api/medicines/queue` | Fetches the next pending listing and queue progress status | Admin |
| **POST** | `/api/medicines/{id}/approve` | Approves a listing and updates audit log statistics | Admin |
| **POST** | `/api/medicines/{id}/reject` | Rejects a listing with comments and updates statistics | Admin |
| **GET** | `/api/logs` | Query paginated audit log entries with filters | Admin |
| **POST** | `/api/medicines/upload` | Submits a new medicine listing into the pending queue | Admin |

---

## 🔑 Authentication Endpoints

### 1. Manual Login
- **Endpoint**: `POST /api/auth/login`
- **Body (`application/json`)**:
  ```json
  {
    "email": "admin@netmeds.com",
    "password": "Admin123!"
  }
  ```
- **Responses**:
  - `200 OK`: Returns authenticated user details and sets the `token` cookie.
    ```json
    {
      "message": "Login successful.",
      "user": {
        "id": "USR-2",
        "name": "Admin User",
        "email": "admin@netmeds.com",
        "role": "Admin"
      }
    }
    ```
  - `400 Bad Request`: Email/password is missing.
  - `401 Unauthorized`: Invalid credentials.

---

### 2. Session Logout
- **Endpoint**: `POST /api/auth/logout`
- **Responses**:
  - `200 OK`: Clears the session cookie.
    ```json
    {
      "message": "Logout successful."
    }
    ```

---

### 3. Retrieve Session Profile
- **Endpoint**: `GET /api/auth/me`
- **Responses**:
  - `200 OK`: Decodes cookie payload and returns user details.
    ```json
    {
      "user": {
        "id": "USR-1",
        "name": "Sai Pragadesh",
        "email": "saipragadesh@netmeds.com",
        "role": "Super Admin"
      }
    }
    ```
  - `401 Unauthorized`: Token expired or missing.

---

## 📊 Dashboard & Monitoring Endpoints

### 1. Dashboard Overview Stats
- **Endpoint**: `GET /api/dashboard/stats`
- **Responses**:
  - `200 OK`: Returns cumulative stats and daily changes.
    ```json
    {
      "pending": 4,
      "approved": 64,
      "rejected": 4,
      "pendingToday": 0,
      "approvedToday": 1,
      "rejectedToday": 1
    }
    ```

---

### 2. Recent Activities
- **Endpoint**: `GET /api/dashboard/activity`
- **Responses**:
  - `200 OK`: Returns the 4 latest decisions log items.
    ```json
    [
      {
        "id": "LOG-9004",
        "name": "Cetirizine 10mg Tablet",
        "status": "Rejected",
        "timeAgo": "15 min ago"
      },
      {
        "id": "LOG-9003",
        "name": "Amoxicillin 500mg Capsule",
        "status": "Approved",
        "timeAgo": "2 hours ago"
      }
    ]
    ```

---

## 📋 Queue & Medicine Listing Management

### 1. Fetch Next Queue Item
- **Endpoint**: `GET /api/medicines/queue`
- **Responses**:
  - `200 OK`: Returns details of the oldest pending listing.
    ```json
    {
      "medicine": {
        "_id": "NMD-4584",
        "id": "NMD-4584",
        "name": "Ibuprofen 400mg",
        "manufacturer": "BioPharma Labs",
        "category": "Pain Relief",
        "dosage": "400mg tablet",
        "price": "Rs. 45.00",
        "licenceNumber": "IBU-88-B2",
        "expiryDate": "2027-06-30",
        "description": "Anti-inflammatory pain reliever.",
        "status": "pending"
      },
      "progress": {
        "pending": 3,
        "completed": 68
      }
    }
    ```

---

### 2. Approve Medicine
- **Endpoint**: `POST /api/medicines/{medicine_id}/approve`
- **Responses**:
  - `200 OK`: Updates medicine status to `"approved"`, creates log, updates statistics, and returns document.
    ```json
    {
      "message": "Medicine approved successfully.",
      "medicine": {
        "_id": "NMD-4584",
        "status": "approved"
      }
    }
    ```
  - `404 Not Found`: Listing not found, or not pending.

---

### 3. Reject Medicine
- **Endpoint**: `POST /api/medicines/{medicine_id}/reject`
- **Body (`application/json`)**:
  ```json
  {
    "reason": "Regulatory manufacturing licence number is invalid."
  }
  ```
- **Responses**:
  - `200 OK`: Updates medicine status to `"rejected"`, creates log with comments, updates statistics, and returns document.
    ```json
    {
      "message": "Medicine rejected successfully.",
      "medicine": {
        "_id": "NMD-4584",
        "status": "rejected"
      }
    }
    ```
  - `400 Bad Request`: Rejection reason string is empty.
  - `404 Not Found`: Listing not found, or not pending.

---

### 4. Upload/Ingest Listing
- **Endpoint**: `POST /api/medicines/upload`
- **Body (`application/json`)**:
  ```json
  {
    "name": "Metformin 500mg",
    "manufacturer": "GlycoHealth Inc",
    "category": "Diabetes Management",
    "dosage": "500mg tablet",
    "price": "Rs. 18.50",
    "licenceNumber": "MET-99-C10",
    "expiryDate": "2028-03-31",
    "description": "Oral antihyperglycemic agent for type 2 diabetes."
  }
  ```
- **Responses**:
  - `201 Created`: Ingests listing as `"pending"` in queue.
    ```json
    {
      "message": "Medicine uploaded and added to the approval queue.",
      "medicine": {
        "id": "NMD-4585",
        "name": "Metformin 500mg",
        "status": "pending"
      }
    }
    ```
  - `400 Bad Request`: Missing medicine name.

---

## 📜 Audit Log History

### 1. Query Audit Logs
- **Endpoint**: `GET /api/logs`
- **Query Parameters**:
  - `query` (string, default `""`): Search query targeting medicine name, admin name, or rejection reason.
  - `action` (string, default `"all"`): Filter by action (options: `"all"`, `"approved"`, `"rejected"`).
  - `dateRange` (string, default `"30"`): Filter logs from last N days (options: `"1"`, `"7"`, `"30"`, `"all"`).
  - `page` (int, default `1`): Result page.
  - `limit` (int, default `5`): Items per page.
- **Responses**:
  - `200 OK`:
    ```json
    {
      "logs": [
        {
          "id": "LOG-9004",
          "adminId": "USR-2",
          "adminName": "Avenash",
          "medicineName": "Cetirizine 10mg Tablet",
          "action": "Rejected",
          "rejectionReason": "Expiry date mismatch",
          "timestamp": "2026-07-14 13:40"
        }
      ],
      "totalPages": 1,
      "currentPage": 1,
      "totalCount": 1
    }
    ```
