from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.auth import decode_access_token
from app.database import get_db
from app.models import User

customer_bearer_scheme = HTTPBearer(auto_error=False)


def extract_customer_token(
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
        detail="Customer authentication is required.",
    )


def get_current_customer_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(customer_bearer_scheme),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    token = extract_customer_token(credentials, authorization)
    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired customer token.",
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid customer token payload.",
        )

    user = db.query(User).filter(User.id == int(user_id)).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer user not found.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customer account is disabled.",
        )

    return user


def get_optional_current_customer_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(customer_bearer_scheme),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not credentials and not authorization:
        return None

    try:
        return get_current_customer_user(credentials, authorization, db)
    except Exception:
        return None