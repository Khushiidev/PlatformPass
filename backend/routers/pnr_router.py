"""Mock PNR verification routes."""
from fastapi import APIRouter, HTTPException, Depends

from auth import get_current_user
from models import PNRVerifyRequest
from services.mock_railway import MockRailwayService

router = APIRouter(prefix="/pnr", tags=["pnr"])


@router.post("/verify")
async def verify_pnr(payload: PNRVerifyRequest, _user: dict = Depends(get_current_user)):
    record = await MockRailwayService.verify_pnr(payload.pnr)
    if not record:
        raise HTTPException(status_code=404, detail="PNR not found in railway database")
    return {"verified": True, "pnr_data": record}
