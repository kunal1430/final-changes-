import hashlib
from datetime import datetime, date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import require_admin_roles
from app.database import get_db
from app.models import AdminUser, ApprovalRequest, Product
from app.services.notification_service import create_action_notification


router = APIRouter(prefix="/api/admin/approvals", tags=["Admin Approvals"])

APPROVAL_MANAGEMENT_ROLES = ["Super Admin", "Admin"]


def today_string() -> str:
    return date.today().isoformat()


def now_string() -> str:
    return datetime.utcnow().isoformat()


def admin_display_name(admin_user: AdminUser) -> str:
    full_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip()
    return full_name or admin_user.email

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def split_name(name: str):
    parts = (name or "").strip().split(" ", 1)
    first_name = parts[0] if parts else ""
    last_name = parts[1] if len(parts) > 1 else ""
    return first_name, last_name


def ensure_unique_admin_email(db: Session, email: str):
    existing_user = (
        db.query(AdminUser)
        .filter(AdminUser.email == email.lower())
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Admin email already exists.",
        )

def approval_request_to_response(approval_request: ApprovalRequest) -> dict:
    return {
        "id": approval_request.id,
        "requestId": approval_request.request_id,
        "module": approval_request.module,
        "entityType": approval_request.entity_type,
        "entityId": approval_request.entity_id,
        "entityName": approval_request.entity_name,
        "companyName": approval_request.company_name or "",
        "submittedById": approval_request.submitted_by_id,
        "submittedBy": approval_request.submitted_by_name or "",
        "currentStage": approval_request.current_stage,
        "assignedApprover": approval_request.assigned_approver,
        "status": approval_request.status,
        "submittedDate": approval_request.submitted_date,
        "reviewedById": approval_request.reviewed_by_id,
        "reviewedBy": approval_request.reviewed_by_name or "",
        "reviewedAt": approval_request.reviewed_at or "",
        "reviewNote": approval_request.review_note or "",
        "comments": approval_request.comments or [],
    }


def append_approval_comment(
    approval_request: ApprovalRequest,
    current_admin: AdminUser,
    comment_text: str,
):
    if not comment_text.strip():
        return

    comments = approval_request.comments or []
    comments.append(
        {
            "id": f"comment_{int(datetime.utcnow().timestamp())}",
            "by": admin_display_name(current_admin),
            "text": comment_text.strip(),
            "date": today_string(),
        }
    )

    approval_request.comments = comments


def get_pending_approval_request_or_404(
    db: Session,
    approval_id: int,
) -> ApprovalRequest:
    approval_request = (
        db.query(ApprovalRequest)
        .filter(ApprovalRequest.id == approval_id)
        .first()
    )

    if not approval_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Approval request not found.",
        )

    return approval_request


@router.get("")
def get_approval_requests(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(APPROVAL_MANAGEMENT_ROLES)),
    search: Optional[str] = Query(None),
    module: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(ApprovalRequest)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                ApprovalRequest.request_id.ilike(search_text),
                ApprovalRequest.entity_name.ilike(search_text),
                ApprovalRequest.submitted_by_name.ilike(search_text),
                ApprovalRequest.company_name.ilike(search_text),
            )
        )

    if module and module != "all":
        query = query.filter(ApprovalRequest.module == module)

    if status_filter and status_filter != "all":
        query = query.filter(ApprovalRequest.status == status_filter)

    total = query.count()

    approval_requests = (
        query.order_by(ApprovalRequest.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [
            approval_request_to_response(approval_request)
            for approval_request in approval_requests
        ],
        "total": total,
    }


@router.get("/{approval_id}")
def get_approval_request(
    approval_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(APPROVAL_MANAGEMENT_ROLES)),
):
    approval_request = get_pending_approval_request_or_404(db, approval_id)

    return approval_request_to_response(approval_request)


@router.patch("/{approval_id}/approve")
def approve_approval_request(
    approval_id: int,
    payload: dict = None,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(APPROVAL_MANAGEMENT_ROLES)),
):
    approval_request = get_pending_approval_request_or_404(db, approval_id)

    comment_text = ""
    if isinstance(payload, dict):
        comment_text = payload.get("comment") or payload.get("reviewNote") or ""

    approval_request.status = "approved"
    approval_request.current_stage = "Completed"
    approval_request.reviewed_by_id = current_admin.id
    approval_request.reviewed_by_name = admin_display_name(current_admin)
    approval_request.reviewed_at = now_string()
    approval_request.review_note = comment_text

    append_approval_comment(
        approval_request,
        current_admin,
        comment_text or "Approval request approved.",
    )

    if approval_request.entity_type == "product":
        product = (
            db.query(Product)
            .filter(Product.id == approval_request.entity_id)
            .first()
        )

        if product:
            product.product_status = "published"
            product.approval_status = "approved"
            product.last_updated = today_string()

    if approval_request.entity_type == "company_user":
        if current_admin.role != "Super Admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only Super Admin can approve company user creation requests.",
            )

        request_payload = approval_request.request_payload or {}

        email = (request_payload.get("email") or "").strip().lower()
        name = (request_payload.get("name") or "").strip()
        company = (request_payload.get("company") or "").strip()
        company_user_role = request_payload.get("role") or "Buyer"
        password = request_payload.get("password") or "company123"
        status_value = request_payload.get("status") or "active"

        if not email or not name or not company:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Company user request payload is incomplete.",
            )

        ensure_unique_admin_email(db, email)

        first_name, last_name = split_name(name)

        new_company_user = AdminUser(
            first_name=first_name,
            last_name=last_name,
            email=email,
            phone="",
            company_name=company,
            company_user_role=company_user_role,
            hashed_password=hash_password(password),
            role="Company User",
            status=status_value,
            last_login="-",
            created_date=today_string(),
            is_active=status_value == "active",
        )

        db.add(new_company_user)
        create_action_notification(
            db=db,
            action="created",
            module="Company User",
            entity_name=name,
            current_admin=current_admin,
        )

    create_action_notification(
        db=db,
        action="approved",
        module="Approval Request",
        entity_name=approval_request.entity_name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(approval_request)

    return approval_request_to_response(approval_request)


@router.patch("/{approval_id}/reject")
def reject_approval_request(
    approval_id: int,
    payload: dict = None,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(APPROVAL_MANAGEMENT_ROLES)),
):
    approval_request = get_pending_approval_request_or_404(db, approval_id)

    comment_text = ""
    if isinstance(payload, dict):
        comment_text = payload.get("comment") or payload.get("reviewNote") or ""

    if not comment_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Comment is required for reject action.",
        )

    approval_request.status = "rejected"
    approval_request.current_stage = "Rejected"
    approval_request.reviewed_by_id = current_admin.id
    approval_request.reviewed_by_name = admin_display_name(current_admin)
    approval_request.reviewed_at = now_string()
    approval_request.review_note = comment_text

    append_approval_comment(approval_request, current_admin, comment_text)

    if approval_request.entity_type == "product":
        product = (
            db.query(Product)
            .filter(Product.id == approval_request.entity_id)
            .first()
        )

        if product:
            product.product_status = "rejected"
            product.approval_status = "rejected"
            product.last_updated = today_string()

    create_action_notification(
        db=db,
        action="rejected",
        module="Approval Request",
        entity_name=approval_request.entity_name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(approval_request)

    return approval_request_to_response(approval_request)


@router.patch("/{approval_id}/request-changes")
def request_changes_for_approval_request(
    approval_id: int,
    payload: dict = None,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(require_admin_roles(APPROVAL_MANAGEMENT_ROLES)),
):
    approval_request = get_pending_approval_request_or_404(db, approval_id)

    comment_text = ""
    if isinstance(payload, dict):
        comment_text = payload.get("comment") or payload.get("reviewNote") or ""

    if not comment_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Comment is required for request changes action.",
        )

    approval_request.status = "changes_requested"
    approval_request.current_stage = "Changes Requested"
    approval_request.reviewed_by_id = current_admin.id
    approval_request.reviewed_by_name = admin_display_name(current_admin)
    approval_request.reviewed_at = now_string()
    approval_request.review_note = comment_text

    append_approval_comment(approval_request, current_admin, comment_text)

    if approval_request.entity_type == "product":
        product = (
            db.query(Product)
            .filter(Product.id == approval_request.entity_id)
            .first()
        )

        if product:
            product.product_status = "draft"
            product.approval_status = "changes_requested"
            product.last_updated = today_string()

    create_action_notification(
        db=db,
        action="requested changes",
        module="Approval Request",
        entity_name=approval_request.entity_name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(approval_request)

    return approval_request_to_response(approval_request)