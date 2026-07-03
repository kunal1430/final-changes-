import os
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser

ADMIN_JWT_SECRET_KEY = os.getenv(
    "ADMIN_JWT_SECRET_KEY",
    "change-this-admin-jwt-secret-key-in-production",
)
ADMIN_JWT_ALGORITHM = "HS256"
ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
)

admin_bearer_scheme = HTTPBearer(auto_error=False)


def create_admin_access_token(admin_user: AdminUser) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(admin_user.id),
        "email": admin_user.email,
        "role": admin_user.role,
        "companyName": admin_user.company_name or "",
        "exp": expires_at,
    }

    return jwt.encode(
        payload,
        ADMIN_JWT_SECRET_KEY,
        algorithm=ADMIN_JWT_ALGORITHM,
    )


def decode_admin_access_token(token: str) -> dict:
    try:
        return jwt.decode(
            token,
            ADMIN_JWT_SECRET_KEY,
            algorithms=[ADMIN_JWT_ALGORITHM],
        )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin token.",
        )


def extract_bearer_token(
    credentials: Optional[HTTPAuthorizationCredentials],
    authorization: Optional[str],
) -> str:
    if credentials and credentials.scheme.lower() == "bearer":
        return credentials.credentials

    if authorization:
        cleaned_authorization = authorization.strip()

        if cleaned_authorization.lower().startswith("bearer "):
            return cleaned_authorization[7:].strip()

        return cleaned_authorization

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )


def get_current_admin_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(admin_bearer_scheme),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> AdminUser:
    token = extract_bearer_token(credentials, authorization)
    payload = decode_admin_access_token(token)

    admin_user_id = payload.get("sub")

    if not admin_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin token payload.",
        )

    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == int(admin_user_id))
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin user no longer exists.",
        )

    if admin_user.status != "active" or not admin_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is not active.",
        )

    return admin_user

def get_optional_current_admin_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(admin_bearer_scheme),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> Optional[AdminUser]:
    if not credentials and not authorization:
        return None

    token = extract_bearer_token(credentials, authorization)
    payload = decode_admin_access_token(token)

    admin_user_id = payload.get("sub")

    if not admin_user_id:
        return None

    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == int(admin_user_id))
        .first()
    )

    if not admin_user:
        return None

    if admin_user.status != "active" or not admin_user.is_active:
        return None

    return admin_user

def require_admin_roles(allowed_roles):
    def role_checker(
        current_admin: AdminUser = Depends(get_current_admin_user),
    ) -> AdminUser:
        if current_admin.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action.",
            )

        return current_admin

    return role_checker


def is_company_user(admin_user: AdminUser) -> bool:
    return admin_user.role == "Company User"


def is_super_admin_or_admin(admin_user: AdminUser) -> bool:
    return admin_user.role in {"Super Admin", "Admin"}