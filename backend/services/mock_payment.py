"""Mock Payment Service.

Replace this with a real Razorpay / Stripe / UPI integration later
without changing any consumer code.
"""
import random
import string
from datetime import datetime, timezone


class MockPaymentService:
    @staticmethod
    def _txn_ref() -> str:
        return "PP" + "".join(random.choices(string.ascii_uppercase + string.digits, k=12))

    @staticmethod
    async def charge(amount: int, card_number: str) -> dict:
        # Cards ending in '0000' fail; everything else succeeds.
        digits = "".join(ch for ch in card_number if ch.isdigit())
        status = "failed" if digits.endswith("0000") else "success"
        return {
            "status": status,
            "txn_ref": MockPaymentService._txn_ref(),
            "amount": amount,
            "processed_at": datetime.now(timezone.utc).isoformat(),
        }
