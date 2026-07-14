# MongoDB Data Schema

This document details the schema definitions, field types, and document structures for the collections in the **Netmeds Admin Approval Portal** MongoDB database (`netmeds_db`).

---

## ⚙️ Configuration & Connection
- **Default Database**: `netmeds_db`
- **Connection URI**: Loaded from `.env` via `MONGO_URI` (defaults to `mongodb://localhost:27017/`)
- **Driver**: `pymongo` (Python)

---

## 📁 Collections

### 1. `users`
Stores user accounts for manual sign-in authentication and role-based views.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `String` | Unique user identifier (e.g. `"USR-1"`) |
| `id` | `String` | Alias of `_id` for frontend backward-compatibility |
| `name` | `String` | Full name of the user |
| `email` | `String` | Login email address (unique, verified via insensitive regex) |
| `passwordHash` | `String` | Bcrypt-hashed password string |
| `role` | `String` | Permissions role (options: `"Super Admin"`, `"Admin"`, `"Visitor"`) |

#### Sample Document:
```json
{
  "_id": "USR-1",
  "id": "USR-1",
  "name": "Sai Pragadesh",
  "email": "saipragadesh@netmeds.com",
  "passwordHash": "$2b$12$K7v19Kz5iF...[hash]...",
  "role": "Super Admin"
}
```

---

### 2. `medicines`
Stores medicine listings submitted by operations teams and pending review.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `String` | Unique medicine ID (sequential prefix `NMD-XXXX`) |
| `id` | `String` | Alias of `_id` for frontend backward-compatibility |
| `name` | `String` | Scientific/brand name of the medicine |
| `manufacturer` | `String` | Manufacturing laboratory name |
| `category` | `String` | Medicine therapeutic class/category |
| `dosage` | `String` | Dosage details (e.g. `"500mg tablet"`) |
| `price` | `String` | Listing price display text (e.g. `"Rs. 28.00"`) |
| `licenceNumber` | `String` | Regulatory manufacturing licence code |
| `expiryDate` | `String` | Expiration date (formatted as `"YYYY-MM-DD"`) |
| `description` | `String` | Clinical details and usage instruction notes |
| `status` | `String` | Review status (options: `"pending"`, `"approved"`, `"rejected"`) |

#### Sample Document:
```json
{
  "_id": "NMD-4583",
  "id": "NMD-4583",
  "name": "Paracetamol 500mg Tablet",
  "manufacturer": "MedCare Laboratories",
  "category": "Pain Relief / Fever",
  "dosage": "500mg tablet",
  "price": "Rs. 28.00",
  "licenceNumber": "PCM-24-A118",
  "expiryDate": "2026-12-31",
  "description": "Standard over-the-counter pain relief and antipyretic medication.",
  "status": "approved"
}
```

---

### 3. `logs`
Stores the paginated audit logs of listing decisions made by administrators.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `String` | Unique log entry ID (sequential prefix `LOG-XXXX`) |
| `id` | `String` | Alias of `_id` for frontend backward-compatibility |
| `adminId` | `String` | User ID of the administrator who made the decision |
| `adminName` | `String` | Full name of the administrator |
| `medicineName` | `String` | Name of the medicine listing reviewed |
| `action` | `String` | Decision taken (options: `"Approved"`, `"Rejected"`) |
| `rejectionReason` | `String` | Reason text for rejected listings, or `"-"` if approved |
| `timestamp` | `String` | Event timestamp (formatted as `"YYYY-MM-DD HH:MM"`) |

#### Sample Document:
```json
{
  "_id": "LOG-9004",
  "id": "LOG-9004",
  "adminId": "USR-2",
  "adminName": "Avenash",
  "medicineName": "Cetirizine 10mg Tablet",
  "action": "Rejected",
  "rejectionReason": "Expiry date mismatch",
  "timestamp": "2026-07-14 13:40"
}
```

---

### 4. `stats`
Maintains running counters for the admin dashboard.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | `String` | Fixed ID `"dashboard_stats"` |
| `pending` | `Int` | Total pending listings in the queue |
| `approved` | `Int` | Cumulative approved listings |
| `rejected` | `Int` | Cumulative rejected listings |
| `pendingToday` | `Int` | Listings added today |
| `approvedToday` | `Int` | Reviews approved today |
| `rejectedToday` | `Int` | Reviews rejected today |

#### Sample Document:
```json
{
  "_id": "dashboard_stats",
  "pending": 4,
  "approved": 64,
  "rejected": 4,
  "pendingToday": 0,
  "approvedToday": 1,
  "rejectedToday": 1
}
```
