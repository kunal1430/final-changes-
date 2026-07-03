from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user
from app.database import get_db
from app.models import AdminUser, Brand, Product
from app.schemas import BrandCreate, BrandListResponse, BrandResponse, BrandUpdate

router = APIRouter(prefix="/api/brands", tags=["Brands"])


def _today_string() -> str:
    return date.today().isoformat()


def _brand_product_count(db: Session, brand_name: str) -> int:
    normalized_brand = (brand_name or "").strip().lower()

    if not normalized_brand:
        return 0

    return (
        db.query(Product)
        .filter(func.lower(func.trim(Product.brand)) == normalized_brand)
        .count()
    )


def _brand_to_response(brand: Brand, db: Session) -> dict:
    return {
        "id": brand.id,
        "brandName": brand.name,
        "slug": brand.slug,
        "brandLogo": brand.logo or "",
        "brandDescription": brand.description or "",
        "websiteUrl": brand.website_url or "",
        "contactEmail": brand.contact_email or "",
        "productCount": _brand_product_count(db, brand.name),
        "status": brand.status or "active",
        "showOnHomepage": brand.show_on_homepage or "No",
        "sortOrder": brand.sort_order or 1,
        "seo": brand.seo or {},
        "updatedAt": brand.updated_at_text or "",
        "createdAt": brand.created_at.isoformat() if brand.created_at else None,
    }


def _ensure_unique_brand(
    db: Session,
    name: str,
    slug: str,
    current_brand_id: Optional[int] = None,
):
    name_query = db.query(Brand).filter(func.lower(Brand.name) == name.lower())
    slug_query = db.query(Brand).filter(func.lower(Brand.slug) == slug.lower())

    if current_brand_id is not None:
        name_query = name_query.filter(Brand.id != current_brand_id)
        slug_query = slug_query.filter(Brand.id != current_brand_id)

    if name_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Brand name already exists.",
        )

    if slug_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Brand slug already exists.",
        )


@router.get("", response_model=BrandListResponse)
def get_brands(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    homepage: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(Brand)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Brand.name.ilike(search_text),
                Brand.slug.ilike(search_text),
                Brand.contact_email.ilike(search_text),
            )
        )

    if status_filter and status_filter != "all":
        query = query.filter(Brand.status == status_filter)

    if homepage and homepage != "all":
        query = query.filter(Brand.show_on_homepage == homepage)

    total = query.count()

    brands = (
        query.order_by(Brand.sort_order.asc(), Brand.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [_brand_to_response(brand, db) for brand in brands],
        "total": total,
    }


@router.post("", response_model=BrandResponse, status_code=status.HTTP_201_CREATED)
def create_brand(
    payload: BrandCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    _ensure_unique_brand(db, payload.brandName.strip(), payload.slug.strip())

    brand = Brand(
        name=payload.brandName.strip(),
        slug=payload.slug.strip(),
        logo=payload.brandLogo or "",
        description=payload.brandDescription or "",
        website_url=payload.websiteUrl or "",
        contact_email=payload.contactEmail or "",
        status=payload.status or "active",
        show_on_homepage=payload.showOnHomepage or "No",
        sort_order=payload.sortOrder or 1,
        seo=payload.seo.model_dump() if hasattr(payload.seo, "model_dump") else {},
        updated_at_text=payload.updatedAt or _today_string(),
    )

    db.add(brand)
    db.commit()
    db.refresh(brand)

    return _brand_to_response(brand, db)


@router.get("/{brand_id}", response_model=BrandResponse)
def get_brand_by_id(
    brand_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()

    if not brand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Brand not found.",
        )

    return _brand_to_response(brand, db)


@router.put("/{brand_id}", response_model=BrandResponse)
def update_brand(
    brand_id: int,
    payload: BrandUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()

    if not brand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Brand not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    next_name = update_data.get("brandName", brand.name)
    next_slug = update_data.get("slug", brand.slug)

    _ensure_unique_brand(
        db=db,
        name=next_name.strip(),
        slug=next_slug.strip(),
        current_brand_id=brand.id,
    )

    if "brandName" in update_data:
        brand.name = update_data["brandName"].strip()

    if "slug" in update_data:
        brand.slug = update_data["slug"].strip()

    if "brandLogo" in update_data:
        brand.logo = update_data["brandLogo"] or ""

    if "brandDescription" in update_data:
        brand.description = update_data["brandDescription"] or ""

    if "websiteUrl" in update_data:
        brand.website_url = update_data["websiteUrl"] or ""

    if "contactEmail" in update_data:
        brand.contact_email = update_data["contactEmail"] or ""

    if "status" in update_data:
        brand.status = update_data["status"] or "active"

    if "showOnHomepage" in update_data:
        brand.show_on_homepage = update_data["showOnHomepage"] or "No"

    if "sortOrder" in update_data:
        brand.sort_order = update_data["sortOrder"] or 1

    if "seo" in update_data:
        seo_value = update_data["seo"]
        brand.seo = seo_value.model_dump() if hasattr(seo_value, "model_dump") else seo_value

    brand.updated_at_text = update_data.get("updatedAt") or _today_string()

    db.commit()
    db.refresh(brand)

    return _brand_to_response(brand, db)


@router.delete("/{brand_id}")
def delete_brand(
    brand_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()

    if not brand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Brand not found.",
        )

    db.delete(brand)
    db.commit()

    return {
        "message": "Brand deleted successfully.",
        "id": brand_id,
    }