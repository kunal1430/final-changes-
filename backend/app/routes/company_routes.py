from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user
from app.database import get_db
from app.models import AdminUser, Company
from app.schemas import CompanyCreate, CompanyListResponse, CompanyResponse, CompanyUpdate

from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/admin/companies", tags=["Companies"])

MANAGE_COMPANY_ROLES = {"Super Admin", "Admin"}


def today_string() -> str:
    return date.today().isoformat()


def ensure_can_manage_companies(current_admin: AdminUser):
    if current_admin.role not in MANAGE_COMPANY_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to manage companies.",
        )


def company_to_response(company: Company) -> dict:
    return {
        "id": company.id,
        "name": company.name,
        "slug": company.slug,
        "domain": company.domain or "",
        "contactEmail": company.contact_email or "",
        "status": company.status or "active",
        "sortOrder": company.sort_order or 1,
        "updatedAt": company.updated_at_text or "",
        "createdAt": company.created_at.isoformat() if company.created_at else None,
    }


def ensure_unique_company(
    db: Session,
    name: str,
    slug: str,
    current_company_id: Optional[int] = None,
):
    name_query = db.query(Company).filter(Company.name == name)
    slug_query = db.query(Company).filter(Company.slug == slug)

    if current_company_id is not None:
        name_query = name_query.filter(Company.id != current_company_id)
        slug_query = slug_query.filter(Company.id != current_company_id)

    if name_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company name already exists.",
        )

    if slug_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company slug already exists.",
        )


@router.get("", response_model=CompanyListResponse)
def get_companies(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    ensure_can_manage_companies(current_admin)

    query = db.query(Company)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Company.name.ilike(search_text),
                Company.slug.ilike(search_text),
                Company.domain.ilike(search_text),
                Company.contact_email.ilike(search_text),
            )
        )

    if status_filter and status_filter != "all":
        query = query.filter(Company.status == status_filter)

    total = query.count()

    companies = (
        query.order_by(Company.sort_order.asc(), Company.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [company_to_response(company) for company in companies],
        "total": total,
    }


@router.post("", response_model=CompanyResponse, status_code=status.HTTP_201_CREATED)
def create_company(
    payload: CompanyCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_companies(current_admin)

    payload_data = payload.model_dump()

    name = payload_data.get("name", "").strip()
    slug = payload_data.get("slug", "").strip()

    if not name:
        raise HTTPException(status_code=400, detail="Company name is required.")

    if not slug:
        raise HTTPException(status_code=400, detail="Company slug is required.")

    ensure_unique_company(db, name, slug)

    company = Company(
        name=name,
        slug=slug,
        domain=payload_data.get("domain", "").strip(),
        contact_email=payload_data.get("contactEmail", "").strip(),
        status=payload_data.get("status") or "active",
        sort_order=int(payload_data.get("sortOrder") or 1),
        updated_at_text=payload_data.get("updatedAt") or today_string(),
    )

    db.add(company)
    db.commit()
    db.refresh(company)

    create_action_notification(
        db=db,
        action="created",
        module="Company", 
        entity_name=company.name,
        current_admin=current_admin,
    )

    db.commit()

    return company_to_response(company)


@router.put("/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: int,
    payload: CompanyUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_companies(current_admin)

    company = db.query(Company).filter(Company.id == company_id).first()

    if not company:
        raise HTTPException(status_code=404, detail="Company not found.")

    update_data = payload.model_dump(exclude_unset=True)

    old_status = company.status
    old_name = company.name

    next_name = update_data.get("name", company.name)
    next_slug = update_data.get("slug", company.slug)

    ensure_unique_company(db, next_name, next_slug, company.id)

    if "name" in update_data:
        company.name = update_data.get("name") or company.name

    if "slug" in update_data:
        company.slug = update_data.get("slug") or company.slug

    if "domain" in update_data:
        company.domain = update_data.get("domain") or ""

    if "contactEmail" in update_data:
        company.contact_email = update_data.get("contactEmail") or ""

    if "status" in update_data:
        company.status = update_data.get("status") or "active"

    if "sortOrder" in update_data:
        company.sort_order = int(update_data.get("sortOrder") or 1)

    company.updated_at_text = update_data.get("updatedAt") or today_string()

    if old_status != company.status:
        create_action_notification(
            db=db,
            action=f"status changed from {old_status} to {company.status}",
            module="Company",
            entity_name=company.name,
            current_admin=current_admin,
        )
    else:
        create_action_notification(
            db=db,
            action="updated",
            module="Company",
            entity_name=company.name or old_name,
            current_admin=current_admin,
        )

    db.commit()
    db.refresh(company)

    return company_to_response(company)


@router.delete("/{company_id}")
def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    ensure_can_manage_companies(current_admin)

    company = db.query(Company).filter(Company.id == company_id).first()

    if not company:
        raise HTTPException(status_code=404, detail="Company not found.")

    company_name = company.name

    db.delete(company)

    create_action_notification(
        db=db,
        action="deleted",
        module="Company",
        entity_name=company_name,
        current_admin=current_admin,
    )
    
    db.commit()

    return {
        "message": "Company deleted successfully.",
        "id": company_id,
    }