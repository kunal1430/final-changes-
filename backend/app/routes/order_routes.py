from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.admin_security import get_current_admin_user, is_company_user
from app.database import get_db
from app.models import AdminUser, Order, User
from app.schemas import OrderCreate, OrderListResponse, OrderResponse, OrderUpdate
from app.customer_security import get_optional_current_customer_user

from app.services.notification_service import ( create_action_notification, create_admin_notification,)

router = APIRouter(prefix="/api/orders", tags=["Orders"])


def _today_string() -> str:
    return date.today().isoformat()


def _order_to_response(order: Order) -> dict:
    return {
        "id": order.id,
        "orderNumber": order.order_number,
        "company": order.company,
        "total": order.total,
        "status": order.status,
        "sortOrder": order.sort_order,
        "updatedAt": order.updated_at_text,
        "billingDetails": order.billing_details or {},
        "items": order.items or [],
        "subtotal": order.subtotal_amount,
        "orderTotal": order.order_total_amount,
        "totalQuantity": order.total_quantity,
        "paymentMethod": order.payment_method,
        "paymentStatus": getattr(order, "payment_status", "pending"),
        "razorpayPaymentId": getattr(order, "razorpay_payment_id", ""),
        "shipping": order.shipping,
        "cancellationReason": getattr(order, "cancellation_reason", "") or "",
         "cancellationNote": getattr(order, "cancellation_note", "") or "",
         "cancelledBy": getattr(order, "cancelled_by", "") or "",
         "cancelledAt": getattr(order, "cancelled_at_text", "") or "",
        "createdAt": order.created_at.isoformat() if order.created_at else None,
    }


def _get_next_order_number(db: Session) -> str:
    orders = db.query(Order).all()
    highest_number = 1000

    for order in orders:
        order_number = order.order_number or ""

        if not order_number.startswith("ORD-"):
            continue

        try:
            numeric_part = int(order_number.replace("ORD-", ""))
            highest_number = max(highest_number, numeric_part)
        except ValueError:
            continue

    return f"ORD-{highest_number + 1}"


def _get_next_sort_order(db: Session) -> int:
    current_count = db.query(Order).count()
    return current_count + 1


def _ensure_unique_order_number(
    db: Session,
    order_number: str,
    current_order_id: Optional[int] = None,
):
    query = db.query(Order).filter(Order.order_number == order_number)

    if current_order_id is not None:
        query = query.filter(Order.id != current_order_id)

    if query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Order number already exists.",
        )


def _build_order_company_display(payload: OrderCreate) -> str:
    company_value = (payload.company or "").strip()
    item_labels = []

    for item in payload.items or []:
        product_name = (
            item.get("name")
            or item.get("productName")
            or item.get("title")
            or "Product"
        )

        brand_name = (
            item.get("brand")
            or item.get("companyName")
            or item.get("company")
            or ""
        )

        if product_name and brand_name:
            item_labels.append(f"{product_name} - {brand_name}")
        elif product_name:
            item_labels.append(product_name)

    if item_labels:
        return ", ".join(item_labels)

    return company_value


def _get_order_customer_email(order: Order) -> str:
    billing_details = order.billing_details or {}
    return (
        billing_details.get("emailAddress")
        or billing_details.get("email")
        or ""
    ).strip().lower()


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_customer_user),
):    
    order_number = payload.orderNumber or _get_next_order_number(db)
    updated_at = payload.updatedAt or _today_string()
    sort_order = payload.sortOrder or _get_next_sort_order(db)

    _ensure_unique_order_number(db, order_number)

    order = Order(
        order_number=order_number,
        customer_id=current_user.id if current_user else None,
        customer_email=current_user.email if current_user else "",
        company=_build_order_company_display(payload),
        total=payload.total,
        status= "processing",
        sort_order=sort_order,
        updated_at_text=updated_at,
        billing_details=payload.billingDetails,
        items=payload.items,
        subtotal_amount=payload.subtotal,
        order_total_amount=payload.orderTotal,
        total_quantity=payload.totalQuantity,
        payment_method=payload.paymentMethod,
        shipping=payload.shipping,
    )

    db.add(order)
    db.commit()
    db.refresh(order)

    create_admin_notification(
        db=db,
        title=f"New order placed: {order.order_number}", notification_type="in-app",
    )

    db.commit()

    return _order_to_response(order)


@router.get("/customer/my-orders", response_model=OrderListResponse)
def get_customer_my_orders(
    email: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    customer_email = email.strip().lower()

    all_orders = db.query(Order).order_by(Order.id.desc()).all()

    matched_orders = [
        order
        for order in all_orders
        if _get_order_customer_email(order) == customer_email
    ]

    if status_filter and status_filter != "all":
        matched_orders = [
            order for order in matched_orders if order.status == status_filter
        ]

    total = len(matched_orders)
    paginated_orders = matched_orders[skip : skip + limit]

    return {
        "items": [_order_to_response(order) for order in paginated_orders],
        "total": total,
    }


@router.patch("/customer/my-orders/{order_id}/cancel", response_model=OrderResponse)
def cancel_customer_order(
    order_id: int,
    payload: dict,
    db: Session = Depends(get_db),
):
    email = (payload.get("email") or "").strip().lower()

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is required to cancel order.",
        )

    order = db.query(Order).filter(Order.id == order_id).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    if _get_order_customer_email(order) != email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can cancel only your own orders.",
        )

    if order.status in {"completed", "cancelled"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Completed or already cancelled orders cannot be cancelled.",
        )

    order.status = "cancelled"
    order.updated_at_text = _today_string()
    
    create_admin_notification(
        db=db,
        title=f"Order cancelled by customer: {order.order_number}", notification_type="in-app",
    )

    db.commit()
    db.refresh(order)

    return _order_to_response(order)


@router.get("", response_model=OrderListResponse)
def get_orders(
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = db.query(Order)

    if is_company_user(current_admin):
        if not (current_admin.company_name or "").strip():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company User account does not have a company name assigned.",
            )

        company_name = current_admin.company_name.strip()
        query = query.filter(Order.company.ilike(f"%{company_name}%"))

    if search:
        search_text = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Order.order_number.ilike(search_text),
                Order.company.ilike(search_text),
                Order.status.ilike(search_text),
            )
        )

    if status_filter and status_filter != "all":
        query = query.filter(Order.status == status_filter)

    total = query.count()

    orders = (
        query.order_by(Order.sort_order.asc(), Order.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "items": [_order_to_response(order) for order in orders],
        "total": total,
    }


@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    return _order_to_response(order)


@router.put("/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: int,
    payload: OrderUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    order = db.query(Order).filter(Order.id == order_id).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot update orders.",
        )
    
    old_status = order.status
    old_order_number = order.order_number

    update_data = payload.model_dump(exclude_unset=True)

    if "orderNumber" in update_data and update_data["orderNumber"]:
        _ensure_unique_order_number(
            db,
            update_data["orderNumber"],
            current_order_id=order.id,
        )
        order.order_number = update_data["orderNumber"]

    if "company" in update_data and update_data["company"] is not None:
        order.company = update_data["company"]

    if "total" in update_data and update_data["total"] is not None:
        order.total = update_data["total"]

    if "status" in update_data and update_data["status"] is not None:
        order.status = update_data["status"]

    if "sortOrder" in update_data and update_data["sortOrder"] is not None:
        order.sort_order = update_data["sortOrder"]

    if "updatedAt" in update_data and update_data["updatedAt"] is not None:
        order.updated_at_text = update_data["updatedAt"]
    else:
        order.updated_at_text = _today_string()

    if "billingDetails" in update_data and update_data["billingDetails"] is not None:
        order.billing_details = update_data["billingDetails"]

    if "items" in update_data and update_data["items"] is not None:
        order.items = update_data["items"]

    if "subtotal" in update_data and update_data["subtotal"] is not None:
        order.subtotal_amount = update_data["subtotal"]

    if "orderTotal" in update_data and update_data["orderTotal"] is not None:
        order.order_total_amount = update_data["orderTotal"]

    if "totalQuantity" in update_data and update_data["totalQuantity"] is not None:
        order.total_quantity = update_data["totalQuantity"]

    if "paymentMethod" in update_data and update_data["paymentMethod"] is not None:
        order.payment_method = update_data["paymentMethod"]

    if "shipping" in update_data and update_data["shipping"] is not None:
        order.shipping = update_data["shipping"]


    if old_status != order.status:
        create_action_notification(
            db=db,
            action=f"status changed from {old_status} to {order.status}", module="Order", entity_name=order.order_number, current_admin=current_admin, 
        )
    else:
        create_action_notification(
            db=db,
            action="updated",
            module="Order",
            entity_name=order.order_number or old_order_number,
            current_admin=current_admin,
        ) 
    db.commit()
    db.refresh(order)

    return _order_to_response(order)


@router.delete("/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin_user),
):
    order = db.query(Order).filter(Order.id == order_id).first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    if is_company_user(current_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company users cannot delete orders.",
        )

    order_number = order.order_number

    db.delete(order)

    create_action_notification(
        db=db,
        action="deleted",
        module="Order",
        entity_name=order_number,
        current_admin=current_admin,
    )
    
    db.commit()

    return {
        "message": "Order deleted successfully.",
        "id": order_id,
    }