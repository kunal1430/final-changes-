from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user
from app.database import get_db
from app.models import AdminUser, Notification
from app.schemas import (
    NotificationCreate,
    NotificationListResponse,
    NotificationResponse,
    NotificationUpdate,
)

from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/admin/notifications", tags=["Admin Notifications"])

MANAGE_NOTIFICATION_ROLES = {"Super Admin", "Admin"}


def today_string() -> str:
    return date.today().isoformat()


def ensure_can_manage_notifications(current_admin: AdminUser):
    if current_admin.role not in MANAGE_NOTIFICATION_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to manage notifications.",
        )


def notification_to_response(notification: Notification) -> dict:
    return {
        "id": notification.id,
        "title": notification.title,
        "type": notification.type or "email",
        "recipient": notification.recipient or "",
        "status": notification.status or "active",
        "createdAt": notification.created_date or "",
    }


@router.get("", response_model=NotificationListResponse)
def get_notifications(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    type_filter: Optional[str] = Query(None, alias="type"),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    ensure_can_manage_notifications(current_admin)

    query = db.query(Notification)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Notification.title.ilike(search_text),
                Notification.type.ilike(search_text),
                Notification.recipient.ilike(search_text),
                Notification.status.ilike(search_text),
            )
        )

    if type_filter and type_filter != "all":
        query = query.filter(Notification.type == type_filter)

    if status_filter and status_filter != "all":
        query = query.filter(Notification.status == status_filter)

    total = query.count()

    notifications = (
        query.order_by(Notification.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [notification_to_response(notification) for notification in notifications],
        "total": total,
    }


@router.post("", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
def create_notification(
    payload: NotificationCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_notifications(current_admin)

    payload_data = payload.model_dump()

    title = (payload_data.get("title") or "").strip()

    if not title:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Notification title is required.",
        )

    notification = Notification(
        title=title,
        type=payload_data.get("type") or "email",
        recipient=(payload_data.get("recipient") or "").strip(),
        status=payload_data.get("status") or "active",
        created_date=payload_data.get("createdAt") or today_string(),
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return notification_to_response(notification)


@router.put("/{notification_id}", response_model=NotificationResponse)
def update_notification(
    notification_id: int,
    payload: NotificationUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_notifications(current_admin)

    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    if "title" in update_data:
        title = (update_data.get("title") or "").strip()

        if not title:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Notification title is required.",
            )

        notification.title = title

    if "type" in update_data:
        notification.type = update_data.get("type") or "email"

    if "recipient" in update_data:
        notification.recipient = update_data.get("recipient") or ""

    if "status" in update_data:
        notification.status = update_data.get("status") or "active"

    if "createdAt" in update_data:
        notification.created_date = update_data.get("createdAt") or today_string()

    db.commit()
    db.refresh(notification)

    return notification_to_response(notification)


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_notifications(current_admin)

    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )

    db.delete(notification)
    db.commit()

    return {
        "message": "Notification deleted successfully.",
        "id": notification_id,
    }