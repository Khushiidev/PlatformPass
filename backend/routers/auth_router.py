"""Authentication routes."""
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)
from db import get_db
from models import (
    RegisterRequest,
    LoginRequest,
    AuthResponse,
    UserPublic,
    ProfileUpdate,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _user_public(u: dict) -> UserPublic:
    return UserPublic(
        id=u["id"],
        email=u["email"],
        name=u["name"],
        role=u.get("role", "user"),
        phone=u.get("phone"),
        created_at=u["created_at"],
    )


@router.post("/register", response_model=AuthResponse)
async def register(payload: RegisterRequest):
    db = get_db()
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "email": email,
        "password_hash": hash_password(payload.password),
        "name": payload.name.strip(),
        "role": "user",
        "phone": payload.phone,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_access_token(user["id"], user["email"], user["role"])
    return AuthResponse(user=_user_public(user), token=token)


@router.post("/login", response_model=AuthResponse)
async def login(payload: LoginRequest):
    db = get_db()
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"], user.get("role", "user"))
    return AuthResponse(user=_user_public(user), token=token)


@router.get("/me", response_model=UserPublic)
async def me(user: dict = Depends(get_current_user)):
    return _user_public(user)


@router.patch("/me", response_model=UserPublic)
async def update_me(update: ProfileUpdate, user: dict = Depends(get_current_user)):
    db = get_db()
    changes = {k: v for k, v in update.model_dump(exclude_none=True).items()}
    if changes:
        await db.users.update_one({"id": user["id"]}, {"$set": changes})
    fresh = await db.users.find_one({"id": user["id"]}, {"_id": 0, "password_hash": 0})
    return _user_public(fresh)
