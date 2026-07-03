from datetime import date, datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser, ApprovalRequest, Company, Product, Order
from app.schemas import (
    ProductCreate,
    ProductListResponse,
    ProductResponse,
    ProductUpdate,
)

from app.admin_security import (
    get_current_admin_user,
    get_optional_current_admin_user,
    is_company_user,
)

from app.services.notification_service import create_action_notification

router = APIRouter(prefix="/api/products", tags=["Products"])


def _today_string() -> str:
    return date.today().isoformat()

def _now_string() -> str:
    return datetime.utcnow().isoformat()


def _admin_display_name(admin_user: AdminUser) -> str:
    full_name = f"{admin_user.first_name or ''} {admin_user.last_name or ''}".strip()
    return full_name or admin_user.email


def _ensure_company_name(current_admin: AdminUser):
    if is_company_user(current_admin) and not (current_admin.company_name or "").strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company User account does not have a company name assigned.",
        )


def _ensure_company_product_access(product: Product, current_admin: AdminUser):
    if not is_company_user(current_admin):
        return

    _ensure_company_name(current_admin)

    company_name = (current_admin.company_name or "").strip().lower()
    product_company_name = (product.company_name or "").strip().lower()
    product_brand = (product.brand or "").strip().lower()

    if product_company_name != company_name and product_brand != company_name:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can access only products from your company.",
        )


def _approval_request_to_response(approval_request: ApprovalRequest) -> dict:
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


def _create_or_update_product_approval_request(
    db: Session,
    product: Product,
    current_admin: AdminUser,
) -> ApprovalRequest:
    existing_request = (
        db.query(ApprovalRequest)
        .filter(
            ApprovalRequest.entity_type == "product",
            ApprovalRequest.entity_id == product.id,
            ApprovalRequest.status == "pending",
        )
        .first()
    )

    if existing_request:
        existing_request.entity_name = product.name
        existing_request.company_name = product.company_name or ""
        existing_request.submitted_by_id = current_admin.id
        existing_request.submitted_by_name = _admin_display_name(current_admin)
        existing_request.submitted_date = _today_string()
        existing_request.current_stage = "Product Review"
        existing_request.assigned_approver = "Admin"
        return existing_request

    request_id = f"REQ-PRODUCT-{product.id}-{int(datetime.utcnow().timestamp())}"

    approval_request = ApprovalRequest(
        request_id=request_id,
        module="product",
        entity_type="product",
        entity_id=product.id,
        entity_name=product.name,
        company_name=product.company_name or "",
        submitted_by_id=current_admin.id,
        submitted_by_name=_admin_display_name(current_admin),
        current_stage="Product Review",
        assigned_approver="Admin",
        status="pending",
        submitted_date=_today_string(),
        comments=[
            {
                "id": f"comment_{int(datetime.utcnow().timestamp())}",
                "by": _admin_display_name(current_admin),
                "text": "Product submitted for approval.",
                "date": _today_string(),
            }
        ],
    )

    db.add(approval_request)
    return approval_request

def _to_dict(value):
    if value is None:
        return {}

    if hasattr(value, "model_dump"):
        return value.model_dump()

    return value


def _to_list(value):
    if value is None:
        return []

    return [_to_dict(item) for item in value]


def _product_to_response(product: Product) -> dict:
    return {
        "id": product.id,
        "name": product.name,
        "slug": product.slug,
        "sku": product.sku,
        "manufacturerPartNumber": product.manufacturer_part_number or "",
        "brand": product.brand or "",
        "category": product.category or "",
        "vendor": product.vendor or "Internal",
        "productType": product.product_type or "Simple Product",
        "shortDescription": product.short_description or "",
        "longDescription": product.long_description or "",
        "productStatus": product.product_status or "draft",
        "approvalStatus": product.approval_status or "pending",
        "companyName": product.company_name or "",
        "stockStatus": product.stock_status or "in_stock",
        "image": product.image or "",
        "categories": product.categories or {},
        "media": product.media or {},
        "specifications": product.specifications or [],
        "documents": product.documents or [],
        "commerce": product.commerce or {},
        "related": product.related or {},
        "seo": product.seo or {},
        "lastUpdated": product.last_updated or "",
        "createdAt": product.created_at.isoformat() if product.created_at else None,
        "updatedAt": product.updated_at.isoformat() if product.updated_at else None,
    }


def _normalize_create_payload(payload: ProductCreate) -> dict:
    payload_data = payload.model_dump()

    media = payload_data.get("media") or {}
    categories = payload_data.get("categories") or {}
    commerce = payload_data.get("commerce") or {}

    image = payload_data.get("image") or media.get("mainImage") or ""
    category = payload_data.get("category") or categories.get("primaryCategory") or ""
    stock_status = (
        payload_data.get("stockStatus")
        or commerce.get("stockStatus")
        or "in_stock"
    )

    return {
        "name": payload_data.get("name", "").strip(),
        "slug": payload_data.get("slug", "").strip(),
        "sku": payload_data.get("sku", "").strip(),
        "manufacturer_part_number": payload_data.get(
            "manufacturerPartNumber", ""
        ).strip(),
        "brand": payload_data.get("brand", "").strip(),
        "category": category,
        "vendor": payload_data.get("vendor") or "Internal",
        "product_type": payload_data.get("productType") or "Simple Product",
        "short_description": payload_data.get("shortDescription") or "",
        "long_description": payload_data.get("longDescription") or "",
        "product_status": payload_data.get("productStatus") or "draft",
        "approval_status": payload_data.get("approvalStatus") or "pending",
        "company_name": payload_data.get("companyName") or "",
        "stock_status": stock_status,
        "image": image,
        "categories": categories,
        "media": media,
        "specifications": payload_data.get("specifications") or [],
        "documents": payload_data.get("documents") or [],
        "commerce": commerce,
        "related": payload_data.get("related") or {},
        "seo": payload_data.get("seo") or {},
        "last_updated": payload_data.get("lastUpdated") or _today_string(),
    }


def _ensure_required_product_fields(name: str, slug: str, sku: str):
    if not name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product name is required.",
        )

    if not slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product slug is required.",
        )

    if not sku:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product SKU is required.",
        )


def _ensure_unique_slug_and_sku(
    db: Session,
    slug: str,
    sku: str,
    current_product_id: Optional[int] = None,
):
    _ensure_required_product_fields(
        name="valid",
        slug=slug,
        sku=sku,
    )

    slug_query = db.query(Product).filter(Product.slug == slug)
    sku_query = db.query(Product).filter(Product.sku == sku)

    if current_product_id is not None:
        slug_query = slug_query.filter(Product.id != current_product_id)
        sku_query = sku_query.filter(Product.id != current_product_id)

    if slug_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product slug already exists.",
        )

    if sku_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product SKU already exists.",
        )


def _apply_update_payload(product: Product, payload: ProductUpdate) -> Product:
    update_data = payload.model_dump(exclude_unset=True)

    field_map = {
        "name": "name",
        "slug": "slug",
        "sku": "sku",
        "manufacturerPartNumber": "manufacturer_part_number",
        "brand": "brand",
        "category": "category",
        "vendor": "vendor",
        "productType": "product_type",
        "shortDescription": "short_description",
        "longDescription": "long_description",
        "productStatus": "product_status",
        "approvalStatus": "approval_status",
        "companyName": "company_name",
        "stockStatus": "stock_status",
        "image": "image",
        "categories": "categories",
        "media": "media",
        "specifications": "specifications",
        "documents": "documents",
        "commerce": "commerce",
        "related": "related",
        "seo": "seo",
        "lastUpdated": "last_updated",
    }

    for request_field, model_field in field_map.items():
        if request_field not in update_data:
            continue

        value = update_data[request_field]

        if request_field in {"categories", "media", "commerce", "related", "seo"}:
            value = _to_dict(value)

        if request_field in {"specifications", "documents"}:
            value = _to_list(value)

        setattr(product, model_field, value)

    if "media" in update_data:
        media = _to_dict(update_data.get("media"))
        if media.get("mainImage"):
            product.image = media.get("mainImage")

    if "categories" in update_data:
        categories = _to_dict(update_data.get("categories"))
        if categories.get("primaryCategory"):
            product.category = categories.get("primaryCategory")

    if "commerce" in update_data:
        commerce = _to_dict(update_data.get("commerce"))
        if commerce.get("stockStatus"):
            product.stock_status = commerce.get("stockStatus")

    product.last_updated = _today_string()

    return product


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    normalized_data = _normalize_create_payload(payload)

    if is_company_user(current_admin):
        _ensure_company_name(current_admin)

        if normalized_data.get("product_status") == "published":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company users cannot publish products directly.",
            )

        if normalized_data.get("approval_status") == "approved":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company users cannot approve products.",
            )

        normalized_data["company_name"] = current_admin.company_name or ""
        normalized_data["brand"] = current_admin.company_name or normalized_data.get("brand") or ""
        normalized_data["created_by_admin_id"] = current_admin.id

        if normalized_data.get("product_status") == "in_review":
            normalized_data["approval_status"] = "pending"
            normalized_data["submitted_for_approval_at"] = _now_string()
    else:
        normalized_data["created_by_admin_id"] = current_admin.id
    

    _ensure_required_product_fields(
        name=normalized_data["name"],
        slug=normalized_data["slug"],
        sku=normalized_data["sku"],
    )

    _ensure_unique_slug_and_sku(
        db=db,
        slug=normalized_data["slug"],
        sku=normalized_data["sku"],
    )

    product = Product(**normalized_data)

    db.add(product)
    db.commit()
    db.refresh(product)

    create_action_notification(
        db=db,
        action="created",
        module="Product",
        entity_name=product.name,
        current_admin=current_admin,
    )

    if product.product_status == "in_review":
        _create_or_update_product_approval_request(db, product, current_admin)

        create_action_notification(
            db=db,
            action="submitted for approval",  
            module="Product",
            entity_name=product.name,      
            current_admin=current_admin,
        )

        db.commit()
        db.refresh(product)
    return _product_to_response(product)

def _active_company_names(db: Session) -> list[str]:
    return [
        (company.name or "").strip().lower()
        for company in (
            db.query(Company)
            .filter(func.lower(func.trim(Company.status)) == "active")
            .all()
        )
        if (company.name or "").strip()
    ]


def _apply_storefront_visibility(query, db: Session):
    active_company_names = _active_company_names(db)

    query = query.filter(
        func.lower(func.trim(Product.product_status)) == "published",
        func.lower(func.trim(Product.approval_status)) == "approved",
    )

    if not active_company_names:
        return query.filter(Product.id == -1)

    return query.filter(
        or_(
            func.lower(func.trim(Product.company_name)).in_(active_company_names),
            func.lower(func.trim(Product.brand)).in_(active_company_names),
        )
    )


def _is_product_visible_on_storefront(product: Product, db: Session) -> bool:
    if not product:
        return False

    product_status = (product.product_status or "").strip().lower()
    approval_status = (product.approval_status or "").strip().lower()

    if product_status != "published":
        return False

    if approval_status != "approved":
        return False

    active_company_names = _active_company_names(db)

    product_company_name = (product.company_name or "").strip().lower()
    product_brand = (product.brand or "").strip().lower()

    return (
        product_company_name in active_company_names
        or product_brand in active_company_names
    )

@router.get("", response_model=ProductListResponse)
def get_products(
    db: Session = Depends(get_db),
    include_all: bool = Query(False),
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    brand: Optional[str] = Query(None),
    stock_status: Optional[str] = Query(None),
    product_status: Optional[str] = Query(None),
    approval_status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    current_admin: Optional[AdminUser] = Depends(get_optional_current_admin_user),
):
    query = db.query(Product)

    if include_all:
        if not current_admin:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Admin authentication is required.",
            )

        if is_company_user(current_admin):
            _ensure_company_name(current_admin)

            company_name = current_admin.company_name.strip()

            query = query.filter(
                or_(
                    Product.company_name.ilike(company_name),
                    Product.brand.ilike(company_name),
                )
             )
    else:
        query = _apply_storefront_visibility(query, db)

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_text),
                Product.sku.ilike(search_text),
                Product.manufacturer_part_number.ilike(search_text),
                Product.brand.ilike(search_text),
                Product.category.ilike(search_text),
            )
        )

    if category:
        query = query.filter(Product.category.ilike(f"%{category.strip()}%"))

    if brand:
        query = query.filter(Product.brand.ilike(f"%{brand.strip()}%"))

    if stock_status:
        query = query.filter(Product.stock_status == stock_status)

    if product_status:
        query = query.filter(Product.product_status == product_status)

    if approval_status:
        query = query.filter(Product.approval_status == approval_status)

    total = query.count()

    products = (
        query.order_by(Product.updated_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [_product_to_response(product) for product in products],
        "total": total,
    }


@router.get("/search", response_model=ProductListResponse)
def search_products(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
):
    search_text = f"%{q.strip()}%"

    query = db.query(Product)

    query = _apply_storefront_visibility(query, db)

    query = query.filter(
        or_(
            Product.name.ilike(search_text),
            Product.sku.ilike(search_text),
            Product.manufacturer_part_number.ilike(search_text),
            Product.brand.ilike(search_text),
            Product.category.ilike(search_text),
        )
    )

    products = query.order_by(Product.updated_at.desc()).all()

    return {
        "items": [_product_to_response(product) for product in products],
        "total": len(products),
    }


@router.get("/category/{category_name}", response_model=ProductListResponse)
def get_products_by_category(
    category_name: str,
    db: Session = Depends(get_db),
):
    query = db.query(Product)

    query = _apply_storefront_visibility(query, db)

    query = query.filter(
        Product.category.ilike(f"%{category_name}%")
    )

    products = query.order_by(Product.updated_at.desc()).all()

    return {
        "items": [_product_to_response(product) for product in products],
        "total": len(products),
    }


@router.get("/slug/{slug}", response_model=ProductResponse)
def get_product_by_slug(
    slug: str,
    db: Session = Depends(get_db),
    current_admin: Optional[AdminUser] = Depends(get_optional_current_admin_user),
):
    product = db.query(Product).filter(Product.slug == slug).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    if current_admin:
        _ensure_company_product_access(product, current_admin)
        return _product_to_response(product)

    if not _is_product_visible_on_storefront(product, db):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    return _product_to_response(product)


@router.get("/best-selling", response_model=ProductListResponse)
def get_best_selling_products(
    db: Session = Depends(get_db),
    limit: int = Query(15, ge=1, le=50),
    days: int = Query(30, ge=1, le=365),
):
    try:
        cutoff_date = datetime.utcnow() - timedelta(days=days)

        orders = (
            db.query(Order)
            .filter(Order.created_at >= cutoff_date)
            .filter(Order.status != "cancelled")
            .all()
        )

        product_sales = {}

        for order in orders:
            items = order.items if isinstance(order.items, list) else []

            for item in items:
                product_id = item.get("id") or item.get("productId")

                if not product_id:
                    continue

                try:
                    product_id = int(product_id)
                except:
                    continue

                quantity = int(item.get("quantity") or 1)

                product_sales[product_id] = (
                    product_sales.get(product_id, 0) + quantity
                )

        if not product_sales:
            return {
                "items": [],
                "total": 0,
            }

        sorted_ids = sorted(
            product_sales.keys(),
            key=lambda x: product_sales[x],
            reverse=True
        )

        products = db.query(Product).filter(Product.id.in_(sorted_ids)).all()

        product_map = {p.id: p for p in products}

        result = []

        for pid in sorted_ids:
            product = product_map.get(pid)

            if not product:
                continue

            result.append(product)

            if len(result) >= limit:
                break

        return {
            "items": [_product_to_response(p) for p in result],
            "total": len(result),
        }

    except Exception as e:
        print("❌ Error in best-selling:", str(e))  # ✅ will show error in terminal
        return {
            "items": [],
            "total": 0,
        }

@router.get("/{product_id}", response_model=ProductResponse)
def get_product_by_id(
    product_id: int, 
    db: Session = Depends(get_db),
    current_admin: Optional[AdminUser] = Depends(get_optional_current_admin_user),
):                   
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    if current_admin:
        _ensure_company_product_access(product, current_admin)
        return _product_to_response(product)

    if not _is_product_visible_on_storefront(product, db):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    return _product_to_response(product)


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    
    _ensure_company_product_access(product, current_admin)
    update_data = payload.model_dump(exclude_unset=True)

    if is_company_user(current_admin):
        if product.product_status == "published" or product.approval_status == "approved":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Approved or published products cannot be edited by Company Users.",
            )

        requested_status = update_data.get("productStatus")
        requested_approval = update_data.get("approvalStatus")

        if requested_status == "published" or requested_approval == "approved":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company users cannot publish or approve products.",
            )

        update_data["companyName"] = current_admin.company_name or ""

    next_name = update_data.get("name") if update_data.get("name") is not None else product.name
    next_slug = update_data.get("slug") if update_data.get("slug") is not None else product.slug
    next_sku = update_data.get("sku") if update_data.get("sku") is not None else product.sku

    _ensure_required_product_fields(
        name=next_name,
        slug=next_slug,
        sku=next_sku,
    )

    _ensure_unique_slug_and_sku(
        db=db,
        slug=next_slug,
        sku=next_sku,
        current_product_id=product.id,
    )

    old_product_status = product.product_status
    old_approval_status = product.approval_status

    updated_product = _apply_update_payload(product, payload)

    notification_action = "updated"

    if updated_product.product_status == "published":
        notification_action = "published"

    if updated_product.product_status == "archived":
        notification_action = "archived"

    if updated_product.product_status == "rejected":
        notification_action = "rejected"

    create_action_notification(
        db=db,
        action=notification_action,
        module="Product",
        entity_name=updated_product.name,
        current_admin=current_admin,
    )

    if updated_product.product_status == "in_review":
        updated_product.approval_status = "pending"
        updated_product.submitted_for_approval_at = _now_string()
        _create_or_update_product_approval_request(db, updated_product, current_admin)

        if old_product_status != "in_review":
            create_action_notification(
                db=db,
                action="submitted for approval",
                module="Product",
                entity_name=updated_product.name,
                current_admin=current_admin,
            )

    db.commit()
    db.refresh(updated_product)

    return _product_to_response(updated_product)

@router.post("/{product_id}/submit-approval")
def submit_product_for_approval(
    product_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    _ensure_company_product_access(product, current_admin)

    if product.product_status == "published" or product.approval_status == "approved":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Approved or published products cannot be submitted again.",
        )

    product.product_status = "in_review"
    product.approval_status = "pending"
    product.submitted_for_approval_at = _now_string()
    product.last_updated = _today_string()

    approval_request = _create_or_update_product_approval_request(
        db,
        product,
        current_admin,
    )

    create_action_notification(
        db=db,
        action="submitted for approval",
        module="Product",
        entity_name=product.name,
        current_admin=current_admin,
    )

    db.commit()
    db.refresh(product)
    db.refresh(approval_request)

    return {
        "message": "Product submitted for approval.",
        "product": _product_to_response(product),
        "approvalRequest": _approval_request_to_response(approval_request),
    }

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot delete products.",
        )

    product_name = product.name
    db.delete(product)
    db.commit()

    create_action_notification(
        db=db,
        action="Deleted",
        module="Product",
        entity_name=product.name,
        current_admin=current_admin,
    )
    
    db.commit()

    return {
        "message": "Product deleted successfully.",
        "id": product_id,
    }