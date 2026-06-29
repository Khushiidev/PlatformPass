"""Admin + analytics routes."""
from datetime import datetime, timezone, timedelta
from collections import Counter, defaultdict
from fastapi import APIRouter, Depends

from auth import require_admin
from db import get_db

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
async def stats(_admin: dict = Depends(require_admin)):
    db = get_db()
    total_users = await db.users.count_documents({})
    total_tickets = await db.tickets.count_documents({})
    active = await db.tickets.count_documents({"status": "active"})
    used = await db.tickets.count_documents({"status": "used"})
    pending = await db.tickets.count_documents({"status": "pending_payment"})
    payments = await db.payments.find({"status": "success"}, {"_id": 0, "amount": 1, "created_at": 1}).to_list(5000)
    total_revenue = sum(p.get("amount", 0) for p in payments)

    # Per-day revenue (last 14 days)
    today = datetime.now(timezone.utc).date()
    buckets = {(today - timedelta(days=i)).isoformat(): 0 for i in range(13, -1, -1)}
    for p in payments:
        try:
            d = datetime.fromisoformat(p["created_at"]).date().isoformat()
            if d in buckets:
                buckets[d] += p.get("amount", 0)
        except Exception:
            pass
    daily_revenue = [{"date": k, "amount": v} for k, v in buckets.items()]

    # Tickets per station
    tickets = await db.tickets.find({}, {"_id": 0, "station_code": 1, "station_name": 1}).to_list(5000)
    counts = Counter((t["station_code"], t.get("station_name", "")) for t in tickets)
    by_station = [
        {"station_code": code, "station_name": name, "count": c}
        for (code, name), c in counts.most_common(10)
    ]

    return {
        "users": total_users,
        "tickets": {
            "total": total_tickets,
            "active": active,
            "used": used,
            "pending_payment": pending,
        },
        "revenue": total_revenue,
        "daily_revenue": daily_revenue,
        "by_station": by_station,
    }


@router.get("/tickets")
async def all_tickets(_admin: dict = Depends(require_admin)):
    db = get_db()
    items = await db.tickets.find({}, {"_id": 0}).sort("created_at", -1).limit(200).to_list(200)
    return items


@router.get("/scan-history")
async def scan_history(_admin: dict = Depends(require_admin)):
    db = get_db()
    items = await db.scan_history.find({}, {"_id": 0}).sort("scanned_at", -1).limit(200).to_list(200)
    return items
