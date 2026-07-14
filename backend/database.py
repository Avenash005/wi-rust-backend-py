import os
import psycopg2
import bcrypt
from datetime import datetime

class Database:
    def get_conn(self):
        return psycopg2.connect(
            host="localhost",
            database="postgres",
            user="postgres",
            password="",
            port=5435
        )

    # Authentication
    def get_user_by_email(self, email: str):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            cur.execute(
                "SELECT id, name, email, password_hash, role FROM users WHERE LOWER(email) = LOWER(%s);",
                (email.strip(),)
            )
            row = cur.fetchone()
            if row:
                return {
                    "id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "passwordHash": row[3],
                    "role": row[4]
                }
            return None
        finally:
            cur.close()
            conn.close()

    def get_user_by_id(self, user_id: str):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            cur.execute(
                "SELECT id, name, email, password_hash, role FROM users WHERE id = %s;",
                (user_id,)
            )
            row = cur.fetchone()
            if row:
                return {
                    "id": row[0],
                    "name": row[1],
                    "email": row[2],
                    "passwordHash": row[3],
                    "role": row[4]
                }
            return None
        finally:
            cur.close()
            conn.close()

    def verify_password(self, plain_password: str, password_hash: str) -> bool:
        if not password_hash:
            return False
        try:
            return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))
        except Exception:
            return False

    def get_or_create_google_user(self, email: str, name: str):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            user = self.get_user_by_email(email)
            if user:
                return user

            # Create new Google user (default to Admin role)
            cur.execute("SELECT COUNT(*) FROM users;")
            count = cur.fetchone()[0]
            new_id = f"ADM-{100 + count}"

            cur.execute(
                "INSERT INTO users (id, name, email, password_hash, role) VALUES (%s, %s, %s, %s, %s) RETURNING id, name, email, role;",
                (new_id, name, email.strip().lower(), None, "Admin")
            )
            conn.commit()
            
            return {
                "id": new_id,
                "name": name,
                "email": email.strip().lower(),
                "passwordHash": None,
                "role": "Admin"
            }
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cur.close()
            conn.close()

    # Stats
    def get_dashboard_stats(self):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            cur.execute("SELECT pending, approved, rejected, pending_today, approved_today, rejected_today FROM stats LIMIT 1;")
            row = cur.fetchone()
            if row:
                return {
                    "pending": row[0],
                    "approved": row[1],
                    "rejected": row[2],
                    "pendingToday": row[3],
                    "approvedToday": row[4],
                    "rejectedToday": row[5]
                }
            return {
                "pending": 0, "approved": 0, "rejected": 0,
                "pendingToday": 0, "approvedToday": 0, "rejectedToday": 0
            }
        finally:
            cur.close()
            conn.close()

    # Recent Activity (latest 4 items)
    def get_recent_activity(self):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            # Get latest 4 logs ordered by timestamp/id desc
            cur.execute("SELECT id, medicine_name, action, timestamp FROM logs ORDER BY id DESC LIMIT 4;")
            rows = cur.fetchall()
            
            result = []
            for row in rows:
                result.append({
                    "id": row[0],
                    "name": row[1],
                    "status": row[2],
                    "timeAgo": self.calculate_time_ago(row[3])
                })
            return result
        finally:
            cur.close()
            conn.close()

    def calculate_time_ago(self, timestamp_str: str) -> str:
        try:
            log_date = datetime.strptime(timestamp_str, "%Y-%m-%d %H:%M")
            now = datetime.now()
            diff = now - log_date
            diff_mins = int(diff.total_seconds() / 60)
            
            if diff_mins < 1:
                return "Just now"
            if diff_mins < 60:
                return f"{diff_mins} min ago"
            
            diff_hours = diff_mins // 60
            if diff_hours < 24:
                return f"{diff_hours} hours ago"
            
            return timestamp_str.split(" ")[0]
        except Exception:
            return timestamp_str

    # Medicine Queue
    def get_next_pending_medicine(self):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            cur.execute("""
                SELECT id, name, manufacturer, category, dosage, price, licence_number, expiry_date, description, status 
                FROM medicines 
                WHERE status = 'pending' 
                ORDER BY id ASC 
                LIMIT 1;
            """)
            row = cur.fetchone()
            if row:
                return {
                    "id": row[0],
                    "name": row[1],
                    "manufacturer": row[2],
                    "category": row[3],
                    "dosage": row[4],
                    "price": row[5],
                    "licenceNumber": row[6],
                    "expiryDate": row[7],
                    "description": row[8],
                    "status": row[9]
                }
            return None
        finally:
            cur.close()
            conn.close()

    def get_queue_progress(self):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            cur.execute("SELECT COUNT(*) FROM medicines;")
            total_meds_count = cur.fetchone()[0]

            cur.execute("SELECT pending FROM stats LIMIT 1;")
            pending_row = cur.fetchone()
            pending = pending_row[0] if pending_row else 0

            # Mock standard queue progress starting at 34 / 128 reviewed
            # If pending decreases from 128, the reviewed increases
            # Default data has 5 medicines
            total = 128 + (total_meds_count - 5)
            reviewed = total - pending
            return {
                "reviewed": max(0, reviewed),
                "total": total
            }
        finally:
            cur.close()
            conn.close()

    # Approve medicine
    def approve_medicine(self, medicine_id: str, admin_id: str):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            # Check medicine status
            cur.execute("SELECT name, status FROM medicines WHERE id = %s;", (medicine_id,))
            row = cur.fetchone()
            if not row or row[1] != "pending":
                return None
            
            med_name = row[0]

            admin = self.get_user_by_id(admin_id)
            admin_name = admin.get("name") if admin else "System"

            # Update status
            cur.execute("UPDATE medicines SET status = 'approved' WHERE id = %s;", (medicine_id,))

            # Update stats
            cur.execute("""
                UPDATE stats 
                SET pending = GREATEST(0, pending - 1), 
                    approved = approved + 1, 
                    approved_today = approved_today + 1;
            """)

            # Get logs count for generating log ID
            cur.execute("SELECT COUNT(*) FROM logs;")
            count = cur.fetchone()[0]
            log_id = f"LOG-{9001 + count - 5}"
            now_str = self.get_formatted_timestamp()

            # Insert log
            cur.execute("""
                INSERT INTO logs (id, admin_id, admin_name, medicine_name, action, rejection_reason, timestamp)
                VALUES (%s, %s, %s, %s, %s, %s, %s);
            """, (log_id, admin_id, admin_name, med_name, "Approved", "-", now_str))

            conn.commit()
            
            return {
                "id": medicine_id,
                "name": med_name,
                "status": "approved"
            }
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cur.close()
            conn.close()

    # Reject medicine
    def reject_medicine(self, medicine_id: str, admin_id: str, reason: str):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            # Check medicine status
            cur.execute("SELECT name, status FROM medicines WHERE id = %s;", (medicine_id,))
            row = cur.fetchone()
            if not row or row[1] != "pending":
                return None
            
            med_name = row[0]

            admin = self.get_user_by_id(admin_id)
            admin_name = admin.get("name") if admin else "System"

            # Update status
            cur.execute("UPDATE medicines SET status = 'rejected' WHERE id = %s;", (medicine_id,))

            # Update stats
            cur.execute("""
                UPDATE stats 
                SET pending = GREATEST(0, pending - 1), 
                    rejected = rejected + 1, 
                    rejected_today = rejected_today + 1;
            """)

            # Get logs count for generating log ID
            cur.execute("SELECT COUNT(*) FROM logs;")
            count = cur.fetchone()[0]
            log_id = f"LOG-{9001 + count - 5}"
            now_str = self.get_formatted_timestamp()

            # Insert log
            cur.execute("""
                INSERT INTO logs (id, admin_id, admin_name, medicine_name, action, rejection_reason, timestamp)
                VALUES (%s, %s, %s, %s, %s, %s, %s);
            """, (log_id, admin_id, admin_name, med_name, "Rejected", reason or "Unspecified", now_str))

            conn.commit()
            
            return {
                "id": medicine_id,
                "name": med_name,
                "status": "rejected",
                "rejectionReason": reason
            }
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cur.close()
            conn.close()

    # Get Audit Logs (with search, filter, pagination)
    def get_audit_logs(self, query: str = "", action: str = "all", date_range: str = "30", page: int = 1, limit: int = 5):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            sql_filters = []
            params = []

            # Filter by action
            if action != "all":
                sql_filters.append("action = %s")
                params.append(action.capitalize())

            # Filter by text search
            if query:
                sql_filters.append("(id ILIKE %s OR admin_name ILIKE %s OR medicine_name ILIKE %s OR rejection_reason ILIKE %s)")
                q_param = f"%{query}%"
                params.extend([q_param, q_param, q_param, q_param])

            filter_clause = ""
            if sql_filters:
                filter_clause = "WHERE " + " AND ".join(sql_filters)

            # Count query
            count_query = f"SELECT COUNT(*) FROM logs {filter_clause};"
            cur.execute(count_query, params)
            total_items = cur.fetchone()[0]

            # Results query
            limit_val = limit
            offset_val = (page - 1) * limit
            
            results_query = f"""
                SELECT id, admin_id, admin_name, medicine_name, action, rejection_reason, timestamp 
                FROM logs 
                {filter_clause} 
                ORDER BY id DESC 
                LIMIT %s OFFSET %s;
            """
            
            cur.execute(results_query, params + [limit_val, offset_val])
            rows = cur.fetchall()

            logs_list = []
            for row in rows:
                logs_list.append({
                    "id": row[0],
                    "adminId": row[1],
                    "adminName": row[2],
                    "medicineName": row[3],
                    "action": row[4],
                    "rejectionReason": row[5],
                    "timestamp": row[6]
                })

            total_pages = (total_items + limit - 1) // limit if limit > 0 else 1

            return {
                "logs": logs_list,
                "pagination": {
                    "totalItems": total_items,
                    "totalPages": total_pages,
                    "currentPage": page,
                    "limit": limit
                }
            }
        finally:
            cur.close()
            conn.close()

    # Upload new medicine
    def upload_medicine(self, medicine_data: dict):
        conn = self.get_conn()
        cur = conn.cursor()
        try:
            # Auto-generate ID
            cur.execute("SELECT COUNT(*) FROM medicines;")
            count = cur.fetchone()[0]
            next_num = 4583 + count - 5
            medicine_id = f"NMD-{next_num}"

            new_med = {
                "id": medicine_id,
                "name": medicine_data.get("name"),
                "manufacturer": medicine_data.get("manufacturer") or "Unknown Manufacturer",
                "category": medicine_data.get("category") or "General",
                "dosage": medicine_data.get("dosage") or "Not specified",
                "price": medicine_data.get("price") or "Rs. 0.00",
                "licenceNumber": medicine_data.get("licenceNumber") or "N/A",
                "expiryDate": medicine_data.get("expiryDate") or "N/A",
                "description": medicine_data.get("description") or "No description provided.",
                "status": "pending"
            }

            cur.execute("""
                INSERT INTO medicines (id, name, manufacturer, category, dosage, price, licence_number, expiry_date, description, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'pending');
            """, (
                new_med["id"],
                new_med["name"],
                new_med["manufacturer"],
                new_med["category"],
                new_med["dosage"],
                new_med["price"],
                new_med["licenceNumber"],
                new_med["expiryDate"],
                new_med["description"]
            ))

            # Update stats
            cur.execute("""
                UPDATE stats 
                SET pending = pending + 1, 
                    pending_today = pending_today + 1;
            """)

            conn.commit()
            return new_med
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cur.close()
            conn.close()

    # Utility helpers
    def get_formatted_timestamp(self) -> str:
        now = datetime.now()
        return now.strftime("%Y-%m-%d %H:%M")

db = Database()
