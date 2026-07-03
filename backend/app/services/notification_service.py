from datetime import date

from sqlalchemy.orm import Session

from app.models import AdminUser, Notification


def today_string() -> str:
    return date.today().isoformat()


def admin_display_name(admin_user: AdminUser) -> str:
    full_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip()
    return full_name or admin_user.email


def get_super_admin_recipients(db: Session) -> str:
    super_admins = (
        db.query(AdminUser)
        .filter(AdminUser.role == "Super Admin")
        .all()
    )

    emails = [
        admin.email
        for admin in super_admins
        if admin.email
    ]

    return ", ".join(emails) or "Super Admin"


def create_admin_notification(
    db: Session,
    title: str,
    notification_type: str = "in-app",
    recipient: str = "",
    status: str = "active",
):
    notification = Notification(
        title=title,
        type=notification_type,
        recipient=recipient or get_super_admin_recipients(db),
        status=status,
        created_date=today_string(),
    )

    db.add(notification)

    return notification


def create_action_notification(
    db: Session,
    action: str,
    module: str,
    entity_name: str,
    current_admin: AdminUser,
    recipient: str = "",
):
    actor_name = admin_display_name(current_admin)

    title = f"{module} {action}: {entity_name} by {actor_name}"

    return create_admin_notification(
        db=db,
        title=title,
        notification_type="in-app",
        recipient=recipient or get_super_admin_recipients(db),
        status="active",
    )