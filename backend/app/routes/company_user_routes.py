import hashlib
import uuid
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user, is_company_user
from app.database import get_db
from app.models import AdminUser, ApprovalRequest

from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/admin/company-users", tags=["Company Users"])

DEFAULT_COMPANY_USER_PASSWORD = "company123"


def today_string() -> str:
    return date.today().isoformat()


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def admin_display_name(admin_user: AdminUser) -> str:
    full_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip()
    return full_name or admin_user.email


def split_name(name: str):
    parts = (name or "").strip().split(" ", 1)
    first_name = parts[0] if parts else ""
    last_name = parts[1] if len(parts) > 1 else ""
    return first_name, last_name


def is_super_admin_or_admin(admin_user: AdminUser) -> bool:
    return admin_user.role in {"Super Admin", "Admin"}


def is_company_admin(admin_user: AdminUser) -> bool:
    return (
        admin_user.role == "Company User"
        and (admin_user.company_user_role or "").lower() == "admin"
    )


def ensure_unique_email(db: Session, email: str, current_user_id: Optional[int] = None):
    query = db.query(AdminUser).filter(AdminUser.email == email.lower())

    if current_user_id is not None:
        query = query.filter(AdminUser.id != current_user_id)

    if query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company user email already exists.",
        )


def user_to_company_response(user: AdminUser) -> dict:
    full_name = f"{user.first_name or ''} {user.last_name or ''}".strip()

    return {
        "id": user.id,
        "name": full_name or user.email,
        "email": user.email,
        "role": user.company_user_role or "Buyer",
        "company": user.company_name or "",
        "status": user.status,
        "sortOrder": user.id,
        "updatedAt": user.updated_at.date().isoformat() if user.updated_at else user.created_date,
        "createdAt": user.created_date,
    }


def create_company_user_from_payload(db: Session, payload: dict) -> AdminUser:
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    company = (payload.get("company") or "").strip()
    company_user_role = payload.get("role") or "Buyer"
    status_value = payload.get("status") or "active"

    if not name:
        raise HTTPException(status_code=400, detail="Name is required.")

    if not email:
        raise HTTPException(status_code=400, detail="Email is required.")

    if not company:
        raise HTTPException(status_code=400, detail="Company is required.")

    ensure_unique_email(db, email)

    first_name, last_name = split_name(name)

    user = AdminUser(
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone="",
        company_name=company,
        company_user_role=company_user_role,
        hashed_password=hash_password(payload.get("password") or DEFAULT_COMPANY_USER_PASSWORD),
        role="Company User",
        status=status_value,
        last_login="-",
        created_date=today_string(),
        is_active=status_value == "active",
    )

    db.add(user)
    return user


@router.get("")
def get_company_users(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(AdminUser).filter(AdminUser.role == "Company User")

    if is_company_user(current_admin):
        if not (current_admin.company_name or "").strip():
            raise HTTPException(
                status_code=403,
                detail="Company User account does not have a company name assigned.",
            )

        query = query.filter(AdminUser.company_name == current_admin.company_name)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                AdminUser.first_name.ilike(search_text),
                AdminUser.last_name.ilike(search_text),
                AdminUser.email.ilike(search_text),
                AdminUser.company_name.ilike(search_text),
                AdminUser.company_user_role.ilike(search_text),
            )
        )

    if status_filter and status_filter != "all":
        query = query.filter(AdminUser.status == status_filter)

    total = query.count()

    users = (
        query.order_by(AdminUser.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [user_to_company_response(user) for user in users],
        "total": total,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_or_request_company_user(
    payload: dict,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    if is_super_admin_or_admin(current_admin):
        user = create_company_user_from_payload(db, payload)
        db.commit()
        db.refresh(user)
        
        create_action_notification(
            db=db,
            action="created",
            module="Company User",
            entity_name=f"{user.first_name or ''} {user.last_name or ''}".strip() or user.email,
            current_admin=current_admin,
        )

        db.commit()

        return {
            "message": "Company user created successfully.",
            "item": user_to_company_response(user),
            "defaultPassword": DEFAULT_COMPANY_USER_PASSWORD,
        }

    if is_company_admin(current_admin):
        request_payload = {
            **payload,
            "company": current_admin.company_name or payload.get("company") or "",
            "password": payload.get("password") or DEFAULT_COMPANY_USER_PASSWORD,
        }

        entity_name = request_payload.get("name") or request_payload.get("email") or "Company User"

        approval_request = ApprovalRequest(
            request_id=f"REQ-COMPANY-USER-{current_admin.id}-{uuid.uuid4().hex[:10].upper()}",            module="company_user",
            entity_type="company_user",
            entity_id=0,
            entity_name=entity_name,
            company_name=current_admin.company_name or "",
            submitted_by_id=current_admin.id,
            submitted_by_name=admin_display_name(current_admin),
            current_stage="Super Admin Approval",
            assigned_approver="Super Admin",
            status="pending",
            submitted_date=today_string(),
            request_payload=request_payload,
            comments=[
                {
                    "id": f"comment_{current_admin.id}_{date.today().isoformat()}",
                    "by": admin_display_name(current_admin),
                    "text": "Company user creation request submitted.",
                    "date": today_string(),
                }
            ],
        )

        db.add(approval_request)
        create_action_notification(
            db=db,
            action="requested",
            module="Company User Creation",
            entity_name=entity_name,
            current_admin=current_admin,
        )

        db.commit()
        db.refresh(approval_request)

        return {
            "message": "Company user request submitted for Super Admin approval.",
            "approvalRequestId": approval_request.id,
        }

    raise HTTPException(
        status_code=403,
        detail="Only company admins can request new company users.",
    )


@router.put("/{company_user_id}")
def update_company_user(
    company_user_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    if not is_super_admin_or_admin(current_admin):
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin/Admin can directly update company users.",
        )

    user = (
        db.query(AdminUser)
        .filter(AdminUser.id == company_user_id, AdminUser.role == "Company User")
        .first()
    )

    if not user:
        raise HTTPException(status_code=404, detail="Company user not found.")

    email = (payload.get("email") or "").strip().lower()

    if email:
        ensure_unique_email(db, email, current_user_id=user.id)
        user.email = email

    if "name" in payload:
        first_name, last_name = split_name(payload.get("name") or "")
        user.first_name = first_name
        user.last_name = last_name

    if "company" in payload:
        user.company_name = payload.get("company") or ""

    if "role" in payload:
        user.company_user_role = payload.get("role") or "Buyer"

    if "status" in payload:
        user.status = payload.get("status") or "active"
        user.is_active = user.status == "active"

    create_action_notification(
        db=db,
        action="updated",
        module="Company User",
        entity_name=f"{user.first_name or ''} {user.last_name or ''}".strip() or user.email,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(user)

    return {
        "message": "Company user updated successfully.",
        "item": user_to_company_response(user),
    }


@router.delete("/{company_user_id}")
def delete_company_user(
    company_user_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    if not is_super_admin_or_admin(current_admin):
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin/Admin can delete company users.",
        )

    user = (
        db.query(AdminUser)
        .filter(AdminUser.id == company_user_id, AdminUser.role == "Company User")
        .first()
    )

    if not user:
        raise HTTPException(status_code=404, detail="Company user not found.")


    user_name = f"{user.first_name or ''} {user.last_name or ''}".strip() or user.email

    db.delete(user)

    create_action_notification(
        db=db,
        action="deleted",
        module="Company User",
        entity_name=user_name,
        current_admin=current_admin,
    )

    db.commit()

    return {
        "message": "Company user deleted successfully.",
        "id": company_user_id,
    }