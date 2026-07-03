from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine, SessionLocal

from app import models  # noqa: F401

from app.routes.auth_routes import router as auth_router
from app.routes.product_routes import router as product_router
from app.routes.order_routes import router as order_router


from app.routes.category_routes import router as category_router
from app.routes.admin_auth_routes import (
    router as admin_auth_router,
    seed_demo_admin_users,
)

from pathlib import Path
from fastapi.staticfiles import StaticFiles
from app.routes.media_routes import router as media_router
from app.routes.brand_routes import router as brand_router
from app.routes.menu_routes import router as menu_router

from app.routes.approval_routes import router as approval_router
from app.routes.company_user_routes import router as company_user_router
from app.routes.company_routes import router as company_router
from app.routes.customer_data_routes import router as customer_data_router
from app.routes.customer_review_routes import router as customer_review_router
from app.routes.notification_routes import router as notification_router
from app.routes.form_submission_routes import (
    public_router as form_submission_public_router,
    admin_router as form_submission_admin_router,
) 
#ase.metadata.create_all(bind=engine)
db = SessionLocal()
try:
    seed_demo_admin_users(db)
finally:
    db.close()

app = FastAPI(
    title="React E-Commerce API",
    version="1.0.0",
)

BACKEND_ROOT = Path(__file__).resolve().parents[1]
UPLOAD_DIR = BACKEND_ROOT / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(product_router)
app.include_router(order_router)
app.include_router(category_router)
app.include_router(menu_router)
app.include_router(brand_router)
app.include_router(admin_auth_router)
app.include_router(media_router)
app.include_router(approval_router)
app.include_router(company_user_router)
app.include_router(company_router)
app.include_router(customer_data_router)
app.include_router(customer_review_router)
app.include_router(notification_router)
app.include_router(form_submission_public_router)
app.include_router(form_submission_admin_router)


@app.get("/")
def health_check():
    return {
        "status": "ok",
        "message": "React E-Commerce API is running.",
    }