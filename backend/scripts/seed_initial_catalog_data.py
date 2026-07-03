from pathlib import Path
import sys
from datetime import date

# Make backend/app importable when running script directly
BACKEND_ROOT = Path(__file__).resolve().parents[1]
sys.path.append(str(BACKEND_ROOT))

from app.database import SessionLocal
from app.models import Brand, Category, Company, Product


def today_string() -> str:
    return date.today().isoformat()


def slugify(value: str) -> str:
    return (
        str(value or "")
        .strip()
        .lower()
        .replace("&", "and")
        .replace(".", "")
        .replace("'", "")
        .replace("’", "")
        .replace("/", "-")
        .replace("_", "-")
        .replace(" ", "-")
    )


def normalize_price(value) -> str:
    if value is None:
        return "0"

    text = str(value).replace("$", "").replace(",", "").strip()

    try:
        return str(float(text))
    except ValueError:
        return "0"


def get_or_create_company(db, name: str):
    clean_name = str(name or "").strip()

    if not clean_name:
        return None

    existing_company = (
        db.query(Company)
        .filter(Company.name == clean_name)
        .first()
    )

    if existing_company:
        if existing_company.status != "active":
            existing_company.status = "active"
        return existing_company

    company = Company(
        name=clean_name,
        slug=slugify(clean_name),
        domain="",
        contact_email="",
        status="active",
        sort_order=1,
        updated_at_text=today_string(),
    )

    db.add(company)
    db.flush()

    return company


def get_or_create_brand(db, name: str, sort_order: int = 1):
    clean_name = str(name or "").strip()

    if not clean_name:
        return None

    existing_brand = (
        db.query(Brand)
        .filter(Brand.name == clean_name)
        .first()
    )

    if existing_brand:
        if existing_brand.status != "active":
            existing_brand.status = "active"
        return existing_brand

    brand = Brand(
        name=clean_name,
        slug=slugify(clean_name),
        logo="",
        description=f"{clean_name} brand imported from existing catalog data.",
        website_url="",
        contact_email="",
        status="active",
        show_on_homepage="Yes",
        sort_order=sort_order,
        seo={
            "metaTitle": clean_name,
            "metaDescription": f"Shop products from {clean_name}.",
            "canonicalUrl": f"/brands/{slugify(clean_name)}",
            "ogImage": "",
        },
        updated_at_text=today_string(),
    )

    db.add(brand)
    db.flush()

    # Important for storefront visibility in your product_routes.py
    get_or_create_company(db, clean_name)

    return brand


def get_or_create_category(db, name: str, sort_order: int = 1):
    clean_name = str(name or "").strip()

    if not clean_name:
        return None

    existing_category = (
        db.query(Category)
        .filter(Category.name == clean_name)
        .first()
    )

    if existing_category:
        if existing_category.status != "active":
            existing_category.status = "active"
        return existing_category

    category = Category(
        name=clean_name,
        slug=slugify(clean_name),
        parent_category="",
        image="",
        icon="",
        short_description=f"{clean_name} products imported from existing catalog data.",
        long_description=f"Browse {clean_name} products available in the store.",
        product_count=0,
        sort_order=sort_order,
        show_in_menu="Yes",
        show_on_homepage="Yes",
        status="active",
        seo={
            "metaTitle": clean_name,
            "metaDescription": f"Browse {clean_name} products.",
            "canonicalUrl": f"/search?category={slugify(clean_name)}",
            "ogImage": "",
        },
        updated_at_text=today_string(),
    )

    db.add(category)
    db.flush()

    return category


def create_or_update_product(db, payload: dict):
    sku = payload["sku"]
    slug = payload["slug"]

    existing_product = (
        db.query(Product)
        .filter((Product.sku == sku) | (Product.slug == slug))
        .first()
    )

    if existing_product:
        # Keep it idempotent: update existing product instead of duplicating
        existing_product.name = payload["name"]
        existing_product.slug = payload["slug"]
        existing_product.sku = payload["sku"]
        existing_product.manufacturer_part_number = payload.get("manufacturer_part_number", "")
        existing_product.brand = payload.get("brand", "")
        existing_product.category = payload.get("category", "")
        existing_product.vendor = payload.get("vendor", "Internal")
        existing_product.product_type = payload.get("product_type", "Simple Product")
        existing_product.short_description = payload.get("short_description", "")
        existing_product.long_description = payload.get("long_description", "")
        existing_product.product_status = payload.get("product_status", "published")
        existing_product.approval_status = payload.get("approval_status", "approved")
        existing_product.company_name = payload.get("company_name", "")
        existing_product.stock_status = payload.get("stock_status", "in_stock")
        existing_product.image = payload.get("image", "")
        existing_product.categories = payload.get("categories", {})
        existing_product.media = payload.get("media", {})
        existing_product.specifications = payload.get("specifications", [])
        existing_product.documents = payload.get("documents", [])
        existing_product.commerce = payload.get("commerce", {})
        existing_product.related = payload.get("related", {})
        existing_product.seo = payload.get("seo", {})
        existing_product.last_updated = today_string()
        return existing_product

    product = Product(**payload)
    db.add(product)
    db.flush()

    return product


B2C_PRODUCTS = [
    {
        "static_id": "iphone",
        "name": "iPhone 14 Series",
        "brand": "Apple",
        "category": "Phones",
        "price": 1200,
        "discountPercent": 10,
        "reviewCount": 88,
    },
    {
        "static_id": "jbl-speaker",
        "name": "JBL Speaker",
        "brand": "JBL",
        "category": "Audio",
        "price": 400,
        "discountPercent": 25,
        "reviewCount": 75,
    },
    {
        "static_id": "ps5",
        "name": "PlayStation 5",
        "brand": "Sony",
        "category": "Gaming",
        "price": 700,
        "discountPercent": 0,
        "reviewCount": 99,
    },
    {
        "static_id": "gucci-perfume",
        "name": "Gucci Perfume",
        "brand": "Gucci",
        "category": "Perfume",
        "price": 960,
        "discountPercent": 30,
        "reviewCount": 65,
    },
    {
        "static_id": "havic-gamepad",
        "name": "HAVIT HV-G92 Gamepad",
        "brand": "HAVIT",
        "category": "Gaming",
        "price": 160,
        "discountPercent": 40,
        "reviewCount": 88,
    },
    {
        "static_id": "keyboard",
        "name": "AK-900 Wired Keyboard",
        "brand": "AK",
        "category": "Gaming",
        "price": 1160,
        "discountPercent": 35,
        "reviewCount": 75,
    },
    {
        "static_id": "ips-monitor",
        "name": "IPS LCD Gaming Monitor",
        "brand": "CoolMax",
        "category": "Gaming",
        "price": 400,
        "discountPercent": 30,
        "reviewCount": 99,
    },
    {
        "static_id": "comfort-chair",
        "name": "S-Series Comfort Chair",
        "brand": "Exclusive",
        "category": "Home",
        "price": 400,
        "discountPercent": 25,
        "reviewCount": 99,
    },
    {
        "static_id": "north-coat",
        "name": "The north coat",
        "brand": "Exclusive",
        "category": "Fashion",
        "price": 360,
        "discountPercent": 28,
        "reviewCount": 65,
    },
    {
        "static_id": "gucci-bag",
        "name": "Gucci duffle bag",
        "brand": "Gucci",
        "category": "Fashion",
        "price": 1160,
        "discountPercent": 17,
        "reviewCount": 65,
    },
    {
        "static_id": "rgb-cooler",
        "name": "RGB liquid CPU Cooler",
        "brand": "CoolMax",
        "category": "Gaming",
        "price": 170,
        "discountPercent": 6,
        "reviewCount": 65,
    },
    {
        "static_id": "small-bookshelf",
        "name": "Small BookSelf",
        "brand": "Exclusive",
        "category": "Home",
        "price": 360,
        "discountPercent": 0,
        "reviewCount": 65,
    },
    {
        "static_id": "dog-food",
        "name": "Breed Dry Dog Food",
        "brand": "Exclusive",
        "category": "Pets",
        "price": 100,
        "discountPercent": 0,
        "reviewCount": 35,
    },
    {
        "static_id": "canon-camera",
        "name": "CANON EOS DSLR Camera",
        "brand": "Canon",
        "category": "Camera",
        "price": 360,
        "discountPercent": 0,
        "reviewCount": 95,
    },
    {
        "static_id": "asus-laptop",
        "name": "ASUS FHD Gaming Laptop",
        "brand": "ASUS",
        "category": "Computers",
        "price": 700,
        "discountPercent": 0,
        "reviewCount": 325,
    },
    {
        "static_id": "curology-set",
        "name": "Curology Product Set",
        "brand": "Curology",
        "category": "Beauty",
        "price": 500,
        "discountPercent": 0,
        "reviewCount": 145,
    },
    {
        "static_id": "kids-car",
        "name": "Kids Electric Car",
        "brand": "Exclusive",
        "category": "Toys",
        "price": 960,
        "discountPercent": 0,
        "reviewCount": 65,
    },
    {
        "static_id": "soccer-cleats",
        "name": "Jr. Zoom Soccer Cleats",
        "brand": "Nike",
        "category": "Sports",
        "price": 1160,
        "discountPercent": 0,
        "reviewCount": 35,
    },
    {
        "static_id": "gp11-gamepad",
        "name": "GP11 Shooter USB Gamepad",
        "brand": "HAVIT",
        "category": "Gaming",
        "price": 660,
        "discountPercent": 0,
        "reviewCount": 55,
    },
    {
        "static_id": "quilted-jacket",
        "name": "Quilted Satin Jacket",
        "brand": "Exclusive",
        "category": "Fashion",
        "price": 660,
        "discountPercent": 0,
        "reviewCount": 55,
    },
]


B2B_PRODUCTS = [
    {
        "partNumber": "MX-43025",
        "manufacturer": "Molex",
        "description": "Wire To Board Connector",
        "stock": "1250",
        "moq": "10",
        "leadTime": "2 Weeks",
        "price": "$1.20",
    },
    {
        "partNumber": "AMP-9912",
        "manufacturer": "Amphenol",
        "description": "Industrial Circular Connector",
        "stock": "850",
        "moq": "5",
        "leadTime": "1 Week",
        "price": "$3.80",
    },
    {
        "partNumber": "TE-8811",
        "manufacturer": "TE Connectivity",
        "description": "Board To Board Connector",
        "stock": "3200",
        "moq": "20",
        "leadTime": "3 Weeks",
        "price": "$0.95",
    },
]


def seed_b2c_catalog(db):
    created_or_updated = 0

    for index, item in enumerate(B2C_PRODUCTS, start=1):
        get_or_create_brand(db, item["brand"], index)
        get_or_create_category(db, item["category"], index)

        slug = slugify(item["name"])
        sku = f"B2C-{str(item['static_id']).upper().replace('-', '-')}"

        commerce = {
            "basePrice": str(item["price"]),
            "currency": "USD",
            "priceVisibility": "Show Price",
            "quoteRequired": "No",
            "moq": "1",
            "leadTime": "Ready to Ship",
            "stockStatus": "in_stock",
            "inventoryQuantity": "100",
            "allowAddToCart": "Yes",
            "allowRequestQuote": "No",
            "allowWishlist": "Yes",
        }

        payload = {
            "name": item["name"],
            "slug": slug,
            "sku": sku,
            "manufacturer_part_number": "",
            "brand": item["brand"],
            "category": item["category"],
            "vendor": "Internal",
            "product_type": "Simple Product",
            "short_description": f"{item['name']} imported from existing storefront catalog.",
            "long_description": f"{item['name']} was migrated from the old static product catalog into PostgreSQL.",
            "product_status": "published",
            "approval_status": "approved",
            "company_name": item["brand"],
            "stock_status": "in_stock",
            "image": "",
            "categories": {
                "primaryCategory": item["category"],
                "additionalCategories": [],
                "tags": item["category"].lower(),
            },
            "media": {
                "mainImage": "",
                "galleryImages": "",
                "productVideoUrl": "",
                "productVideoThumbnail": "",
            },
            "specifications": [],
            "documents": [],
            "commerce": commerce,
            "related": {
                "relatedProducts": "",
                "similarProducts": "",
                "accessories": "",
                "replacementProducts": "",
            },
            "seo": {
                "metaTitle": item["name"][:60],
                "metaDescription": f"Buy {item['name']} online."[:160],
                "canonicalUrl": f"/product-details?id={slug}",
                "ogImage": "",
                "robots": "index, follow",
            },
            "last_updated": today_string(),
        }

        create_or_update_product(db, payload)
        created_or_updated += 1

    return created_or_updated


def seed_b2b_catalog(db):
    created_or_updated = 0

    get_or_create_category(db, "Connectors", 100)

    for index, item in enumerate(B2B_PRODUCTS, start=1):
        manufacturer = item["manufacturer"]
        part_number = item["partNumber"]

        get_or_create_brand(db, manufacturer, index + 100)

        product_name = f"{part_number} - {item['description']}"
        slug = slugify(product_name)
        sku = f"B2B-{part_number}"

        commerce = {
            "basePrice": normalize_price(item["price"]),
            "currency": "USD",
            "priceVisibility": "Show Price",
            "quoteRequired": "No",
            "moq": item["moq"],
            "leadTime": item["leadTime"],
            "stockStatus": "in_stock",
            "inventoryQuantity": item["stock"],
            "allowAddToCart": "Yes",
            "allowRequestQuote": "Yes",
            "allowWishlist": "Yes",
        }

        payload = {
            "name": product_name,
            "slug": slug,
            "sku": sku,
            "manufacturer_part_number": part_number,
            "brand": manufacturer,
            "category": "Connectors",
            "vendor": "Internal",
            "product_type": "Vendor Product",
            "short_description": item["description"],
            "long_description": f"{item['description']} from {manufacturer}. MOQ: {item['moq']}. Lead time: {item['leadTime']}.",
            "product_status": "published",
            "approval_status": "approved",
            "company_name": manufacturer,
            "stock_status": "in_stock",
            "image": "",
            "categories": {
                "primaryCategory": "Connectors",
                "additionalCategories": ["B2B", "Industrial"],
                "tags": "connectors, industrial, b2b",
            },
            "media": {
                "mainImage": "",
                "galleryImages": "",
                "productVideoUrl": "",
                "productVideoThumbnail": "",
            },
            "specifications": [
                {
                    "id": f"spec-{part_number}-manufacturer",
                    "attributeGroup": "General",
                    "attributeName": "Manufacturer",
                    "attributeValue": manufacturer,
                    "unit": "",
                    "displayOnProductPage": "Yes",
                    "useAsFilter": "Yes",
                },
                {
                    "id": f"spec-{part_number}-mpn",
                    "attributeGroup": "General",
                    "attributeName": "Part Number",
                    "attributeValue": part_number,
                    "unit": "",
                    "displayOnProductPage": "Yes",
                    "useAsFilter": "Yes",
                },
            ],
            "documents": [],
            "commerce": commerce,
            "related": {
                "relatedProducts": "",
                "similarProducts": "",
                "accessories": "",
                "replacementProducts": "",
            },
            "seo": {
                "metaTitle": product_name[:60],
                "metaDescription": f"Buy {product_name} from {manufacturer}."[:160],
                "canonicalUrl": f"/product-details?id={slug}",
                "ogImage": "",
                "robots": "index, follow",
            },
            "last_updated": today_string(),
        }

        create_or_update_product(db, payload)
        created_or_updated += 1

    return created_or_updated


def update_category_product_counts(db):
    categories = db.query(Category).all()

    for category in categories:
        category.product_count = (
            db.query(Product)
            .filter(Product.category == category.name)
            .count()
        )


def main():
    db = SessionLocal()

    try:
        b2c_count = seed_b2c_catalog(db)
        b2b_count = seed_b2b_catalog(db)
        update_category_product_counts(db)

        db.commit()

        print("✅ Initial catalog data migration completed.")
        print(f"✅ B2C products created/updated: {b2c_count}")
        print(f"✅ B2B products created/updated: {b2b_count}")
        print("✅ Categories, brands, and active companies synced.")
    except Exception as error:
        db.rollback()
        print("❌ Initial catalog data migration failed.")
        print(str(error))
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()