import os
import jwt
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, status, Cookie, Response, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from database import db

# Configuration
JWT_SECRET = os.getenv("JWT_SECRET", "netmeds-medicine-approval-secret-key-12345")
ALGORITHM = "HS256"
PORT = int(os.getenv("PORT", 3000))

app = FastAPI(title="Netmeds Admin Approval Queue API")

# Setup CORS for development setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handler to automatically clear token cookie on 401 Unauthorized
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    response = JSONResponse(status_code=exc.status_code, content={"error": exc.detail})
    if exc.status_code == 401:
        response.delete_cookie("token")
    return response

# Dependency to check session authentication via JWT
def get_current_user(token: Optional[str] = Cookie(None)):
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token required. Please log in."
        )
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again."
        )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again."
        )

# Dependency to verify user has Admin or Super Admin permissions
def require_admin(user: dict = Depends(get_current_user)):
    role = user.get("role")
    if role not in ["Super Admin", "Admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Admin permissions required."
        )
    return user

# Pydantic schemas for request validation
class LoginRequest(BaseModel):
    email: str
    password: str

class GoogleLoginRequest(BaseModel):
    email: str
    name: str

class RejectionRequest(BaseModel):
    reason: str

class MedicineUploadRequest(BaseModel):
    name: str
    manufacturer: Optional[str] = None
    category: Optional[str] = None
    dosage: Optional[str] = None
    price: Optional[str] = None
    licenceNumber: Optional[str] = None
    expiryDate: Optional[str] = None
    description: Optional[str] = None

# ==========================================
# API ENDPOINTS
# ==========================================

# 1. Login
@app.post("/api/auth/login")
async def login(data: LoginRequest, response: Response):
    email = data.email.strip()
    password = data.password

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required."
        )

    user = db.get_user_by_email(email)
    if not user or not db.verify_password(password, user.get("passwordHash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    # Generate JWT
    token_payload = {
        "id": user.get("id"),
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role"),
        "exp": datetime.utcnow() + timedelta(hours=8)
    }
    
    token = jwt.encode(token_payload, JWT_SECRET, algorithm=ALGORITHM)

    # Clean payload for user response (omit expiration)
    user_response = {
        "id": user.get("id"),
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role")
    }

    # Set Cookie
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=8 * 3600,
        secure=False,  # HTTPS check could be set to True in production
        samesite="lax"
    )

    return {
        "message": "Login successful.",
        "user": user_response
    }

# 1b. Google Login
@app.post("/api/auth/google-login")
async def google_login(data: GoogleLoginRequest, response: Response):
    email = data.email.strip()
    name = data.name

    if not email or not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and name are required."
        )

    # Get or create user in Postgres
    user = db.get_or_create_google_user(email, name)

    # Generate JWT
    token_payload = {
        "id": user.get("id"),
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role"),
        "exp": datetime.utcnow() + timedelta(hours=8)
    }
    
    token = jwt.encode(token_payload, JWT_SECRET, algorithm=ALGORITHM)

    # Set Cookie
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=8 * 3600,
        secure=False,
        samesite="lax"
    )

    return {
        "message": "Login successful via Google.",
        "user": {
            "id": user.get("id"),
            "name": user.get("name"),
            "email": user.get("email"),
            "role": user.get("role")
        }
    }

# 2. Logout
@app.post("/api/auth/logout")
async def logout(response: Response):
    response.delete_cookie("token")
    return {"message": "Logout successful."}

# 3. Get Current User State
@app.get("/api/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    # Clean user payload (omit expiration info)
    user_response = {
        "id": user.get("id"),
        "name": user.get("name"),
        "email": user.get("email"),
        "role": user.get("role")
    }
    return {"user": user_response}

# 4. Dashboard Stats (Admin role required)
@app.get("/api/dashboard/stats")
async def get_stats(user: dict = Depends(require_admin)):
    return db.get_dashboard_stats()

# 5. Dashboard Recent Activities (Admin role required)
@app.get("/api/dashboard/activity")
async def get_activity(user: dict = Depends(require_admin)):
    return db.get_recent_activity()

# 6. Get Next Pending Medicine in the Queue (Admin role required)
@app.get("/api/medicines/queue")
async def get_queue(user: dict = Depends(require_admin)):
    medicine = db.get_next_pending_medicine()
    progress = db.get_queue_progress()
    return {"medicine": medicine, "progress": progress}

# 7. Approve Medicine (Admin role required)
@app.post("/api/medicines/{medicine_id}/approve")
async def approve(medicine_id: str, user: dict = Depends(require_admin)):
    result = db.approve_medicine(medicine_id, user.get("id"))
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pending medicine not found or already reviewed."
        )
    return {
        "message": "Medicine approved successfully.",
        "medicine": result
    }

# 8. Reject Medicine (Admin role required)
@app.post("/api/medicines/{medicine_id}/reject")
async def reject(medicine_id: str, data: RejectionRequest, user: dict = Depends(require_admin)):
    reason = data.reason
    if not reason or reason.strip() == "":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejection reason is required."
        )

    result = db.reject_medicine(medicine_id, user.get("id"), reason)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pending medicine not found or already reviewed."
        )
    return {
        "message": "Medicine rejected successfully.",
        "medicine": result
    }

# 9. Get Audit Logs (Admin role required)
@app.get("/api/logs")
async def get_logs(
    query: str = "",
    action: str = "all",
    dateRange: str = "30",
    page: int = 1,
    limit: int = 5,
    user: dict = Depends(require_admin)
):
    return db.get_audit_logs(query=query, action=action, date_range=dateRange, page=page, limit=limit)

# 10. Upload/Ingest New Medicine into the Queue (Admin role required)
@app.post("/api/medicines/upload", status_code=201)
async def upload(data: MedicineUploadRequest, user: dict = Depends(require_admin)):
    name = data.name
    if not name or name.strip() == "":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Medicine name is required."
        )

    new_med = db.upload_medicine(data.model_dump())
    return {
        "message": "Medicine uploaded and added to the approval queue.",
        "medicine": new_med
    }

# ==========================================
# PRODUCTION SPA STATIC HOSTING
# ==========================================

frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../frontend/dist"))

if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

    @app.get("/{catchall:path}")
    async def serve_react_app(catchall: str):
        # Prevent API routes from matching catch-all
        if catchall.startswith("api"):
            raise HTTPException(status_code=404, detail="API endpoint not found")

        # Check if the requested file exists (e.g. favicon or static assets not in /assets)
        file_path = os.path.join(frontend_dist, catchall)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)

        # Default to index.html for React routing (SPA)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/{catchall:path}")
    async def default_fallback(catchall: str):
        if catchall.startswith("api"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        return {"message": "Netmeds API service active. Frontend build missing."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)
