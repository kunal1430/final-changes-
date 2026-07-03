from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user
from app.database import get_db
from app.models import AdminUser, FormSubmission
from app.schemas import (
    FormSubmissionAdminCreate,
    FormSubmissionCreate,
    FormSubmissionListResponse,
    FormSubmissionResponse,
    FormSubmissionUpdate,
)
from app.services.notification_service import create_admin_notification, create_action_notification

public_router = APIRouter(prefix="/api/form-submissions", tags=["Form Submissions"])
admin_router = APIRouter(prefix="/api/admin/form-submissions", tags=["Admin Form Submissions"])


def today_string() -> str:
    return date.today().isoformat()


def submission_to_response(submission: FormSubmission) -> dict:
    return {
        "id": submission.id,
        "formName": submission.form_name or "Contact Form",
        "submittedBy": submission.submitted_by or "",
        "email": submission.email or "",
        "phone": submission.phone or "",
        "message": submission.message or "",
        "status": submission.status or "new",
        "submittedAt": submission.submitted_at_text or "",
        "createdAt": submission.created_at.isoformat() if submission.created_at else None,
    }


def create_submission_from_payload(payload_data: dict) -> FormSubmission:
    submitted_by = (
        payload_data.get("submittedBy")
        or payload_data.get("name")
        or payload_data.get("submitted_by")
        or ""
    ).strip()

    email = (
        payload_data.get("email")
        or payload_data.get("emailAddress")
        or ""
    ).strip().lower()

    phone = (
        payload_data.get("phone")
        or payload_data.get("phoneNumber")
        or ""
    ).strip()

    message = (
        payload_data.get("message")
        or payload_data.get("yourMessage")
        or ""
    ).strip()

    form_name = (
        payload_data.get("formName")
        or payload_data.get("form_name")
        or "Contact Form"
    ).strip()

    if not submitted_by:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name is required.",
        )

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is required.",
        )

    return FormSubmission(
        form_name=form_name,
        submitted_by=submitted_by,
        email=email,
        phone=phone,
        message=message,
        status=payload_data.get("status") or "new",
        submitted_at_text=payload_data.get("submittedAt") or today_string(),
    )


@public_router.post("", response_model=FormSubmissionResponse, status_code=status.HTTP_201_CREATED)
def submit_public_form(
    payload: FormSubmissionCreate,
    db: Session = Depends(get_db),
):
    submission = create_submission_from_payload(payload.model_dump())

    db.add(submission)
    db.commit()
    db.refresh(submission)

    create_admin_notification(
        db=db,
        title=f"New form submission: {submission.form_name} by {submission.submitted_by}",
        notification_type="in-app",
    )

    db.commit()

    return submission_to_response(submission)


@admin_router.get("", response_model=FormSubmissionListResponse)
def get_form_submissions(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(FormSubmission)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                FormSubmission.form_name.ilike(search_text),
                FormSubmission.submitted_by.ilike(search_text),
                FormSubmission.email.ilike(search_text),
                FormSubmission.phone.ilike(search_text),
                FormSubmission.message.ilike(search_text),
                FormSubmission.status.ilike(search_text),
            )
        )

    if status_filter and status_filter != "all":
        query = query.filter(FormSubmission.status == status_filter)

    total = query.count()

    submissions = (
        query.order_by(FormSubmission.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [submission_to_response(submission) for submission in submissions],
        "total": total,
    }


@admin_router.post("", response_model=FormSubmissionResponse, status_code=status.HTTP_201_CREATED)
def create_admin_form_submission(
    payload: FormSubmissionAdminCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    submission = create_submission_from_payload(payload.model_dump())

    db.add(submission)
    db.commit()
    db.refresh(submission)

    create_action_notification(
        db=db,
        action="created",
        module="Form Submission",
        entity_name=submission.form_name,
        current_admin=current_admin,
    )

    db.commit()

    return submission_to_response(submission)


@admin_router.get("/{submission_id}", response_model=FormSubmissionResponse)
def get_form_submission_by_id(
    submission_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    submission = db.query(FormSubmission).filter(FormSubmission.id == submission_id).first()

    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Form submission not found.",
        )

    return submission_to_response(submission)


@admin_router.put("/{submission_id}", response_model=FormSubmissionResponse)
def update_form_submission(
    submission_id: int,
    payload: FormSubmissionUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    submission = db.query(FormSubmission).filter(FormSubmission.id == submission_id).first()

    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Form submission not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    if "status" in update_data:
        submission.status = update_data.get("status") or "new"

    create_action_notification(
        db=db,
        action="updated",
        module="Form Submission",
        entity_name=submission.form_name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(submission)

    return submission_to_response(submission)


@admin_router.delete("/{submission_id}")
def delete_form_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    submission = db.query(FormSubmission).filter(FormSubmission.id == submission_id).first()

    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Form submission not found.",
        )

    submission_label = f"{submission.form_name} by {submission.submitted_by}"

    db.delete(submission)

    create_action_notification(
        db=db,
        action="deleted",
        module="Form Submission",
        entity_name=submission_label,
        current_admin=current_admin,
    )

    db.commit()

    return {
        "message": "Form submission deleted successfully.",
        "id": submission_id,
    }