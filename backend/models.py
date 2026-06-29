"""Pydantic models for PlatformPass."""
from datetime import datetime, timezone
from typing import Optional, List, Literal
from pydantic import BaseModel, Field, EmailStr
import uuid


def _new_id() -> str:
    return str(uuid.uuid4())


def _utcnow_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------- Users ----------
class UserPublic(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: Literal["user", "admin"] = "user"
    phone: Optional[str] = None
    created_at: str


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=80)
    phone: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    user: UserPublic
    token: str


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None


# ---------- Stations ----------
class Station(BaseModel):
    id: str = Field(default_factory=_new_id)
    code: str
    name: str
    city: str
    state: str
    platform_fee: int = 10  # in rupees


# ---------- Mock PNR ----------
class MockPNRPassenger(BaseModel):
    name: str
    age: int
    gender: Literal["M", "F", "O"]
    seat: str


class MockPNR(BaseModel):
    id: str = Field(default_factory=_new_id)
    pnr: str
    train_number: str
    train_name: str
    from_station: str
    to_station: str
    journey_date: str  # YYYY-MM-DD
    passengers: List[MockPNRPassenger]
    status: str = "CNF"


class PNRVerifyRequest(BaseModel):
    pnr: str = Field(min_length=10, max_length=10)


# ---------- Booking ----------
class BookingRequest(BaseModel):
    station_code: str
    journey_date: str  # YYYY-MM-DD
    pnr: Optional[str] = None  # optional - if user is meeting a passenger
    purpose: Literal["pickup", "drop", "meet", "personal", "other"] = "pickup"
    visitor_name: str
    visitor_phone: Optional[str] = None
    num_persons: int = Field(default=1, ge=1, le=4)


class TicketStatus:
    PENDING_PAYMENT = "pending_payment"
    ACTIVE = "active"
    USED = "used"
    EXPIRED = "expired"
    CANCELLED = "cancelled"


class Ticket(BaseModel):
    id: str = Field(default_factory=_new_id)
    user_id: str
    station_code: str
    station_name: str
    journey_date: str
    pnr: Optional[str] = None
    purpose: str
    visitor_name: str
    visitor_phone: Optional[str] = None
    num_persons: int
    amount: int  # in rupees
    status: str = TicketStatus.PENDING_PAYMENT
    qr_token: Optional[str] = None
    payment_id: Optional[str] = None
    valid_from: Optional[str] = None
    valid_until: Optional[str] = None
    created_at: str = Field(default_factory=_utcnow_iso)
    used_at: Optional[str] = None
    used_at_gate: Optional[str] = None


class TicketPublic(Ticket):
    pass


# ---------- Payment ----------
class MockPaymentRequest(BaseModel):
    ticket_id: str
    card_number: str = Field(min_length=12, max_length=19)
    card_holder: str
    expiry: str
    cvv: str = Field(min_length=3, max_length=4)


class Payment(BaseModel):
    id: str = Field(default_factory=_new_id)
    ticket_id: str
    user_id: str
    amount: int
    method: str = "mock_card"
    status: Literal["success", "failed"] = "success"
    txn_ref: str
    created_at: str = Field(default_factory=_utcnow_iso)


# ---------- Gate Scan ----------
class GateScanRequest(BaseModel):
    qr_token: str
    gate_code: str = "GATE-01"


class GateScanResponse(BaseModel):
    valid: bool
    message: str
    ticket: Optional[Ticket] = None


class ScanHistory(BaseModel):
    id: str = Field(default_factory=_new_id)
    ticket_id: Optional[str] = None
    qr_token: str
    gate_code: str
    result: Literal["valid", "invalid", "already_used", "expired", "not_found"]
    scanned_at: str = Field(default_factory=_utcnow_iso)
