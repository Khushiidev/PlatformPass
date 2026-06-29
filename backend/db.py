"""MongoDB connection and index setup."""
import os
from motor.motor_asyncio import AsyncIOMotorClient

_client: AsyncIOMotorClient | None = None
_db = None


def get_db():
    global _client, _db
    if _db is None:
        _client = AsyncIOMotorClient(os.environ["MONGO_URL"])
        _db = _client[os.environ["DB_NAME"]]
    return _db


async def ensure_indexes():
    db = get_db()
    await db.users.create_index("email", unique=True)
    await db.tickets.create_index("user_id")
    await db.tickets.create_index("qr_token", unique=True, sparse=True)
    await db.stations.create_index("code", unique=True)
    await db.mock_pnrs.create_index("pnr", unique=True)


async def close_db():
    global _client
    if _client is not None:
        _client.close()
