import json
import bcrypt
import os

# Hash helper
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def main():
    print("Hashing passwords...")
    super_admin_hash = hash_password("SuperAdmin123!")
    admin_hash = hash_password("Admin123!")
    visitor_hash = hash_password("Visitor123!")

    # Users
    users = [
        {
            "id": "USR-1",
            "name": "Sai Pragadesh",
            "email": "sai.pragadesh@netmeds.com",
            "passwordHash": super_admin_hash,
            "role": "Super Admin"
        },
        {
            "id": "USR-2",
            "name": "Avenash",
            "email": "admin@netmeds.com",
            "passwordHash": admin_hash,
            "role": "Admin"
        },
        {
            "id": "USR-3",
            "name": "Visitor Account",
            "email": "visitor@netmeds.com",
            "passwordHash": visitor_hash,
            "role": "Visitor"
        }
    ]

    # Medicines (Let's seed exactly 5 medicines to match database.py expectations)
    medicines = [
        {
            "id": "NMD-4583",
            "name": "Paracetamol 500mg Tablet",
            "manufacturer": "MedCare Laboratories",
            "category": "Pain Relief / Fever",
            "dosage": "500mg tablet",
            "price": "Rs. 28.00",
            "licenceNumber": "PCM-24-A118",
            "expiryDate": "2026-12-31",
            "description": "Standard over-the-counter pain relief and antipyretic medication.",
            "status": "pending"
        },
        {
            "id": "NMD-4584",
            "name": "Amoxicillin 250mg Capsule",
            "manufacturer": "BioPharma Industries",
            "category": "Antibiotic",
            "dosage": "250mg capsule",
            "price": "Rs. 45.50",
            "licenceNumber": "AMX-23-B245",
            "expiryDate": "2025-10-15",
            "description": "Broad-spectrum penicillin antibiotic used to treat bacterial infections.",
            "status": "pending"
        },
        {
            "id": "NMD-4585",
            "name": "Atorvastatin 10mg Tablet",
            "manufacturer": "CardioHealth Corp",
            "category": "Cardiovascular / Cholesterol",
            "dosage": "10mg tablet",
            "price": "Rs. 110.00",
            "licenceNumber": "ATV-22-C890",
            "expiryDate": "2027-04-30",
            "description": "Statins prescription medication to lower cholesterol levels and reduce risk of cardiovascular events.",
            "status": "pending"
        },
        {
            "id": "NMD-4586",
            "name": "Cetirizine 10mg Tablet",
            "manufacturer": "AllergyCare Ltd",
            "category": "Antihistamine",
            "dosage": "10mg tablet",
            "price": "Rs. 15.00",
            "licenceNumber": "CTR-24-D112",
            "expiryDate": "2026-06-30",
            "description": "Non-drowsy antihistamine for allergy symptom relief.",
            "status": "approved"
        },
        {
            "id": "NMD-4587",
            "name": "Metformin 500mg Tablet",
            "manufacturer": "DiaPharma",
            "category": "Diabetes Management",
            "dosage": "500mg tablet",
            "price": "Rs. 32.00",
            "licenceNumber": "MTF-23-E554",
            "expiryDate": "2024-05-12",
            "description": "Oral diabetes medicine that helps control blood sugar levels for Type 2 diabetes patients.",
            "status": "rejected"
        }
    ]

    # Logs
    logs = [
        {
            "id": "LOG-9001",
            "adminId": "USR-1",
            "adminName": "Sai Pragadesh",
            "medicineName": "Cetirizine 10mg Tablet",
            "action": "Approved",
            "rejectionReason": "-",
            "timestamp": "2026-07-20 10:15"
        },
        {
            "id": "LOG-9002",
            "adminId": "USR-1",
            "adminName": "Sai Pragadesh",
            "medicineName": "Metformin 500mg Tablet",
            "action": "Rejected",
            "rejectionReason": "Licence number expired",
            "timestamp": "2026-07-20 10:20"
        }
    ]

    # Stats
    stats = {
        "pending": 3,
        "approved": 120,
        "rejected": 5,
        "pendingToday": 0,
        "approvedToday": 0,
        "rejectedToday": 0
    }

    db_data = {
        "users": users,
        "medicines": medicines,
        "logs": logs,
        "stats": stats
    }

    db_json_path = os.path.join(os.path.dirname(__file__), "db.json")
    print(f"Writing database to {db_json_path}...")
    with open(db_json_path, "w", encoding="utf-8") as f:
        json.dump(db_data, f, indent=2)

    print("Success!")

if __name__ == "__main__":
    main()
