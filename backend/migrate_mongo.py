import os
import json
import re
from pymongo import MongoClient

DB_JSON_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "db.json"))

def extract_id_number(id_str):
    match = re.search(r'\d+', id_str)
    return int(match.group()) if match else 0

def main():
    print("Connecting to MongoDB...")
    client = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017/"))
    db = client.netmeds_db
    
    if not os.path.exists(DB_JSON_PATH):
        print(f"db.json not found at {DB_JSON_PATH}. Skipping migration.")
        return
        
    print(f"Loading data from {DB_JSON_PATH}...")
    with open(DB_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    # 1. Users collection
    if db.users.count_documents({}) == 0:
        print("Migrating users...")
        ids_seen = set()
        for user in data.get("users", []):
            doc = dict(user)
            u_id = user.get("id")
            if u_id in ids_seen:
                continue
            doc["_id"] = u_id
            ids_seen.add(u_id)
            db.users.insert_one(doc)
    else:
        print("Users collection already populated.")

    # Find max ID numbers in original dataset to avoid collision when generating new ones
    max_med_num = 0
    for med in data.get("medicines", []):
        max_med_num = max(max_med_num, extract_id_number(med.get("id", "")))
        
    max_log_num = 0
    for log in data.get("logs", []):
        max_log_num = max(max_log_num, extract_id_number(log.get("id", "")))

    print(f"Max original medicine number: {max_med_num}")
    print(f"Max original log number: {max_log_num}")

    # 2. Medicines collection
    if db.medicines.count_documents({}) == 0:
        print("Migrating medicines...")
        ids_seen = set()
        med_counter = max_med_num + 1
        for med in data.get("medicines", []):
            doc = dict(med)
            med_id = med.get("id")
            if med_id in ids_seen:
                med_id = f"NMD-{med_counter}"
                med_counter += 1
                doc["id"] = med_id
                print(f"Conflict Resolved: assigned unique ID {med_id} to '{med.get('name')}'")
            doc["_id"] = med_id
            ids_seen.add(med_id)
            db.medicines.insert_one(doc)
    else:
        print("Medicines collection already populated.")

    # 3. Logs collection
    if db.logs.count_documents({}) == 0:
        print("Migrating logs...")
        ids_seen = set()
        log_counter = max_log_num + 1
        for log in data.get("logs", []):
            doc = dict(log)
            log_id = log.get("id")
            if log_id in ids_seen:
                log_id = f"LOG-{log_counter}"
                log_counter += 1
                doc["id"] = log_id
                print(f"Conflict Resolved: assigned unique ID {log_id} to log")
            doc["_id"] = log_id
            ids_seen.add(log_id)
            db.logs.insert_one(doc)
    else:
        print("Logs collection already populated.")

    # 4. Stats collection
    if db.stats.count_documents({}) == 0:
        print("Migrating stats...")
        stats = data.get("stats", {})
        doc = dict(stats)
        doc["_id"] = "dashboard_stats"
        db.stats.insert_one(doc)
    else:
        print("Stats collection already populated.")

    print("MongoDB Migration completed successfully!")
    client.close()

if __name__ == "__main__":
    main()
