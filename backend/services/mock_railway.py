"""Mock Railway Verification Service.

Replace this module with a real Indian Railways / IRCTC API client
without touching any other layer of the application.
"""
from typing import Optional, Dict
from db import get_db


class MockRailwayService:
    """Pretends to be the Indian Railways PNR verification API."""

    @staticmethod
    async def verify_pnr(pnr: str) -> Optional[Dict]:
        pnr = pnr.strip()
        if len(pnr) != 10 or not pnr.isdigit():
            return None
        db = get_db()
        record = await db.mock_pnrs.find_one({"pnr": pnr}, {"_id": 0})
        return record
