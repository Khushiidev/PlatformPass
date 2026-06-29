"""Seed initial data: admin user, stations, mock PNRs."""
import os
import uuid
from datetime import datetime, timezone, timedelta

from auth import hash_password
from db import get_db


STATIONS = [
    {"code": "NDLS", "name": "New Delhi", "city": "New Delhi", "state": "Delhi", "platform_fee": 10},
    {"code": "CSTM", "name": "Mumbai CST", "city": "Mumbai", "state": "Maharashtra", "platform_fee": 10},
    {"code": "MAS",  "name": "Chennai Central", "city": "Chennai", "state": "Tamil Nadu", "platform_fee": 10},
    {"code": "HWH",  "name": "Howrah Junction", "city": "Kolkata", "state": "West Bengal", "platform_fee": 10},
    {"code": "SBC",  "name": "KSR Bengaluru", "city": "Bengaluru", "state": "Karnataka", "platform_fee": 10},
    {"code": "PUNE", "name": "Pune Junction", "city": "Pune", "state": "Maharashtra", "platform_fee": 10},
    {"code": "ADI",  "name": "Ahmedabad Junction", "city": "Ahmedabad", "state": "Gujarat", "platform_fee": 10},
    {"code": "JP",   "name": "Jaipur Junction", "city": "Jaipur", "state": "Rajasthan", "platform_fee": 10},
    {"code": "LKO",  "name": "Lucknow NR", "city": "Lucknow", "state": "Uttar Pradesh", "platform_fee": 10},
    {"code": "BCT",  "name": "Mumbai Central", "city": "Mumbai", "state": "Maharashtra", "platform_fee": 10},
]


def _future_date(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).date().isoformat()


MOCK_PNRS = [
    {
        "pnr": "2541678901",
        "train_number": "12951",
        "train_name": "Mumbai Rajdhani Express",
        "from_station": "BCT",
        "to_station": "NDLS",
        "journey_date": _future_date(2),
        "status": "CNF",
        "passengers": [
            {"name": "Arjun Sharma", "age": 34, "gender": "M", "seat": "B1-23"},
            {"name": "Priya Sharma", "age": 31, "gender": "F", "seat": "B1-24"},
        ],
    },
    {
        "pnr": "8841234567",
        "train_number": "12009",
        "train_name": "Shatabdi Express",
        "from_station": "NDLS",
        "to_station": "PUNE",
        "journey_date": _future_date(1),
        "status": "CNF",
        "passengers": [
            {"name": "Rahul Verma", "age": 28, "gender": "M", "seat": "C2-15"},
        ],
    },
    {
        "pnr": "1122334455",
        "train_number": "12245",
        "train_name": "Howrah Duronto Express",
        "from_station": "HWH",
        "to_station": "SBC",
        "journey_date": _future_date(3),
        "status": "CNF",
        "passengers": [
            {"name": "Sneha Iyer", "age": 26, "gender": "F", "seat": "A1-08"},
            {"name": "Karthik Iyer", "age": 29, "gender": "M", "seat": "A1-09"},
        ],
    },
    {
        "pnr": "5566778899",
        "train_number": "12622",
        "train_name": "Tamil Nadu Express",
        "from_station": "MAS",
        "to_station": "NDLS",
        "journey_date": _future_date(4),
        "status": "CNF",
        "passengers": [
            {"name": "Lakshmi Narayan", "age": 58, "gender": "F", "seat": "S5-44"},
        ],
    },
    {
        "pnr": "9988776655",
        "train_number": "12952",
        "train_name": "Mumbai Rajdhani Express",
        "from_station": "NDLS",
        "to_station": "BCT",
        "journey_date": _future_date(2),
        "status": "CNF",
        "passengers": [
            {"name": "Aditya Singh", "age": 40, "gender": "M", "seat": "A2-11"},
            {"name": "Riya Singh", "age": 12, "gender": "F", "seat": "A2-12"},
        ],
    },
    {
        "pnr": "1029384756",
        "train_number": "22691",
        "train_name": "Rajdhani Express",
        "from_station": "SBC",
        "to_station": "NDLS",
        "journey_date": _future_date(5),
        "status": "CNF",
        "passengers": [
            {"name": "Vikram Rao", "age": 45, "gender": "M", "seat": "B2-30"},
        ],
    },
]


async def seed_all():
    db = get_db()

    # 1. Stations
    for s in STATIONS:
        await db.stations.update_one(
            {"code": s["code"]},
            {"$setOnInsert": {"id": str(uuid.uuid4()), **s}},
            upsert=True,
        )

    # 2. Mock PNRs
    for p in MOCK_PNRS:
        await db.mock_pnrs.update_one(
            {"pnr": p["pnr"]},
            {"$setOnInsert": {"id": str(uuid.uuid4()), **p}},
            upsert=True,
        )

    # 3. Admin user
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@platformpass.in")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "PlatformPass Admin",
            "role": "admin",
            "phone": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    # 4. Demo user
    demo_email = "demo@platformpass.in"
    demo = await db.users.find_one({"email": demo_email})
    if demo is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": demo_email,
            "password_hash": hash_password("Demo@123"),
            "name": "Demo User",
            "role": "user",
            "phone": "+91 90000 00000",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
