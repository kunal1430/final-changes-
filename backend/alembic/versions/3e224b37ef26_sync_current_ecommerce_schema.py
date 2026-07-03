"""sync current ecommerce schema

Revision ID: 20260703_001
Revises:
Create Date: 2026-07-03
"""

from alembic import op


revision = "20260703_001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # ---------------------------------------------------------
    # Orders: payment + cancellation fields
    # ---------------------------------------------------------
    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS cancellation_reason VARCHAR(255) DEFAULT '';
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS cancellation_note TEXT DEFAULT '';
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS cancelled_by VARCHAR(80) DEFAULT '';
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS cancelled_at_text VARCHAR(30) DEFAULT '';
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(120);
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(120);
    """)

    op.execute("""
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS payment_status VARCHAR(40) DEFAULT 'pending';
    """)

    # ---------------------------------------------------------
    # Customer payment methods
    # ---------------------------------------------------------
    op.execute("""
        CREATE TABLE IF NOT EXISTS customer_payment_methods (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            method_type VARCHAR(40) NOT NULL DEFAULT 'card',
            provider VARCHAR(80) NOT NULL DEFAULT 'Visa',
            card_holder_name VARCHAR(255) NOT NULL DEFAULT '',
            last_four VARCHAR(4) NOT NULL DEFAULT '',
            expiry_month VARCHAR(2) NOT NULL DEFAULT '',
            expiry_year VARCHAR(4) NOT NULL DEFAULT '',
            is_default BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_customer_payment_methods_user_id
        ON customer_payment_methods(user_id);
    """)

    # ---------------------------------------------------------
    # Customer addresses
    # ---------------------------------------------------------
    op.execute("""
        CREATE TABLE IF NOT EXISTS customer_addresses (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            label VARCHAR(80) NOT NULL DEFAULT 'Home',
            full_name VARCHAR(255) NOT NULL DEFAULT '',
            phone VARCHAR(40) NOT NULL DEFAULT '',
            street_address TEXT NOT NULL DEFAULT '',
            apartment TEXT DEFAULT '',
            city VARCHAR(120) NOT NULL DEFAULT '',
            state VARCHAR(120) DEFAULT '',
            postal_code VARCHAR(40) DEFAULT '',
            country VARCHAR(120) NOT NULL DEFAULT 'India',
            is_default BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_customer_addresses_user_id
        ON customer_addresses(user_id);
    """)

    # ---------------------------------------------------------
    # Brands
    # ---------------------------------------------------------
    op.execute("""
        CREATE TABLE IF NOT EXISTS brands (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) UNIQUE NOT NULL,
            slug VARCHAR(255) UNIQUE NOT NULL,
            logo TEXT DEFAULT '',
            description TEXT DEFAULT '',
            website_url TEXT DEFAULT '',
            contact_email VARCHAR(255) DEFAULT '',
            status VARCHAR(40) NOT NULL DEFAULT 'active',
            show_on_homepage VARCHAR(10) NOT NULL DEFAULT 'No',
            sort_order INTEGER NOT NULL DEFAULT 1,
            seo JSONB DEFAULT '{}'::jsonb,
            updated_at_text VARCHAR(20) NOT NULL DEFAULT '',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_brands_name ON brands(name);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_brands_slug ON brands(slug);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_brands_status ON brands(status);
    """)

    # ---------------------------------------------------------
    # Menu items
    # ---------------------------------------------------------
    op.execute("""
        CREATE TABLE IF NOT EXISTS menu_items (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            slug VARCHAR(255) UNIQUE NOT NULL,
            location VARCHAR(80) NOT NULL DEFAULT 'Header',
            type VARCHAR(80) NOT NULL DEFAULT 'Internal',
            link_url TEXT DEFAULT '',
            status VARCHAR(40) NOT NULL DEFAULT 'active',
            sort_order INTEGER NOT NULL DEFAULT 1,
            updated_at_text VARCHAR(20) NOT NULL DEFAULT '',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_menu_items_title ON menu_items(title);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_menu_items_slug ON menu_items(slug);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_menu_items_location ON menu_items(location);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_menu_items_status ON menu_items(status);
    """)

    # ---------------------------------------------------------
    # Customer reviews
    # ---------------------------------------------------------
    op.execute("""
        CREATE TABLE IF NOT EXISTS customer_reviews (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            order_id INTEGER NOT NULL,
            order_number VARCHAR(80) DEFAULT '',
            product_id VARCHAR(120) NOT NULL,
            product_name VARCHAR(255) DEFAULT '',
            brand VARCHAR(160) DEFAULT '',
            image TEXT DEFAULT '',
            rating INTEGER NOT NULL DEFAULT 5,
            comment TEXT DEFAULT '',
            status VARCHAR(40) NOT NULL DEFAULT 'active',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_customer_reviews_user_id
        ON customer_reviews(user_id);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_customer_reviews_order_id
        ON customer_reviews(order_id);
    """)

    op.execute("""
        CREATE INDEX IF NOT EXISTS ix_customer_reviews_product_id
        ON customer_reviews(product_id);
    """)


def downgrade() -> None:
    # Keep downgrade conservative to avoid accidental data loss.
    # If needed, you can manually drop tables/columns later.
    pass