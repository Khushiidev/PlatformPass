"""Ticket booking and history routes."""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Depends

from auth import get_current_user
from db import get_db
from models import BookingRequest, Ticket, TicketStatus

router = APIRouter(prefix="/tickets", tags=["tickets"])


PLATFORM_FEE_PER_PERSON = 10  # ₹10


@router.post("", response_model=Ticket)
async def create_ticket(payload: BookingRequest, user: dict = Depends(get_current_user)):
    db = get_db()
    station = await db.stations.find_one({"code": payload.station_code}, {"_id": 0})
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")

    # Journey date sanity
    try:
        jd = datetime.fromisoformat(payload.journey_date).date()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid journey_date format (YYYY-MM-DD)")
    today = datetime.now(timezone.utc).date()
    if jd < today:
        raise HTTPException(status_code=400, detail="Journey date cannot be in the past")
    if (jd - today).days > 30:
        raise HTTPException(status_code=400, detail="Journey date too far (max 30 days)")

    amount = PLATFORM_FEE_PER_PERSON * payload.num_persons

    ticket = Ticket(
        user_id=user["id"],
        station_code=station["code"],
        station_name=station["name"],
        journey_date=payload.journey_date,
        pnr=payload.pnr,
        purpose=payload.purpose,
        visitor_name=payload.visitor_name,
        visitor_phone=payload.visitor_phone,
        num_persons=payload.num_persons,
        amount=amount,
        status=TicketStatus.PENDING_PAYMENT,
    )
    await db.tickets.insert_one(ticket.model_dump())
    return ticket


@router.get("/my")
async def my_tickets(user: dict = Depends(get_current_user)):
    db = get_db()
    items = await db.tickets.find(
        {"user_id": user["id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(500)
    return items


@router.get("/{ticket_id}")
async def get_ticket(ticket_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    t = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not t:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if t["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    return t


@router.delete("/{ticket_id}")
async def cancel_ticket(ticket_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    t = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not t:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if t["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    if t["status"] not in (TicketStatus.PENDING_PAYMENT,):
        raise HTTPException(status_code=400, detail="Only unpaid tickets can be cancelled")
    await db.tickets.update_one({"id": ticket_id}, {"$set": {"status": TicketStatus.CANCELLED}})
    return {"ok": True}
