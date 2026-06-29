"""Mock payment + QR generation."""
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Depends

from auth import get_current_user
from db import get_db
from models import MockPaymentRequest, Payment, TicketStatus
from services.mock_payment import MockPaymentService
from services.qr_service import QRService

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/mock")
async def mock_pay(payload: MockPaymentRequest, user: dict = Depends(get_current_user)):
    db = get_db()
    ticket = await db.tickets.find_one({"id": payload.ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if ticket["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    if ticket["status"] != TicketStatus.PENDING_PAYMENT:
        raise HTTPException(status_code=400, detail=f"Ticket is not awaiting payment (status={ticket['status']})")

    result = await MockPaymentService.charge(ticket["amount"], payload.card_number)
    payment = Payment(
        ticket_id=ticket["id"],
        user_id=user["id"],
        amount=ticket["amount"],
        status=result["status"],
        txn_ref=result["txn_ref"],
    )
    await db.payments.insert_one(payment.model_dump())

    if result["status"] != "success":
        return {"ok": False, "payment": payment.model_dump(), "message": "Payment failed (try a card not ending in 0000)"}

    # Generate QR
    qr_token = QRService.generate_token()
    qr_image = QRService.render_data_url(qr_token)
    journey_date = datetime.fromisoformat(ticket["journey_date"]).replace(tzinfo=timezone.utc)
    valid_from = journey_date.isoformat()
    valid_until = (journey_date + timedelta(hours=23, minutes=59)).isoformat()

    await db.tickets.update_one(
        {"id": ticket["id"]},
        {"$set": {
            "status": TicketStatus.ACTIVE,
            "qr_token": qr_token,
            "payment_id": payment.id,
            "valid_from": valid_from,
            "valid_until": valid_until,
        }},
    )
    return {
        "ok": True,
        "payment": payment.model_dump(),
        "qr_token": qr_token,
        "qr_image": qr_image,
        "ticket_id": ticket["id"],
    }


@router.get("/ticket/{ticket_id}/qr")
async def get_qr(ticket_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    t = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not t:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if t["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    if not t.get("qr_token"):
        raise HTTPException(status_code=400, detail="Ticket has no QR yet")
    return {
        "qr_token": t["qr_token"],
        "qr_image": QRService.render_data_url(t["qr_token"]),
        "ticket": t,
    }
