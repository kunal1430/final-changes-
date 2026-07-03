from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text, JSON
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class CustomerCart(Base):
    __tablename__ = "customer_carts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, unique=True, nullable=False, index=True)
    items = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class CustomerWishlist(Base):
    __tablename__ = "customer_wishlists"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, unique=True, nullable=False, index=True)
    items = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class CustomerProfile(Base):
    __tablename__ = "customer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, unique=True, nullable=False, index=True)
    first_name = Column(String(120), nullable=True, default="")
    last_name = Column(String(120), nullable=True, default="")
    email = Column(String(255), nullable=True, default="")
    phone = Column(String(40), nullable=True, default="")
    address = Column(Text, nullable=True, default="")
    city = Column(String(120), nullable=True, default="")
    company_name = Column(String(255), nullable=True, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class  CustomerAddress(Base):
    __tablename__ = "customer_addresses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)

    label = Column(String(80), nullable=False, default="Home")
    full_name = Column(String(255), nullable=False, default="")
    phone = Column(String(40), nullable=False, default="")
    street_address = Column(Text, nullable=False, default="")
    apartment = Column(Text, nullable=True, default="")
    city = Column(String(120), nullable=False, default="")
    state = Column(String(120), nullable=True, default="")
    postal_code = Column(String(40), nullable=True, default="")
    country = Column(String(120), nullable=False, default="India")
    is_default = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class CustomerPaymentMethod(Base):
    __tablename__ = "customer_payment_methods"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)

    method_type = Column(String(40), nullable=False, default="card")
    provider = Column(String(80), nullable=False, default="Visa")
    card_holder_name = Column(String(255), nullable=False, default="")
    last_four = Column(String(4), nullable=False, default="")
    expiry_month = Column(String(2), nullable=False, default="")
    expiry_year = Column(String(4), nullable=False, default="")
    is_default = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    sku = Column(String(120), unique=True, nullable=False, index=True)

    manufacturer_part_number = Column(String(160), nullable=True, index=True)
    brand = Column(String(160), nullable=True, index=True)
    category = Column(String(160), nullable=True, index=True)
    vendor = Column(String(160), nullable=True)
    product_type = Column(String(120), nullable=True)

    short_description = Column(Text, nullable=True)
    long_description = Column(Text, nullable=True)

    product_status = Column(String(60), default="draft", index=True)
    approval_status = Column(String(60), default="pending", index=True)
    company_name = Column(String(255), nullable=True, default="", index=True)
    created_by_admin_id = Column(Integer, nullable=True, index=True)
    submitted_for_approval_at = Column(String(30), nullable=True)

    stock_status = Column(String(80), default="in_stock", index=True)

    image = Column(Text, nullable=True)

    categories = Column(JSON, default=dict)
    media = Column(JSON, default=dict)
    specifications = Column(JSON, default=list)
    documents = Column(JSON, default=list)
    commerce = Column(JSON, default=dict)
    related = Column(JSON, default=dict)
    seo = Column(JSON, default=dict)

    last_updated = Column(String(20), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )
    company_name = Column(String(255), nullable=True, default="", index=True)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)

    order_number = Column(String(40), unique=True, nullable=False, index=True)
    customer_id = Column(Integer, nullable=True, index=True)
    customer_email = Column(String(255), nullable=True, default="", index=True)
    company = Column(Text, nullable=False)
    total = Column(String(80), nullable=False, default="0")
    cancellation_reason = Column(String(255), nullable=True, default="")
    cancellation_note = Column(Text, nullable=True, default="")
    cancelled_by = Column(String(80), nullable=True, default="")
    cancelled_at_text = Column(String(30), nullable=True, default="")
    status = Column(String(40), nullable=False, default="processing", index=True)
    sort_order = Column(Integer, nullable=False, default=1)
    updated_at_text = Column(String(20), nullable=False)

    billing_details = Column(JSON, default=dict)
    items = Column(JSON, default=list)

    subtotal_amount = Column(String(80), nullable=False, default="0")
    order_total_amount = Column(String(80), nullable=False, default="0")
    total_quantity = Column(Integer, nullable=False, default=0)
    payment_method = Column(String(40), nullable=False, default="cash")
    shipping = Column(String(40), nullable=False, default="Free")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    razorpay_order_id = Column(String(120), nullable=True)
    razorpay_payment_id = Column(String(120), nullable=True)
    payment_status = Column(String(40), default="pending")

class CustomerReview(Base):
    __tablename__ = "customer_reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    order_id = Column(Integer, nullable=False, index=True)
    order_number = Column(String(80), nullable=True, default="")
    product_id = Column(String(120), nullable=False, index=True)
    product_name = Column(String(255), nullable=True, default="")
    brand = Column(String(160), nullable=True, default="")
    image = Column(Text, nullable=True, default="")
    rating = Column(Integer, nullable=False, default=5)
    comment = Column(Text, nullable=True, default="")
    status = Column(String(40), nullable=False, default="active", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), unique=True, nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    parent_category = Column(String(255), nullable=True, index=True)

    image = Column(Text, nullable=True)
    icon = Column(Text, nullable=True)

    short_description = Column(Text, nullable=True)
    long_description = Column(Text, nullable=True)

    product_count = Column(Integer, nullable=False, default=0)
    sort_order = Column(Integer, nullable=False, default=1)

    show_in_menu = Column(String(10), nullable=False, default="Yes")
    show_on_homepage = Column(String(10), nullable=False, default="No")
    status = Column(String(40), nullable=False, default="active", index=True)

    seo = Column(JSON, default=dict)

    updated_at_text = Column(String(20), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class Brand(Base):
    __tablename__ = "brands"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), unique=True, nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)

    logo = Column(Text, nullable=True, default="")
    description = Column(Text, nullable=True, default="")
    website_url = Column(Text, nullable=True, default="")
    contact_email = Column(String(255), nullable=True, default="")

    status = Column(String(40), nullable=False, default="active", index=True)
    show_on_homepage = Column(String(10), nullable=False, default="No")
    sort_order = Column(Integer, nullable=False, default=1)

    seo = Column(JSON, default=dict)
    updated_at_text = Column(String(20), nullable=False, default="")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    location = Column(String(80), nullable=False, default="Header", index=True)
    type = Column(String(80), nullable=False, default="Internal")
    link_url = Column(Text, nullable=True, default="")
    status = Column(String(40), nullable=False, default="active", index=True)
    sort_order = Column(Integer, nullable=False, default=1)
    updated_at_text = Column(String(20), nullable=False, default="")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class AdminUser(Base):
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)

    first_name = Column(String(120), nullable=False, default="")
    last_name = Column(String(120), nullable=False, default="")
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(40), nullable=True, default="")

    company_name = Column(String(255), nullable=True, default="")
    company_user_role = Column(String(80), nullable=True, default="")

    hashed_password = Column(String(255), nullable=False)

    role = Column(String(100), nullable=False, default="Admin")
    status = Column(String(40), nullable=False, default="active", index=True)

    last_login = Column(String(20), nullable=False, default="-")
    created_date = Column(String(20), nullable=False)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    company_name = Column(String(255), nullable=True, default="")


class MediaFile(Base):
    __tablename__ = "media_files"

    id = Column(Integer, primary_key=True, index=True)

    file_name = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    file_url = Column(Text, nullable=False)

    file_type = Column(String(50), nullable=False, default="other", index=True)
    mime_type = Column(String(150), nullable=True)
    file_size = Column(String(50), nullable=False, default="0 KB")
    file_size_bytes = Column(Integer, nullable=False, default=0)

    uploaded_by = Column(String(150), nullable=False, default="Admin User")
    company_name = Column(String(255), nullable=True, default="", index=True)
    uploaded_by_admin_id = Column(Integer, nullable=True, index=True)
    uploaded_at = Column(String(20), nullable=False)


    title = Column(String(255), nullable=False, default="Untitled File")
    alt_text = Column(Text, nullable=True)
    description = Column(Text, nullable=True)
    tags = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class ApprovalRequest(Base):
    __tablename__ = "approval_requests"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(String(80), unique=True, nullable=False, index=True)

    module = Column(String(80), nullable=False, default="product", index=True)
    entity_type = Column(String(80), nullable=False, default="product")
    entity_id = Column(Integer, nullable=False, index=True)
    entity_name = Column(String(255), nullable=False)

    company_name = Column(String(255), nullable=True, default="", index=True)

    submitted_by_id = Column(Integer, nullable=True, index=True)
    submitted_by_name = Column(String(255), nullable=True, default="")
    current_stage = Column(String(120), nullable=False, default="Product Review")
    assigned_approver = Column(String(120), nullable=False, default="Admin")

    status = Column(String(60), nullable=False, default="pending", index=True)
    submitted_date = Column(String(20), nullable=False)

    reviewed_by_id = Column(Integer, nullable=True)
    reviewed_by_name = Column(String(255), nullable=True, default="")
    reviewed_at = Column(String(30), nullable=True)
    review_note = Column(Text, nullable=True, default="")
    comments = Column(JSON, default=list)
    request_payload = Column(JSON, default=dict)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    domain = Column(String(255), nullable=True, default="")
    contact_email = Column(String(255), nullable=True, default="")
    status = Column(String(40), nullable=False, default="active", index=True)
    sort_order = Column(Integer, nullable=False, default=1)
    updated_at_text = Column(String(20), nullable=False, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    type = Column(String(80), nullable=False, default="email", index=True)
    recipient = Column(String(255), nullable=True, default="")
    status = Column(String(40), nullable=False, default="active", index=True)
    created_date = Column(String(20), nullable=False, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class FormSubmission(Base):
    __tablename__ = "form_submissions"

    id = Column(Integer, primary_key=True, index=True)
    form_name = Column(String(120), nullable=False, default="Contact Form")
    submitted_by = Column(String(255), nullable=False, default="")
    email = Column(String(255), nullable=False, default="", index=True)
    phone = Column(String(80), nullable=True, default="")
    message = Column(Text, nullable=True, default="")
    status = Column(String(40), nullable=False, default="new", index=True)
    submitted_at_text = Column(String(20), nullable=False, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )