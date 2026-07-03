import os
import uuid
from datetime import date
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user, is_company_user
from app.database import get_db
from app.models import AdminUser, MediaFile
from app.schemas import MediaFileListResponse, MediaFileResponse, MediaFileUpdate

from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/media", tags=["Media"])

BACKEND_ROOT = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_ROOT / "uploads" / "media"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
    "text/csv",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024


def today_string() -> str:
    return date.today().isoformat()


def admin_display_name(admin_user: AdminUser) -> str:
    full_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip()
    return full_name or admin_user.email


def ensure_company_user_has_company(current_admin: AdminUser):
    if is_company_user(current_admin) and not (current_admin.company_name or "").strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company User account does not have a company name assigned.",
        )


def get_file_type_from_mime(mime_type: str = "") -> str:
    if mime_type.startswith("image/"):
        return "image"

    if mime_type == "application/pdf":
        return "pdf"

    if "spreadsheet" in mime_type or "excel" in mime_type or "csv" in mime_type:
        return "spreadsheet"

    if "word" in mime_type or "document" in mime_type or "text" in mime_type:
        return "document"

    return "other"


def format_file_size(size_in_bytes: int) -> str:
    if not size_in_bytes:
        return "0 KB"

    size_in_kb = size_in_bytes / 1024

    if size_in_kb < 1024:
        return f"{round(size_in_kb)} KB"

    return f"{size_in_kb / 1024:.1f} MB"


def media_file_to_response(media_file: MediaFile) -> dict:
    return {
        "id": media_file.id,
        "fileName": media_file.file_name,
        "originalName": media_file.original_name,
        "fileUrl": media_file.file_url,
        "fileType": media_file.file_type,
        "mimeType": media_file.mime_type or "",
        "fileSize": media_file.file_size,
        "uploadedBy": media_file.uploaded_by,
        "companyName": media_file.company_name or "",
        "uploadedByAdminId": media_file.uploaded_by_admin_id,
        "uploadedAt": media_file.uploaded_at,
        "title": media_file.title,
        "altText": media_file.alt_text or "",
        "description": media_file.description or "",
        "tags": media_file.tags or "",
    }


def sanitize_filename(filename: str) -> str:
    safe_name = os.path.basename(filename or "uploaded-file")
    safe_name = safe_name.replace(" ", "-")
    safe_name = "".join(
        character for character in safe_name if character.isalnum() or character in {"-", "_", "."}
    )

    return safe_name or "uploaded-file"


@router.post(
    "/upload",
    response_model=MediaFileResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_media_file(
    file: UploadFile = File(...),
    title: str = Form(""),
    altText: str = Form(""),
    description: str = Form(""),
    tags: str = Form(""),
    uploadedBy: str = Form("Admin User"),
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_company_user_has_company(current_admin)

    mime_type = file.content_type or ""

    if mime_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File type is not allowed.",
        )

    file_content = await file.read()
    file_size_bytes = len(file_content)

    if file_size_bytes > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size should be less than or equal to 5 MB.",
        )

    file_type = get_file_type_from_mime(mime_type)

    if file_type == "image" and not altText.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Alt text is required for image files.",
        )

    original_name = file.filename or "uploaded-file"
    safe_original_name = sanitize_filename(original_name)
    unique_file_name = f"{uuid.uuid4().hex}-{safe_original_name}"
    file_path = UPLOAD_DIR / unique_file_name

    with open(file_path, "wb") as output_file:
        output_file.write(file_content)

    file_url = f"/uploads/media/{unique_file_name}"

    media_file = MediaFile(
        file_name=unique_file_name,
        original_name=original_name,
        file_url=file_url,
        file_type=file_type,
        mime_type=mime_type,
        file_size=format_file_size(file_size_bytes),
        file_size_bytes=file_size_bytes,
        uploaded_by=uploadedBy or admin_display_name(current_admin),
        company_name=current_admin.company_name or "",
        uploaded_by_admin_id=current_admin.id,
        uploaded_at=today_string(),
        title=title.strip() or original_name,
        alt_text=altText.strip(),
        description=description.strip(),
        tags=tags.strip(),
    )

    db.add(media_file)
    db.commit()
    db.refresh(media_file)

    create_action_notification(
        db=db,
        action="uploaded",
        module="Media",
        entity_name=media_file.original_name,
        current_admin=current_admin,
    )
    
    db.commit()

    return media_file_to_response(media_file)


@router.get("", response_model=MediaFileListResponse)
def get_media_files(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    file_type: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    ensure_company_user_has_company(current_admin)

    query = db.query(MediaFile)

    if is_company_user(current_admin):
        query = query.filter(MediaFile.company_name == current_admin.company_name)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                MediaFile.file_name.ilike(search_text),
                MediaFile.original_name.ilike(search_text),
                MediaFile.title.ilike(search_text),
                MediaFile.tags.ilike(search_text),
            )
        )

    if file_type and file_type != "all":
        query = query.filter(MediaFile.file_type == file_type)

    total = query.count()

    media_files = (
        query.order_by(MediaFile.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [media_file_to_response(media_file) for media_file in media_files],
        "total": total,
    }


@router.get("/{media_id}", response_model=MediaFileResponse)
def get_media_file(
    media_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    media_file = db.query(MediaFile).filter(MediaFile.id == media_id).first()

    if not media_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media file not found.",
        )

    if is_company_user(current_admin):
        ensure_company_user_has_company(current_admin)

        if (media_file.company_name or "") != (current_admin.company_name or ""):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can access only media files from your company.",
            )

    return media_file_to_response(media_file)


@router.put("/{media_id}", response_model=MediaFileResponse)
def update_media_file(
    media_id: int,
    payload: MediaFileUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot edit media files.",
        )

    media_file = db.query(MediaFile).filter(MediaFile.id == media_id).first()

    if not media_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media file not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    if "title" in update_data:
        media_file.title = update_data.get("title") or media_file.original_name

    if "altText" in update_data:
        media_file.alt_text = update_data.get("altText") or ""

    if "description" in update_data:
        media_file.description = update_data.get("description") or ""

    if "tags" in update_data:
        media_file.tags = update_data.get("tags") or ""


    create_action_notification(
        db=db,
        action="Updated",
        module="Media",
        entity_name=media_file.original_name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(media_file)

    return media_file_to_response(media_file)


@router.delete("/{media_id}")
def delete_media_file(
    media_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot delete media files.",
        )

    media_file = db.query(MediaFile).filter(MediaFile.id == media_id).first()

    if not media_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media file not found.",
        )

    file_name = media_file.file_url.split("/")[-1]
    file_path = UPLOAD_DIR / file_name
    original_name = media_file.original_name

    if file_path.exists():
        file_path.unlink()

    db.delete(media_file)

    create_action_notification(
        db=db,
        action="Deleted",
        module="Media",
        entity_name=original_name,
        current_admin=current_admin,
    )

    db.commit()

    return {
        "message": "Media file deleted successfully.",
        "id": media_id,
    }