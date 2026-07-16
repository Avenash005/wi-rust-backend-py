# System Architecture Reference

This document explains the high-level architecture, component hierarchies, and data flows of the **Netmeds Admin Medicine Approval Portal**.

---

## 🏗️ High-Level Architecture

The portal is built on a modern client-server Single Page Application (SPA) architecture:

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

- **Frontend (SPA)**: Built using React and Vite. It communicates asynchronously with the backend API.
- **Backend Service**: Built using Python and FastAPI. It provides REST endpoints for operations, authentication, queue processing, and audit logs. In production environments, it also hosts and serves the compiled React static bundle.
- **Database**: Local or cloud MongoDB instance managing collections for users, listings, statistics, and audit logging.

---

## 🔒 Security & Session Flow

The system employs a stateless JSON Web Token (JWT) workflow:

1. **Authentication**: User logs in manually (using email/password) or via Google SSO.
2. **Session Persistence**: Upon successful authentication, the server generates a JWT containing user details (`id`, `name`, `email`, `role`) and signs it. This token is stored in an `HTTP-Only`, `SameSite=Lax` cookie named `token`.
3. **Authorization Layer**: Every restricted endpoint relies on a `require_admin` FastAPI dependency:
   - It reads and decodes the JWT from the cookie.
   - If missing, invalid, or expired, a `401 Unauthorized` is returned, clearing the cookie automatically.
   - If valid, it verifies the role is `Super Admin` or `Admin`. If the user is a `Visitor`, a `403 Forbidden` is thrown, prompting the frontend to lock screen with the Access Denied view.

---

## 📁 React Component Architecture

The frontend React application follows a flat components scheme managed by a central application state manager [App.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/App.jsx).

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

### Main Components and Responsibilities

- **[App.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/App.jsx)**: Maintains global states: `currentView`, `user` (profile & role), `loading` overlay, and standard API fetch utilities.
- **[Sidebar.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/Sidebar.jsx)**: Left-side navigation layout. Adapts links based on the authenticated user's role (visitors see no sidebar).
- **[Header.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/Header.jsx)**: Displays current user information, status, and logout control triggers.
- **[DashboardView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/DashboardView.jsx)**: Shows system overview stats, daily counters, and recent activity logs.
- **[QueueView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/QueueView.jsx)**: Active listing review interface. Displays full details of the next pending item. Includes buttons to approve or trigger rejection.
- **[LogsView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/LogsView.jsx)**: A paginated audit log list featuring full-text search, action type filters, and detail popups.
- **[UploadForm.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/UploadForm.jsx)**: Listing upload form, validation checks, and submission endpoints integration.
- **[SettingsView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/SettingsView.jsx)**: Full control panel for security logs, user credential updates, API configurations, and key management.
- **[LoginView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/LoginView.jsx)**: Seamless authorization screen offering credentials form login and mocked Google SSO logins.
- **[DeniedView.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/DeniedView.jsx)**: Splash overlay triggered by 403 HTTP status indicating missing permissions for the current account.
- **[ModalRejection.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/ModalRejection.jsx)**: Floating modal window forcing the admin to specify a rejection reason.
- **[OverlaySuccess.jsx](file:///d:/wi%20rust%20backend%20py/frontend/src/components/OverlaySuccess.jsx)**: Interactive animated success banner displayed after queue decisions or database actions.
