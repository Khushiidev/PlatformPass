"""Stations routes."""
from fastapi import APIRouter
from db import get_db

router = APIRouter(prefix="/stations", tags=["stations"])


@router.get("")
async def list_stations():
    db = get_db()
    items = await db.stations.find({}, {"_id": 0}).sort("name", 1).to_list(500)
    return items
