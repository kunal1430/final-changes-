import hashlib

from app.admin_security import (
    create_admin_access_token,
    get_current_admin_user,
    require_admin_roles,
)

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser, Company
from app.services.notification_service import create_action_notification

from app.schemas import (
    AdminAuthResponse,
    AdminLoginRequest,
    AdminPasswordResetRequest,
    AdminStatusUpdateRequest,
    AdminUserCreate,
    AdminUserListResponse,
    AdminUserResponse,
    AdminUserUpdate,
)

router = APIRouter(prefix="/api/admin", tags=["Admin Auth"])
ADMIN_MANAGEMENT_ROLES = ["Super Admin", "Admin"]


DEMO_ADMIN_USERS = [
    {
        "first_name": "Super",
        "last_name": "Admin",
        "email": "superadmin@example.com",
        "phone": "9876543200",
        "password": "super123",
        "role": "Super Admin",
        "status": "active",
        "last_login": "-",
        "created_date": "2026-06-01",
    },
    {
        "first_name": "Admin",
        "last_name": "User",
        "email": "admin@example.com",
        "phone": "9876543210",
        "password": "admin123",
        "role": "Admin",
        "status": "active",
        "last_login": "2026-06-08",
        "created_date": "2026-06-01",
    },
    {
        "first_name": "Content",
        "last_name": "Editor",
        "email": "editor@example.com",
        "phone": "9876543211",
        "password": "editor123",
        "role": "Content Editor",
        "status": "active",
        "last_login": "2026-06-07",
        "created_date": "2026-06-02",
    },
    {
        "first_name": "Content",
        "last_name": "Reviewer",
        "email": "reviewer@example.com",
        "phone": "9876543213",
        "password": "reviewer123",
        "role": "Content Reviewer",
        "status": "active",
        "last_login": "-",
        "created_date": "2026-06-03",
    },
    {
        "first_name": "Product",
        "last_name": "Manager",
        "email": "productmanager@example.com",
        "phone": "9876543212",
        "password": "product123",
        "role": "Product Manager",
        "status": "active",
        "last_login": "2026-06-05",
        "created_date": "2026-06-03",
    },
    {
        "first_name": "Sales",
        "last_name": "Manager",
        "email": "salesmanager@example.com",
        "phone": "9876543214",
        "password": "sales123",
        "role": "Sales Manager",
        "status": "active",
        "last_login": "-",
        "created_date": "2026-06-04",
    },
]


def today_string() -> str:
    return date.today().isoformat()


def hash_admin_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def verify_admin_password(password: str, hashed_password: str) -> bool:
    return hash_admin_password(password) == hashed_password


def admin_user_to_response(admin_user: AdminUser) -> dict:
    first_name = admin_user.first_name or ""
    last_name = admin_user.last_name or ""
    full_name = f"{first_name} {last_name}".strip() or admin_user.email

    return {
        "id": admin_user.id,
        "firstName": first_name,
        "lastName": last_name,
        "name": full_name,
        "displayName": full_name,
        "email": admin_user.email,
        "phone": admin_user.phone or "",
        "companyName": admin_user.company_name or "",
        "companyUserRole": admin_user.company_user_role or "",
        "role": admin_user.role,
        "status": admin_user.status,
        "lastLogin": admin_user.last_login or "-",
        "createdAt": admin_user.created_date or "",
        "isActive": bool(admin_user.is_active),
    }


def seed_demo_admin_users(db: Session):
    for demo_admin in DEMO_ADMIN_USERS:
        existing_admin = (
            db.query(AdminUser)
            .filter(AdminUser.email == demo_admin["email"])
            .first()
        )

        if existing_admin:
            continue

        admin_user = AdminUser(
            first_name=demo_admin["first_name"],
            last_name=demo_admin["last_name"],
            email=demo_admin["email"],
            phone=demo_admin["phone"],
            hashed_password=hash_admin_password(demo_admin["password"]),
            role=demo_admin["role"],
            status=demo_admin["status"],
            last_login=demo_admin["last_login"],
            created_date=demo_admin["created_date"],
            is_active=demo_admin["status"] == "active",
        )

        db.add(admin_user)

    db.commit()


def ensure_unique_admin_email(
    db: Session,
    email: str,
    current_admin_id: Optional[int] = None,
):
    query = db.query(AdminUser).filter(AdminUser.email == email.lower())

    if current_admin_id is not None:
        query = query.filter(AdminUser.id != current_admin_id)

    if query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Admin email already exists.",
        )


@router.post("/login", response_model=AdminAuthResponse)
def login_admin(payload: AdminLoginRequest, db: Session = Depends(get_db)):
    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.email == payload.email.lower())
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin email or password.",
        )

    if admin_user.status != "active" or not admin_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is not active.",
        )

    if not verify_admin_password(payload.password, admin_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin email or password.",
        )

    if admin_user.role == "Company User":
        company_name = (admin_user.company_name or "").strip()

        if not company_name:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company User account does not have a company assigned.",
            )

        company = (
            db.query(Company)
            .filter(Company.name.ilike(company_name))
            .first()
        )

        if not company:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company account is not registered.",
            )

        if company.status != "active":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company account is inactive.",
            )

    admin_user.last_login = today_string()
    db.commit()
    db.refresh(admin_user)

    return {
        "accessToken": 
    create_admin_access_token(admin_user),
        "tokenType": "bearer",
        "admin": admin_user_to_response(admin_user),
    }
@router.get("/me", response_model=AdminUserResponse)
def get_logged_in_admin(
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    return admin_user_to_response(current_admin)

@router.get("/users", response_model=AdminUserListResponse)
def get_admin_users(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
    search: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(AdminUser)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                AdminUser.first_name.ilike(search_text),
                AdminUser.last_name.ilike(search_text),
                AdminUser.email.ilike(search_text),
                AdminUser.phone.ilike(search_text),
            )
        )

    if role and role != "all":
        query = query.filter(AdminUser.role == role)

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
        "items": [admin_user_to_response(user) for user in users],
        "total": total,
    }


@router.post(
    "/users",
    response_model=AdminUserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_admin_user(
    payload: AdminUserCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
):
    email = payload.email.lower()

    ensure_unique_admin_email(db, email)

    admin_user = AdminUser(
        first_name=payload.firstName.strip(),
        last_name=payload.lastName.strip(),
        email=email,
        phone=payload.phone or "",
        company_name=payload.companyName or "",
        company_user_role=payload.companyUserRole or "",
        hashed_password=hash_admin_password(payload.password),
        role=payload.role,
        status=payload.status,
        last_login=payload.lastLogin or "-",
        created_date=payload.createdAt or today_string(),
        is_active=payload.status == "active",
    )

    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)

    create_action_notification(
        db=db,
        action="created",
        module="Admin User",
        entity_name=f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email, current_admin=current_admin,
    )

    db.commit()

    return admin_user_to_response(admin_user)


@router.put("/users/{admin_user_id}", response_model=AdminUserResponse)
def update_admin_user(
    admin_user_id: int,
    payload: AdminUserUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
):
    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == admin_user_id)
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    old_status = admin_user.status
    old_role = admin_user.role
    old_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email

    if "email" in update_data and update_data["email"]:
        next_email = str(update_data["email"]).lower()
        ensure_unique_admin_email(db, next_email, admin_user.id)
        admin_user.email = next_email

    if "firstName" in update_data:
        admin_user.first_name = update_data.get("firstName") or ""

    if "lastName" in update_data:
        admin_user.last_name = update_data.get("lastName") or ""

    if "phone" in update_data:
        admin_user.phone = update_data.get("phone") or ""

    if "companyName" in update_data:
        admin_user.company_name = update_data.get("companyName") or ""

    if "companyUserRole" in update_data:
        admin_user.company_user_role = update_data.get("companyUserRole") or ""

    if "role" in update_data:
        admin_user.role = update_data.get("role") or "Admin"

    if "status" in update_data:
        admin_user.status = update_data.get("status") or "active"
        admin_user.is_active = admin_user.status == "active"

    if "lastLogin" in update_data:
        admin_user.last_login = update_data.get("lastLogin") or "-"

    if "createdAt" in update_data:
        admin_user.created_date = (
            update_data.get("createdAt") or admin_user.created_date
        )

    if "password" in update_data and update_data["password"]:
        admin_user.hashed_password = hash_admin_password(update_data["password"])

    
    new_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email

    if old_status != admin_user.status:
        create_action_notification(
            db=db,
            action=f"status changed from {old_status} to {admin_user.status}",
            module="Admin User",
            entity_name=new_name,
            current_admin=current_admin,
        )

    elif old_role != admin_user.role:
        create_action_notification(
            db=db,
            action=f"role changed from {old_role} to {admin_user.role}",
            module="Admin User",
            entity_name=new_name,
            current_admin=current_admin,
        )
    else:
        create_action_notification(
            db=db,
            action="updated",
            module="Admin User",
            entity_name=new_name or old_name,
            current_admin=current_admin,
        )

    db.commit()
    db.refresh(admin_user)

    return admin_user_to_response(admin_user)


@router.patch("/users/{admin_user_id}/status", response_model=AdminUserResponse)
def update_admin_user_status(
    admin_user_id: int,
    payload: AdminStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
):
    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == admin_user_id)
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found.",
        )

    old_status = admin_user.status

    admin_user.status = payload.status
    admin_user.is_active = payload.status == "active"

    create_action_notification(
        db=db,
        action=f"status changed from {old_status} to {admin_user.status}",
        module="Admin User",
        entity_name=f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(admin_user)

    return admin_user_to_response(admin_user)


@router.patch("/users/{admin_user_id}/reset-password")
def reset_admin_user_password(
    admin_user_id: int,
    payload: AdminPasswordResetRequest,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
):
    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == admin_user_id)
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found.",
        )

    admin_user.hashed_password = hash_admin_password(payload.password)

    create_action_notification(
        db=db,
        action="password reset",
        module="Admin User",
        entity_name=f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email,
        current_admin=current_admin,
    )

    db.commit()

    return {
        "message": "Password reset successfully.",
        "id": admin_user_id,
    }


@router.delete("/users/{admin_user_id}")
def delete_admin_user(
    admin_user_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(ADMIN_MANAGEMENT_ROLES)),
):
    admin_user = (
        db.query(AdminUser)
        .filter(AdminUser.id == admin_user_id)
        .first()
    )

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found.",
        )

    admin_user_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip() or admin_user.email

    db.delete(admin_user)

    create_action_notification(
        db=db,
        action="deleted",
        module="Admin User",
        entity_name=admin_user_name,
        current_admin=current_admin,
    )
    
    db.commit()

    return {
        "message": "Admin user deleted successfully.",
        "id": admin_user_id,
    }