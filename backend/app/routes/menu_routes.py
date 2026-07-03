from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, func
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user
from app.database import get_db
from app.models import AdminUser, MenuItem
from app.schemas import (
    MenuItemCreate,
    MenuItemListResponse,
    MenuItemResponse,
    MenuItemUpdate,
)

router = APIRouter(prefix="/api/menu-items", tags=["Menu Items"])


def _today_string() -> str:
    return date.today().isoformat()


def _menu_item_to_response(item: MenuItem) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "slug": item.slug,
        "location": item.location,
        "type": item.type,
        "linkUrl": item.link_url or "",
        "status": item.status,
        "sortOrder": item.sort_order,
        "updatedAt": item.updated_at_text or "",
        "createdAt": item.created_at.isoformat() if item.created_at else None,
    }


def _ensure_unique_slug(
    db: Session,
    slug: str,
    current_menu_id: Optional[int] = None,
):
    query = db.query(MenuItem).filter(func.lower(MenuItem.slug) == slug.lower())

    if current_menu_id is not None:
        query = query.filter(MenuItem.id != current_menu_id)

    if query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Menu slug already exists.",
        )


@router.get("", response_model=MenuItemListResponse)
def get_menu_items(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(MenuItem)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                MenuItem.title.ilike(search_text),
                MenuItem.slug.ilike(search_text),
                MenuItem.link_url.ilike(search_text),
            )
        )

    if location and location != "all":
        query = query.filter(MenuItem.location == location)

    if status_filter and status_filter != "all":
        query = query.filter(MenuItem.status == status_filter)

    total = query.count()

    items = (
        query.order_by(MenuItem.sort_order.asc(), MenuItem.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [_menu_item_to_response(item) for item in items],
        "total": total,
    }


@router.post("", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    payload: MenuItemCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    _ensure_unique_slug(db, payload.slug.strip())

    item = MenuItem(
        title=payload.title.strip(),
        slug=payload.slug.strip(),
        location=payload.location or "Header",
        type=payload.type or "Internal",
        link_url=payload.linkUrl or "",
        status=payload.status or "active",
        sort_order=payload.sortOrder or 1,
        updated_at_text=payload.updatedAt or _today_string(),
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return _menu_item_to_response(item)


@router.put("/{menu_id}", response_model=MenuItemResponse)
def update_menu_item(
    menu_id: int,
    payload: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    item = db.query(MenuItem).filter(MenuItem.id == menu_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    next_slug = update_data.get("slug", item.slug)
    _ensure_unique_slug(db, next_slug.strip(), current_menu_id=item.id)

    if "title" in update_data:
        item.title = update_data["title"].strip()

    if "slug" in update_data:
        item.slug = update_data["slug"].strip()

    if "location" in update_data:
        item.location = update_data["location"] or "Header"

    if "type" in update_data:
        item.type = update_data["type"] or "Internal"

    if "linkUrl" in update_data:
        item.link_url = update_data["linkUrl"] or ""

    if "status" in update_data:
        item.status = update_data["status"] or "active"

    if "sortOrder" in update_data:
        item.sort_order = update_data["sortOrder"] or 1

    item.updated_at_text = update_data.get("updatedAt") or _today_string()

    db.commit()
    db.refresh(item)

    return _menu_item_to_response(item)


@router.delete("/{menu_id}")
def delete_menu_item(
    menu_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    item = db.query(MenuItem).filter(MenuItem.id == menu_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found.",
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Menu item deleted successfully.",
        "id": menu_id,
    }