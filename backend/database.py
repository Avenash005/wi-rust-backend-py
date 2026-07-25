import os
import re
from datetime import datetime
from pymongo import MongoClient

class Database:
    def __init__(self):
        mongo_uri = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI") or "mongodb://localhost:27017/"
        self.client = MongoClient(mongo_uri)
        self.db = self.client.netmeds_db

    # Authentication
    def get_user_by_email(self, email: str):
        try:
            user = self.db.users.find_one({"email": {"$regex": f"^{re.escape(email.strip())}$", "$options": "i"}})
            if user:
                user["id"] = user.get("_id")
                return user
            return None
        except Exception as e:
            print(f"Error getting user by email: {e}")
            return None

    def get_user_by_id(self, user_id: str):
        try:
            user = self.db.users.find_one({"_id": user_id})
            if user:
                user["id"] = user.get("_id")
                return user
            return None
        except Exception as e:
            print(f"Error getting user by ID: {e}")
            return None

    def verify_password(self, plain_password: str, password_hash: str) -> bool:
        if not password_hash:
            return False
        import bcrypt
        try:
            return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))
        except Exception:
            return False

    # Stats
    def get_dashboard_stats(self):
        try:
            stats = self.db.stats.find_one({"_id": "dashboard_stats"})
            if stats:
                return {
                    "pending": stats.get("pending", 0),
                    "approved": stats.get("approved", 0),
                    "rejected": stats.get("rejected", 0),
                    "pendingToday": stats.get("pendingToday", 0),
                    "approvedToday": stats.get("approvedToday", 0),
                    "rejectedToday": stats.get("rejectedToday", 0)
                }
            return {
                "pending": 0, "approved": 0, "rejected": 0,
                "pendingToday": 0, "approvedToday": 0, "rejectedToday": 0
            }
        except Exception as e:
            print(f"Error getting dashboard stats: {e}")
            return {}

    # Recent Activity (latest 4 items)
    def get_recent_activity(self):
        try:
            # Query latest 4 logs sorted by timestamp or ID descending
            cursor = self.db.logs.find().sort("_id", -1).limit(4)
            result = []
            for log in cursor:
                result.append({
                    "id": log.get("_id"),
                    "name": log.get("medicineName"),
                    "status": log.get("action"),
                    "timeAgo": self.calculate_time_ago(log.get("timestamp"))
                })
            return result
        except Exception as e:
            print(f"Error getting recent activity: {e}")
            return []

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
        try:
            med = self.db.medicines.find_one({"status": "pending"}, sort=[("_id", 1)])
            if med:
                return {
                    "id": med.get("_id"),
                    "name": med.get("name"),
                    "manufacturer": med.get("manufacturer"),
                    "category": med.get("category"),
                    "dosage": med.get("dosage"),
                    "price": med.get("price"),
                    "licenceNumber": med.get("licenceNumber"),
                    "expiryDate": med.get("expiryDate"),
                    "description": med.get("description"),
                    "status": med.get("status")
                }
            return None
        except Exception as e:
            print(f"Error getting next pending medicine: {e}")
            return None

    def get_queue_progress(self):
        try:
            total_meds_count = self.db.medicines.count_documents({})
            stats = self.db.stats.find_one({"_id": "dashboard_stats"})
            pending = stats.get("pending", 0) if stats else 0

            # Default seed database has 5 medicines
            total = 128 + (total_meds_count - 5)
            reviewed = total - pending
            return {
                "reviewed": max(0, reviewed),
                "total": total
            }
        except Exception as e:
            print(f"Error getting queue progress: {e}")
            return {"reviewed": 0, "total": 128}

    # Approve medicine
    def approve_medicine(self, medicine_id: str, admin_id: str):
        try:
            # Check medicine status
            med = self.db.medicines.find_one({"_id": medicine_id})
            if not med or med.get("status") != "pending":
                return None
            
            med_name = med.get("name")

            admin = self.get_user_by_id(admin_id)
            admin_name = admin.get("name") if admin else "System"

            # Update status
            self.db.medicines.update_one({"_id": medicine_id}, {"$set": {"status": "approved"}})

            # Update stats
            stats = self.db.stats.find_one({"_id": "dashboard_stats"})
            new_pending = max(0, stats.get("pending", 0) - 1) if stats else 0
            self.db.stats.update_one(
                {"_id": "dashboard_stats"},
                {"$set": {"pending": new_pending}, "$inc": {"approved": 1, "approvedToday": 1}}
            )

            # Generate unique log ID
            max_log = self.db.logs.find_one({}, sort=[("_id", -1)])
            if max_log:
                match = re.search(r'\d+', max_log["_id"])
                max_num = int(match.group()) if match else 9003
                log_id = f"LOG-{max_num + 1}"
            else:
                log_id = "LOG-9004"

            now_str = self.get_formatted_timestamp()

            # Insert log
            self.db.logs.insert_one({
                "_id": log_id,
                "id": log_id,
                "adminId": admin_id,
                "adminName": admin_name,
                "medicineName": med_name,
                "action": "Approved",
                "rejectionReason": "-",
                "timestamp": now_str
            })

            return {
                "id": medicine_id,
                "name": med_name,
                "status": "approved"
            }
        except Exception as e:
            print(f"Error approving medicine: {e}")
            raise e

    # Reject medicine
    def reject_medicine(self, medicine_id: str, admin_id: str, reason: str):
        try:
            # Check medicine status
            med = self.db.medicines.find_one({"_id": medicine_id})
            if not med or med.get("status") != "pending":
                return None
            
            med_name = med.get("name")

            admin = self.get_user_by_id(admin_id)
            admin_name = admin.get("name") if admin else "System"

            # Update status
            self.db.medicines.update_one({"_id": medicine_id}, {"$set": {"status": "rejected"}})

            # Update stats
            stats = self.db.stats.find_one({"_id": "dashboard_stats"})
            new_pending = max(0, stats.get("pending", 0) - 1) if stats else 0
            self.db.stats.update_one(
                {"_id": "dashboard_stats"},
                {"$set": {"pending": new_pending}, "$inc": {"rejected": 1, "rejectedToday": 1}}
            )

            # Generate unique log ID
            max_log = self.db.logs.find_one({}, sort=[("_id", -1)])
            if max_log:
                match = re.search(r'\d+', max_log["_id"])
                max_num = int(match.group()) if match else 9003
                log_id = f"LOG-{max_num + 1}"
            else:
                log_id = "LOG-9004"

            now_str = self.get_formatted_timestamp()

            # Insert log
            self.db.logs.insert_one({
                "_id": log_id,
                "id": log_id,
                "adminId": admin_id,
                "adminName": admin_name,
                "medicineName": med_name,
                "action": "Rejected",
                "rejectionReason": reason or "Unspecified",
                "timestamp": now_str
            })

            return {
                "id": medicine_id,
                "name": med_name,
                "status": "rejected",
                "rejectionReason": reason
            }
        except Exception as e:
            print(f"Error rejecting medicine: {e}")
            raise e

    # Get Audit Logs (with search, filter, pagination)
    def get_audit_logs(self, query: str = "", action: str = "all", date_range: str = "30", page: int = 1, limit: int = 5):
        try:
            filter_dict = {}

            # Filter by action
            if action != "all":
                filter_dict["action"] = action.capitalize()

            # Filter by text search
            if query:
                regex_query = {"$regex": re.escape(query), "$options": "i"}
                filter_dict["$or"] = [
                    {"_id": regex_query},
                    {"adminName": regex_query},
                    {"medicineName": regex_query},
                    {"rejectionReason": regex_query}
                ]

            total_items = self.db.logs.count_documents(filter_dict)

            # Query results
            cursor = self.db.logs.find(filter_dict).sort("_id", -1).skip((page - 1) * limit).limit(limit)

            logs_list = []
            for doc in cursor:
                logs_list.append({
                    "id": doc.get("_id"),
                    "adminId": doc.get("adminId"),
                    "adminName": doc.get("adminName"),
                    "medicineName": doc.get("medicineName"),
                    "action": doc.get("action"),
                    "rejectionReason": doc.get("rejectionReason"),
                    "timestamp": doc.get("timestamp")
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
        except Exception as e:
            print(f"Error getting audit logs: {e}")
            return {"logs": [], "pagination": {"totalItems": 0, "totalPages": 1, "currentPage": 1, "limit": limit}}

    # Upload new medicine
    def upload_medicine(self, medicine_data: dict):
        try:
            # Generate unique medicine ID
            max_med = self.db.medicines.find_one({}, sort=[("_id", -1)])
            if max_med:
                match = re.search(r'\d+', max_med["_id"])
                max_num = int(match.group()) if match else 4587
                med_id = f"NMD-{max_num + 1}"
            else:
                med_id = "NMD-4589"

            new_med = {
                "_id": med_id,
                "id": med_id,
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

            self.db.medicines.insert_one(new_med)

            # Update stats
            self.db.stats.update_one(
                {"_id": "dashboard_stats"},
                {"$inc": {"pending": 1, "pendingToday": 1}}
            )

            return new_med
        except Exception as e:
            print(f"Error uploading medicine: {e}")
            raise e

    # Utility helpers
    def get_formatted_timestamp(self) -> str:
        now = datetime.now()
        return now.strftime("%Y-%m-%d %H:%M")

db = Database()
