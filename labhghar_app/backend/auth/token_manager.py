import os
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError, ExpiredSignatureError
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()


class TokenManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self.secret_key = os.getenv("SECRET_KEY", "labhghar-secret-key-change-in-production")
        self.algorithm = "HS256"
        self.access_token_expire_days = 2
        self._initialized = True

    def create_token(self, user_id: int, role: str = "user") -> str:
        expire = datetime.now(timezone.utc) + timedelta(days=self.access_token_expire_days)
        payload = {
            "sub": str(user_id),
            "role": role,
            "exp": expire,
            "iat": datetime.now(timezone.utc),
        }
        return jwt.encode(payload, self.secret_key, algorithm=self.algorithm)

    def verify_token(self, token: str) -> dict:
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            user_id = payload.get("sub")
            role = payload.get("role", "user")
            if user_id is None:
                raise HTTPException(status_code=401, detail="Token mein user ID nahi hai")
            return {"user_id": int(user_id), "role": role}
        except ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token expire ho gaya hai, dobara login karo")
        except JWTError:
            raise HTTPException(status_code=401, detail="Invalid token hai")

    def get_token_expire_info(self, token: str) -> dict:
        try:
            payload = jwt.decode(
                token,
                self.secret_key,
                algorithms=[self.algorithm],
                options={"verify_exp": False},
            )
            exp = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
            iat = datetime.fromtimestamp(payload.get("iat", 0), tz=timezone.utc)
            now = datetime.now(timezone.utc)
            remaining = exp - now
            return {
                "created_at": iat.isoformat(),
                "expires_at": exp.isoformat(),
                "remaining_hours": round(remaining.total_seconds() / 3600, 2),
                "is_expired": remaining.total_seconds() <= 0,
            }
        except JWTError:
            raise HTTPException(status_code=401, detail="Invalid token hai")


token_manager = TokenManager()
