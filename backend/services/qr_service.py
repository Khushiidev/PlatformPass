"""QR code generation service."""
import base64
import io
import secrets
import qrcode


class QRService:
    @staticmethod
    def generate_token() -> str:
        return "PP-" + secrets.token_urlsafe(16)

    @staticmethod
    def render_data_url(payload: str) -> str:
        img = qrcode.make(payload, box_size=10, border=2)
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        b64 = base64.b64encode(buf.getvalue()).decode()
        return f"data:image/png;base64,{b64}"
