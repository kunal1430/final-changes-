from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser, Category
from app.schemas import (
    CategoryCreate,
    CategoryListResponse,
    CategoryResponse,
    CategoryUpdate,
)

from app.admin_security import get_current_admin_user, is_company_user
from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/categories", tags=["Categories"])


def _today_string() -> str:
    return date.today().isoformat()


def _category_to_response(category: Category) -> dict:
    return {
        "id": category.id,
        "name": category.name,
        "slug": category.slug,
        "parentCategory": category.parent_category or "",
        "image": category.image or "",
        "icon": category.icon or "",
        "shortDescription": category.short_description or "",
        "longDescription": category.long_description or "",
        "productCount": category.product_count or 0,
        "sortOrder": category.sort_order or 1,
        "showInMenu": category.show_in_menu or "Yes",
        "showOnHomepage": category.show_on_homepage or "No",
        "status": category.status or "active",
        "seo": category.seo or {},
        "updatedAt": category.updated_at_text or "",
        "createdAt": category.created_at.isoformat() if category.created_at else None,
    }


def _ensure_required_fields(name: str, slug: str):
    if not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category name is required.",
        )

    if not slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category slug is required.",
        )


def _ensure_unique_name_and_slug(
    db: Session,
    name: str,
    slug: str,
    current_category_id: Optional[int] = None,
):
    name_query = db.query(Category).filter(Category.name == name)
    slug_query = db.query(Category).filter(Category.slug == slug)

    if current_category_id is not None:
        name_query = name_query.filter(Category.id != current_category_id)
        slug_query = slug_query.filter(Category.id != current_category_id)

    if name_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category name already exists.",
        )

    if slug_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category slug already exists.",
        )


@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate, 
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
 
    if is_company_user(current_admin):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company users cannot create categories.",
            )

    payload_data = payload.model_dump()

    name = payload_data.get("name", "").strip()
    slug = payload_data.get("slug", "").strip()

    _ensure_required_fields(name, slug)
    _ensure_unique_name_and_slug(db, name, slug)

    category = Category(
        name=name,
        slug=slug,
        parent_category=payload_data.get("parentCategory", "").strip(),
        image=payload_data.get("image", ""),
        icon=payload_data.get("icon", ""),
        short_description=payload_data.get("shortDescription", ""),
        long_description=payload_data.get("longDescription", ""),
        product_count=int(payload_data.get("productCount") or 0),
        sort_order=int(payload_data.get("sortOrder") or 1),
        show_in_menu=payload_data.get("showInMenu") or "Yes",
        show_on_homepage=payload_data.get("showOnHomepage") or "No",
        status=payload_data.get("status") or "active",
        seo=payload_data.get("seo") or {},
        updated_at_text=payload_data.get("updatedAt") or _today_string(),
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    create_action_notification(
        db=db,
        action="created",
        module="Category",
        entity_name=category.name,
        current_admin=current_admin,
    )
    
    db.commit()
    return _category_to_response(category)


@router.get("", response_model=CategoryListResponse)
def get_categories(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    parent_category: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    show_in_menu: Optional[str] = Query(None),
    show_on_homepage: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(Category)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Category.name.ilike(search_text),
                Category.slug.ilike(search_text),
                Category.parent_category.ilike(search_text),
            )
        )

    if parent_category is not None and parent_category != "all":
        query = query.filter(Category.parent_category == parent_category)

    if status_filter and status_filter != "all":
        query = query.filter(Category.status == status_filter)

    if show_in_menu:
        query = query.filter(Category.show_in_menu == show_in_menu)

    if show_on_homepage:
        query = query.filter(Category.show_on_homepage == show_on_homepage)

    total = query.count()

    categories = (
        query.order_by(Category.sort_order.asc(), Category.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [_category_to_response(category) for category in categories],
        "total": total,
    }


@router.get("/{category_id}", response_model=CategoryResponse)
def get_category_by_id(category_id: int, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    return _category_to_response(category)


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot update categories.",
        )
    
    update_data = payload.model_dump(exclude_unset=True)
    
    old_status = category.status
    old_name = category.name

    next_name = update_data.get("name", category.name)
    next_slug = update_data.get("slug", category.slug)

    if next_name is not None:
        next_name = str(next_name).strip()

    if next_slug is not None:
        next_slug = str(next_slug).strip()

    _ensure_required_fields(next_name, next_slug)
    _ensure_unique_name_and_slug(db, next_name, next_slug, category.id)

    if "name" in update_data:
        category.name = next_name

    if "slug" in update_data:
        category.slug = next_slug

    if "parentCategory" in update_data:
        category.parent_category = update_data.get("parentCategory") or ""

    if "image" in update_data:
        category.image = update_data.get("image") or ""

    if "icon" in update_data:
        category.icon = update_data.get("icon") or ""

    if "shortDescription" in update_data:
        category.short_description = update_data.get("shortDescription") or ""

    if "longDescription" in update_data:
        category.long_description = update_data.get("longDescription") or ""

    if "productCount" in update_data:
        category.product_count = int(update_data.get("productCount") or 0)

    if "sortOrder" in update_data:
        category.sort_order = int(update_data.get("sortOrder") or 1)

    if "showInMenu" in update_data:
        category.show_in_menu = update_data.get("showInMenu") or "Yes"

    if "showOnHomepage" in update_data:
        category.show_on_homepage = update_data.get("showOnHomepage") or "No"

    if "status" in update_data:
        category.status = update_data.get("status") or "active"

    if "seo" in update_data:
        seo_value = update_data.get("seo")
        category.seo = seo_value.model_dump() if hasattr(seo_value, "model_dump") else seo_value or {}

    category.updated_at_text = update_data.get("updatedAt") or _today_string()
    
    if old_status != category.status:
        create_action_notification(
            db=db,
            action=f"status changed from {old_status} to {category.status}",
            module="Category",
            entity_name=category.name,
            current_admin=current_admin,
        )
    else:
        create_action_notification(
            db=db,
            action="updated",
            module="Category",
            entity_name=category.name or old_name,
            current_admin=current_admin,
        )

    db.commit()
    db.refresh(category)

    return _category_to_response(category)


@router.delete("/{category_id}")
def delete_category(
    category_id: int, 
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):

    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot delete categories.",
        )
    
    category_name = category.name

    db.delete(category)

    create_action_notification(
        db=db,
        action="deleted",
        module="Category",
        entity_name=category_name,
        current_admin=current_admin,
    )
    
    db.commit()

    return {
        "message": "Category deleted successfully.",
        "id": category_id,
    }