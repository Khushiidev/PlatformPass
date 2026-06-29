"""Gate scanner routes."""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from auth import get_current_user
from db import get_db
from models import GateScanRequest, TicketStatus, ScanHistory

router = APIRouter(prefix="/gate", tags=["gate"])


@router.post("/scan")
async def scan(payload: GateScanRequest, user: dict = Depends(get_current_user)):
    db = get_db()
    token = payload.qr_token.strip()
    now = datetime.now(timezone.utc)
    ticket = await db.tickets.find_one({"qr_token": token}, {"_id": 0})

    async def log(result: str, ticket_id=None):
        scan = ScanHistory(
            ticket_id=ticket_id, qr_token=token, gate_code=payload.gate_code, result=result
        )
        await db.scan_history.insert_one(scan.model_dump())

    if not ticket:
        await log("not_found")
        return {"valid": False, "message": "Invalid QR code — ticket not found.", "ticket": None}

    if ticket["status"] == TicketStatus.USED:
        await log("already_used", ticket["id"])
        return {"valid": False, "message": "Ticket has already been used.", "ticket": ticket}

    if ticket["status"] != TicketStatus.ACTIVE:
        await log("invalid", ticket["id"])
        return {"valid": False, "message": f"Ticket status is '{ticket['status']}'.", "ticket": ticket}

    # Validity window
    if ticket.get("valid_until"):
        try:
            vu = datetime.fromisoformat(ticket["valid_until"])
            if now > vu:
                await db.tickets.update_one({"id": ticket["id"]}, {"$set": {"status": TicketStatus.EXPIRED}})
                await log("expired", ticket["id"])
                return {"valid": False, "message": "Ticket has expired.", "ticket": ticket}
        except Exception:
            pass

    # Mark as used
    await db.tickets.update_one(
        {"id": ticket["id"]},
        {"$set": {
            "status": TicketStatus.USED,
            "used_at": now.isoformat(),
            "used_at_gate": payload.gate_code,
        }},
    )
    ticket["status"] = TicketStatus.USED
    ticket["used_at"] = now.isoformat()
    ticket["used_at_gate"] = payload.gate_code
    await log("valid", ticket["id"])
    return {"valid": True, "message": "Ticket validated. Entry granted.", "ticket": ticket}
