from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date

from app.customer_security import get_current_customer_user
from app.database import get_db
from app.models import CustomerCart, CustomerProfile, CustomerWishlist, Order, User
from app.auth import hash_password, verify_password
from app.services.notification_service import create_admin_notification
from app.models import (
    CustomerCart,
    CustomerProfile,
    CustomerWishlist,
    CustomerPaymentMethod,
    CustomerAddress,
    Order,
    User,
)

router = APIRouter(prefix="/api/customer", tags=["Customer Data"])


def get_or_create_cart(db: Session, user: User) -> CustomerCart:
    cart = db.query(CustomerCart).filter(CustomerCart.user_id == user.id).first()

    if cart:
        return cart

    cart = CustomerCart(user_id=user.id, items=[])
    db.add(cart)
    db.commit()
    db.refresh(cart)

    return cart


def get_or_create_wishlist(db: Session, user: User) -> CustomerWishlist:
    wishlist = (
        db.query(CustomerWishlist)
        .filter(CustomerWishlist.user_id == user.id)
        .first()
    )

    if wishlist:
        return wishlist

    wishlist = CustomerWishlist(user_id=user.id, items=[])
    db.add(wishlist)
    db.commit()
    db.refresh(wishlist)

    return wishlist


def get_or_create_profile(db: Session, user: User) -> CustomerProfile:
    profile = (
        db.query(CustomerProfile)
        .filter(CustomerProfile.user_id == user.id)
        .first()
    )

    if profile:
        return profile

    name_parts = (user.name or "").split(" ", 1)

    profile = CustomerProfile(
        user_id=user.id,
        first_name=name_parts[0] if name_parts else "",
        last_name=name_parts[1] if len(name_parts) > 1 else "",
        email=user.email,
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


@router.get("/cart")
def get_customer_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    cart = get_or_create_cart(db, current_user)

    return {
        "items": cart.items or [],
    }


@router.put("/cart")
def update_customer_cart(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    cart = get_or_create_cart(db, current_user)
    cart.items = payload.get("items") or []

    db.commit()
    db.refresh(cart)

    return {
        "items": cart.items or [],
    }


@router.delete("/cart")
def clear_customer_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    cart = get_or_create_cart(db, current_user)
    cart.items = []

    db.commit()

    return {
        "items": [],
    }


@router.get("/wishlist")
def get_customer_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    wishlist = get_or_create_wishlist(db, current_user)

    return {
        "items": wishlist.items or [],
    }


@router.put("/wishlist")
def update_customer_wishlist(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    wishlist = get_or_create_wishlist(db, current_user)
    wishlist.items = payload.get("items") or []

    db.commit()
    db.refresh(wishlist)

    return {
        "items": wishlist.items or [],
    }


@router.delete("/wishlist")
def clear_customer_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    wishlist = get_or_create_wishlist(db, current_user)
    wishlist.items = []

    db.commit()

    return {
        "items": [],
    }


@router.get("/profile")
def get_customer_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    profile = get_or_create_profile(db, current_user)

    return {
        "id": profile.id,
        "firstName": profile.first_name or "",
        "lastName": profile.last_name or "",
        "email": profile.email or current_user.email,
        "phone": profile.phone or "",
        "address": profile.address or "",
        "city": profile.city or "",
        "companyName": profile.company_name or "",
    }


@router.put("/profile")
def update_customer_profile(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    profile = get_or_create_profile(db, current_user)

    profile.first_name = payload.get("firstName") or ""
    profile.last_name = payload.get("lastName") or ""
    profile.email = payload.get("email") or current_user.email
    profile.phone = payload.get("phone") or ""
    profile.address = payload.get("address") or ""
    profile.city = payload.get("city") or ""
    profile.company_name = payload.get("companyName") or ""

    db.commit()
    db.refresh(profile)

    return {
        "id": profile.id,
        "firstName": profile.first_name or "",
        "lastName": profile.last_name or "",
        "email": profile.email or current_user.email,
        "phone": profile.phone or "",
        "address": profile.address or "",
        "city": profile.city or "",
        "companyName": profile.company_name or "",
    }


@router.get("/orders")
def get_customer_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    orders = (
        db.query(Order)
        .filter(Order.customer_id == current_user.id)
        .order_by(Order.id.desc())
        .all()
    )

    return {
        "items": [
            {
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
                "shipping": order.shipping,
                "createdAt": order.created_at.isoformat() if order.created_at else None,
                "cancellationReason": getattr(order, "cancellation_reason", "") or "",
                "cancellationNote": getattr(order, "cancellation_note", "") or "",
                "cancelledBy": getattr(order, "cancelled_by", "") or "",
                "cancelledAt": getattr(order, "cancelled_at_text", "") or "",
                "paymentStatus": getattr(order, "payment_status", "pending"),
                "razorpayPaymentId": getattr(order, "razorpay_payment_id", ""),
            }
            for order in orders
        ],
        "total": len(orders),
    }


@router.patch("/orders/{order_id}/cancel")
def cancel_customer_order(
    order_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.customer_id == current_user.id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )

    if order.status in {"completed", "cancelled"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Completed or already cancelled orders cannot be cancelled.",
        )

    cancellation_reason = (payload.get("reason") or "").strip()
    cancellation_note = (payload.get("note") or "").strip()

    if not cancellation_reason:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cancellation reason is required.",
        )

    if cancellation_reason == "Other" and not cancellation_note:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter cancellation note for Other reason.",
        )

    order.status = "cancelled"
    order.updated_at_text = date.today().isoformat()
    order.cancellation_reason = cancellation_reason
    order.cancellation_note = cancellation_note
    order.cancelled_by = "customer"
    order.cancelled_at_text = date.today().isoformat()

    notification_title = (
        f"Order cancelled by customer: {order.order_number}. "
        f"Reason: {cancellation_reason}"
    )

    if cancellation_note:
        notification_title += f" | Note: {cancellation_note}"

    create_admin_notification(
        db=db,
        title=notification_title,
        notification_type="in-app",
    )

    db.commit()
    db.refresh(order)

    return {
        "id": order.id,
        "orderNumber": order.order_number,
        "status": order.status,
        "items": order.items or [],
        "cancellationReason": order.cancellation_reason or "",
        "cancellationNote": order.cancellation_note or "",
        "cancelledBy": order.cancelled_by or "",
        "cancelledAt": order.cancelled_at_text or "",
    }
@router.put("/password")
def update_customer_password(  
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    current_password = payload.get("currentPassword") or ""
    new_password = payload.get("newPassword") or ""
    confirm_password = payload.get("confirmPassword") or ""

    if not current_password or not new_password or not confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password, new password, and confirm password are required.",
        )

    if len(new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters.",
        )

    if new_password != confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password and confirm password do not match.",
        )

    if not verify_password(current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )

    current_user.hashed_password = hash_password(new_password)

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Password updated successfully.",
    }

@router.get("/payment-methods")
def get_customer_payment_methods(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    methods = (
        db.query(CustomerPaymentMethod)
        .filter(CustomerPaymentMethod.user_id == current_user.id)
        .order_by(CustomerPaymentMethod.is_default.desc(), CustomerPaymentMethod.id.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": method.id,
                "methodType": method.method_type,
                "provider": method.provider,
                "cardHolderName": method.card_holder_name,
                "lastFour": method.last_four,
                "expiryMonth": method.expiry_month,
                "expiryYear": method.expiry_year,
                "isDefault": method.is_default,
            }
            for method in methods
        ]
    }


@router.post("/payment-methods")
def create_customer_payment_method(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    card_number = "".join(filter(str.isdigit, payload.get("cardNumber", "")))

    if len(card_number) < 4:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid card number.",
        )

    existing_count = (
        db.query(CustomerPaymentMethod)
        .filter(CustomerPaymentMethod.user_id == current_user.id)
        .count()
    )

    is_default = existing_count == 0 or bool(payload.get("isDefault"))

    if is_default:
        db.query(CustomerPaymentMethod).filter(
            CustomerPaymentMethod.user_id == current_user.id
        ).update({"is_default": False})

    method = CustomerPaymentMethod(
        user_id=current_user.id,
        method_type=payload.get("methodType") or "card",
        provider=payload.get("provider") or "Visa",
        card_holder_name=payload.get("cardHolderName") or "",
        last_four=card_number[-4:],
        expiry_month=payload.get("expiryMonth") or "",
        expiry_year=payload.get("expiryYear") or "",
        is_default=is_default,
    )

    db.add(method)
    db.commit()
    db.refresh(method)

    return {
        "id": method.id,
        "methodType": method.method_type,
        "provider": method.provider,
        "cardHolderName": method.card_holder_name,
        "lastFour": method.last_four,
        "expiryMonth": method.expiry_month,
        "expiryYear": method.expiry_year,
        "isDefault": method.is_default,
    }


@router.patch("/payment-methods/{method_id}/default")
def set_default_customer_payment_method(
    method_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    method = (
        db.query(CustomerPaymentMethod)
        .filter(
            CustomerPaymentMethod.id == method_id,
            CustomerPaymentMethod.user_id == current_user.id,
        )
        .first()
    )

    if not method:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment method not found.",
        )

    db.query(CustomerPaymentMethod).filter(
        CustomerPaymentMethod.user_id == current_user.id
    ).update({"is_default": False})

    method.is_default = True

    db.commit()

    return {
        "message": "Default payment method updated.",
    }


@router.delete("/payment-methods/{method_id}")
def delete_customer_payment_method(
    method_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    method = (
        db.query(CustomerPaymentMethod)
        .filter(
            CustomerPaymentMethod.id == method_id,
            CustomerPaymentMethod.user_id == current_user.id,
        )
        .first()
    )

    if not method:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment method not found.",
        )

    db.delete(method)
    db.commit()

    return {
        "message": "Payment method deleted.",
        "id": method_id,
    }

@router.get("/addresses")
def get_customer_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    addresses = (
        db.query(CustomerAddress)
        .filter(CustomerAddress.user_id == current_user.id)
        .order_by(CustomerAddress.is_default.desc(), CustomerAddress.id.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": address.id,
                "label": address.label,
                "fullName": address.full_name,
                "phone": address.phone,
                "streetAddress": address.street_address,
                "apartment": address.apartment or "",
                "city": address.city,
                "state": address.state or "",
                "postalCode": address.postal_code or "",
                "country": address.country,
                "isDefault": address.is_default,
            }
            for address in addresses
        ]
    }


@router.post("/addresses")
def create_customer_address(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    required_fields = ["fullName", "phone", "streetAddress", "city"]

    for field in required_fields:
        if not str(payload.get(field) or "").strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{field} is required.",
            )

    existing_count = (
        db.query(CustomerAddress)
        .filter(CustomerAddress.user_id == current_user.id)
        .count()
    )

    is_default = existing_count == 0 or bool(payload.get("isDefault"))

    if is_default:
        db.query(CustomerAddress).filter(
            CustomerAddress.user_id == current_user.id
        ).update({"is_default": False})

    address = CustomerAddress(
        user_id=current_user.id,
        label=payload.get("label") or "Home",
        full_name=payload.get("fullName") or "",
        phone=payload.get("phone") or "",
        street_address=payload.get("streetAddress") or "",
        apartment=payload.get("apartment") or "",
        city=payload.get("city") or "",
        state=payload.get("state") or "",
        postal_code=payload.get("postalCode") or "",
        country=payload.get("country") or "India",
        is_default=is_default,
    )

    db.add(address)
    db.commit()
    db.refresh(address)

    return {
        "id": address.id,
        "label": address.label,
        "fullName": address.full_name,
        "phone": address.phone,
        "streetAddress": address.street_address,
        "apartment": address.apartment or "",
        "city": address.city,
        "state": address.state or "",
        "postalCode": address.postal_code or "",
        "country": address.country,
        "isDefault": address.is_default,
    }


@router.put("/addresses/{address_id}")
def update_customer_address(
    address_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    address = (
        db.query(CustomerAddress)
        .filter(
            CustomerAddress.id == address_id,
            CustomerAddress.user_id == current_user.id,
        )
        .first()
    )

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found.",
        )

    is_default = bool(payload.get("isDefault"))

    if is_default:
        db.query(CustomerAddress).filter(
            CustomerAddress.user_id == current_user.id
        ).update({"is_default": False})

    address.label = payload.get("label") or "Home"
    address.full_name = payload.get("fullName") or ""
    address.phone = payload.get("phone") or ""
    address.street_address = payload.get("streetAddress") or ""
    address.apartment = payload.get("apartment") or ""
    address.city = payload.get("city") or ""
    address.state = payload.get("state") or ""
    address.postal_code = payload.get("postalCode") or ""
    address.country = payload.get("country") or "India"

    if is_default:
        address.is_default = True

    db.commit()
    db.refresh(address)

    return {
        "id": address.id,
        "label": address.label,
        "fullName": address.full_name,
        "phone": address.phone,
        "streetAddress": address.street_address,
        "apartment": address.apartment or "",
        "city": address.city,
        "state": address.state or "",
        "postalCode": address.postal_code or "",
        "country": address.country,
        "isDefault": address.is_default,
    }


@router.patch("/addresses/{address_id}/default")
def set_default_customer_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    address = (
        db.query(CustomerAddress)
        .filter(
            CustomerAddress.id == address_id,
            CustomerAddress.user_id == current_user.id,
        )
        .first()
    )

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found.",
        )

    db.query(CustomerAddress).filter(
        CustomerAddress.user_id == current_user.id
    ).update({"is_default": False})

    address.is_default = True

    db.commit()

    return {
        "message": "Default address updated.",
    }


@router.delete("/addresses/{address_id}")
def delete_customer_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    address = (
        db.query(CustomerAddress)
        .filter(
            CustomerAddress.id == address_id,
            CustomerAddress.user_id == current_user.id,
        )
        .first()
    )

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found.",
        )

    db.delete(address)
    db.commit()

    return {
        "message": "Address deleted.",
        "id": address_id,
    }