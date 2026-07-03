from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.customer_security import get_current_customer_user
from app.database import get_db
from app.models import CustomerReview, Order, User

router = APIRouter(prefix="/api/customer/reviews", tags=["Customer Reviews"])


def review_to_response(review: CustomerReview) -> dict:
    return {
        "id": review.id,
        "orderId": review.order_id,
        "orderNumber": review.order_number or "",
        "productId": review.product_id,
        "productName": review.product_name or "",
        "brand": review.brand or "",
        "image": review.image or "",
        "rating": review.rating,
        "comment": review.comment or "",
        "status": review.status,
        "createdAt": review.created_at.isoformat() if review.created_at else None,
        "updatedAt": review.updated_at.isoformat() if review.updated_at else None,
    }


def get_order_item(order: Order, product_id: str):
    for item in order.items or []:
        if str(item.get("id")) == str(product_id):
            return item

    return None


@router.get("")
def get_customer_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    reviews = (
        db.query(CustomerReview)
        .filter(CustomerReview.user_id == current_user.id)
        .order_by(CustomerReview.id.desc())
        .all()
    )

    return {
        "items": [review_to_response(review) for review in reviews],
        "total": len(reviews),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_customer_review(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    order_id = payload.get("orderId")
    product_id = str(payload.get("productId") or "").strip()
    image = order_item.get("image") or ""
    rating = int(payload.get("rating") or 5)
    comment = (payload.get("comment") or "").strip()

    if not order_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order ID is required.",
        )

    if not product_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product ID is required.",
        )

    if rating < 1 or rating > 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rating should be between 1 and 5.",
        )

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

    if str(order.status or "").lower() != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only completed orders can be reviewed.",
        )

    order_item = get_order_item(order, product_id)

    if not order_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product was not found in this order.",
        )

    existing_review = (
        db.query(CustomerReview)
        .filter(
            CustomerReview.user_id == current_user.id,
            CustomerReview.order_id == order.id,
            CustomerReview.product_id == product_id,
        )
        .first()
    )

    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already reviewed this product from this order.",
        )

    product_name = (
        order_item.get("name")
        or order_item.get("productName")
        or order_item.get("title")
        or "Product"
    )

    brand = (
        order_item.get("brand")
        or order_item.get("companyName")
        or order_item.get("company")
        or ""
    )

    review = CustomerReview(
        user_id=current_user.id,
        order_id=order.id,
        order_number=order.order_number,
        product_id=product_id,
        product_name=product_name,
        brand=brand,
        image=image,
        rating=rating,
        comment=comment,
        status="active",
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return {
        "message": "Review submitted successfully.",
        "item": review_to_response(review),
    }


@router.put("/{review_id}")
def update_customer_review(
    review_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    review = (
        db.query(CustomerReview)
        .filter(CustomerReview.id == review_id, CustomerReview.user_id == current_user.id)
        .first()
    )

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found.",
        )

    if "rating" in payload:
        rating = int(payload.get("rating") or 5)

        if rating < 1 or rating > 5:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Rating should be between 1 and 5.",
            )

        review.rating = rating

    if "comment" in payload:
        review.comment = payload.get("comment") or ""

    db.commit()
    db.refresh(review)

    return {
        "message": "Review updated successfully.",
        "item": review_to_response(review),
    }


@router.delete("/{review_id}")
def delete_customer_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer_user),
):
    review = (
        db.query(CustomerReview)
        .filter(CustomerReview.id == review_id, CustomerReview.user_id == current_user.id)
        .first()
    )

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found.",
        )

    db.delete(review)
    db.commit()

    return {
        "message": "Review deleted successfully.",
        "id": review_id,
    }