"""PlatformPass API – FastAPI entrypoint."""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import logging

from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware

from db import get_db, ensure_indexes, close_db
from seed import seed_all
from routers.auth_router import router as auth_router
from routers.stations_router import router as stations_router
from routers.pnr_router import router as pnr_router
from routers.tickets_router import router as tickets_router
from routers.payments_router import router as payments_router
from routers.gate_router import router as gate_router
from routers.admin_router import router as admin_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("platformpass")

app = FastAPI(title="PlatformPass API", version="0.1.0")

api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"app": "PlatformPass", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "healthy"}


api_router.include_router(auth_router)
api_router.include_router(stations_router)
api_router.include_router(pnr_router)
api_router.include_router(tickets_router)
api_router.include_router(payments_router)
api_router.include_router(gate_router)
api_router.include_router(admin_router)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    get_db()
    await ensure_indexes()
    await seed_all()
    logger.info("PlatformPass started: indexes ensured + seed data loaded.")


@app.on_event("shutdown")
async def on_shutdown():
    await close_db()
