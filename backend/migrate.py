import os
import json
import psycopg2

DB_JSON_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "db.json"))

def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="postgres",
        user="postgres",
        password="",
        port=5435
    )

def create_tables(cur):
    print("Creating tables if they don't exist...")
    
    # 1. Users table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255),
            role VARCHAR(50) NOT NULL
        );
    """)

    # 2. Medicines table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS medicines (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            manufacturer VARCHAR(255) NOT NULL,
            category VARCHAR(255) NOT NULL,
            dosage VARCHAR(255) NOT NULL,
            price VARCHAR(100) NOT NULL,
            licence_number VARCHAR(100) NOT NULL,
            expiry_date VARCHAR(100) NOT NULL,
            description TEXT NOT NULL,
            status VARCHAR(50) NOT NULL DEFAULT 'pending'
        );
    """)

    # 3. Logs table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS logs (
            id VARCHAR(50) PRIMARY KEY,
            admin_id VARCHAR(50) NOT NULL,
            admin_name VARCHAR(100) NOT NULL,
            medicine_name VARCHAR(255) NOT NULL,
            action VARCHAR(50) NOT NULL,
            rejection_reason VARCHAR(500) NOT NULL,
            timestamp VARCHAR(100) NOT NULL
        );
    """)

    # 4. Stats table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS stats (
            pending INT NOT NULL,
            approved INT NOT NULL,
            rejected INT NOT NULL,
            pending_today INT NOT NULL,
            approved_today INT NOT NULL,
            rejected_today INT NOT NULL
        );
    """)

def migrate_data(cur):
    if not os.path.exists(DB_JSON_PATH):
        print(f"db.json not found at {DB_JSON_PATH}. Skipping data migration.")
        return

    print(f"Reading data from {DB_JSON_PATH}...")
    with open(DB_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    # 1. Migrate Users
    cur.execute("SELECT COUNT(*) FROM users;")
    if cur.fetchone()[0] == 0:
        print("Migrating users...")
        for user in data.get("users", []):
            cur.execute("""
                INSERT INTO users (id, name, email, password_hash, role)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (email) DO NOTHING;
            """, (
                user.get("id"),
                user.get("name"),
                user.get("email"),
                user.get("passwordHash"),
                user.get("role")
            ))
    else:
        print("Users table already populated.")

    # 2. Migrate Medicines
    cur.execute("SELECT COUNT(*) FROM medicines;")
    if cur.fetchone()[0] == 0:
        print("Migrating medicines...")
        for med in data.get("medicines", []):
            cur.execute("""
                INSERT INTO medicines (id, name, manufacturer, category, dosage, price, licence_number, expiry_date, description, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO NOTHING;
            """, (
                med.get("id"),
                med.get("name"),
                med.get("manufacturer"),
                med.get("category"),
                med.get("dosage"),
                med.get("price"),
                med.get("licenceNumber"),
                med.get("expiryDate"),
                med.get("description"),
                med.get("status")
            ))
    else:
        print("Medicines table already populated.")

    # 3. Migrate Logs
    cur.execute("SELECT COUNT(*) FROM logs;")
    if cur.fetchone()[0] == 0:
        print("Migrating logs...")
        for log in data.get("logs", []):
            cur.execute("""
                INSERT INTO logs (id, admin_id, admin_name, medicine_name, action, rejection_reason, timestamp)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO NOTHING;
            """, (
                log.get("id"),
                log.get("adminId"),
                log.get("adminName"),
                log.get("medicineName"),
                log.get("action"),
                log.get("rejectionReason"),
                log.get("timestamp")
            ))
    else:
        print("Logs table already populated.")

    # 4. Migrate Stats
    cur.execute("SELECT COUNT(*) FROM stats;")
    if cur.fetchone()[0] == 0:
        print("Migrating stats...")
        stats = data.get("stats", {})
        cur.execute("""
            INSERT INTO stats (pending, approved, rejected, pending_today, approved_today, rejected_today)
            VALUES (%s, %s, %s, %s, %s, %s);
        """, (
            stats.get("pending", 0),
            stats.get("approved", 0),
            stats.get("rejected", 0),
            stats.get("pendingToday", 0),
            stats.get("approvedToday", 0),
            stats.get("rejectedToday", 0)
        ))
    else:
        print("Stats table already populated.")

def main():
    conn = None
    try:
        conn = get_db_connection()
        conn.autocommit = False
        cur = conn.cursor()
        
        create_tables(cur)
        migrate_data(cur)
        
        conn.commit()
        print("Migration completed successfully!")
        cur.close()
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"Migration failed: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    main()
