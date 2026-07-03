from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field


class UserSignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_active: bool

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ProductCategories(BaseModel):
    primaryCategory: str = ""
    additionalCategories: List[str] = Field(default_factory=list)
    tags: str = ""


class ProductMedia(BaseModel):
    mainImage: str = ""
    galleryImages: str = ""
    productVideoUrl: str = ""
    productVideoThumbnail: str = ""


class ProductSpecification(BaseModel):
    id: Optional[str] = None
    attributeGroup: str = ""
    attributeName: str = ""
    attributeValue: str = ""
    unit: str = ""
    displayOnProductPage: str = "Yes"
    useAsFilter: str = "No"


class ProductDocument(BaseModel):
    id: Optional[str] = None
    documentTitle: str = ""
    documentType: str = "Datasheet"
    fileUrl: str = ""
    sortOrder: int = 1
    status: str = "active"


class ProductCommerce(BaseModel):
    basePrice: str = ""
    currency: str = "USD"
    priceVisibility: str = "Show Price"
    quoteRequired: str = "No"
    moq: str = ""
    leadTime: str = ""
    stockStatus: str = "in_stock"
    inventoryQuantity: str = ""
    allowAddToCart: str = "Yes"
    allowRequestQuote: str = "Yes"
    allowWishlist: str = "Yes"


class ProductRelated(BaseModel):
    relatedProducts: str = ""
    similarProducts: str = ""
    accessories: str = ""
    replacementProducts: str = ""


class ProductSeo(BaseModel):
    metaTitle: str = Field(default="", max_length=60)
    metaDescription: str = Field(default="", max_length=160)
    canonicalUrl: str = ""
    ogImage: str = ""
    robots: str = "index, follow"


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    sku: str = Field(min_length=1, max_length=120)

    manufacturerPartNumber: str = ""
    brand: str = ""
    category: str = ""
    vendor: str = "Internal"
    productType: str = "Simple Product"

    shortDescription: str = ""
    longDescription: str = ""

    productStatus: str = "draft"
    approvalStatus: str = "pending"
    companyName: str = ""
    stockStatus: str = "in_stock"

    image: str = ""

    categories: ProductCategories = Field(default_factory=ProductCategories)
    media: ProductMedia = Field(default_factory=ProductMedia)
    specifications: List[ProductSpecification] = Field(default_factory=list)
    documents: List[ProductDocument] = Field(default_factory=list)
    commerce: ProductCommerce = Field(default_factory=ProductCommerce)
    related: ProductRelated = Field(default_factory=ProductRelated)
    seo: ProductSeo = Field(default_factory=ProductSeo)

    lastUpdated: str = ""


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    sku: Optional[str] = None

    manufacturerPartNumber: Optional[str] = None
    brand: Optional[str] = None
    category: Optional[str] = None
    vendor: Optional[str] = None
    productType: Optional[str] = None

    shortDescription: Optional[str] = None
    longDescription: Optional[str] = None

    productStatus: Optional[str] = None
    approvalStatus: Optional[str] = None
    stockStatus: Optional[str] = None

    image: Optional[str] = None

    categories: Optional[ProductCategories] = None
    media: Optional[ProductMedia] = None
    specifications: Optional[List[ProductSpecification]] = None
    documents: Optional[List[ProductDocument]] = None
    commerce: Optional[ProductCommerce] = None
    related: Optional[ProductRelated] = None
    seo: Optional[ProductSeo] = None

    lastUpdated: Optional[str] = None


class ProductResponse(ProductBase):
    id: int
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None

    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    items: List[ProductResponse]
    total: int


class OrderCreate(BaseModel):
    orderNumber: Optional[str] = None
    company: str = Field(min_length=1)
    total: str = "0"
    status: str = "processing"
    sortOrder: Optional[int] = None
    updatedAt: Optional[str] = None

    billingDetails: Dict[str, Any] = Field(default_factory=dict)
    items: List[Dict[str, Any]] = Field(default_factory=list)

    subtotal: str = "0"
    orderTotal: str = "0"
    totalQuantity: int = 0
    paymentMethod: str = "cash"
    shipping: str = "Free"


class OrderUpdate(BaseModel):
    orderNumber: Optional[str] = None
    company: Optional[str] = None
    total: Optional[str] = None
    status: Optional[str] = None
    sortOrder: Optional[int] = None
    updatedAt: Optional[str] = None

    billingDetails: Optional[Dict[str, Any]] = None
    items: Optional[List[Dict[str, Any]]] = None

    subtotal: Optional[str] = None
    orderTotal: Optional[str] = None
    totalQuantity: Optional[int] = None
    paymentMethod: Optional[str] = None
    shipping: Optional[str] = None


class OrderResponse(BaseModel):
    id: int
    orderNumber: str
    company: str
    total: str
    status: str
    sortOrder: int
    updatedAt: str

    billingDetails: Dict[str, Any] = Field(default_factory=dict)
    items: List[Dict[str, Any]] = Field(default_factory=list)

    subtotal: str = "0"
    orderTotal: str = "0"
    totalQuantity: int = 0
    paymentMethod: str = "cash"
    shipping: str = "Free"

    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class OrderListResponse(BaseModel):
    items: List[OrderResponse]
    total: int

class CategorySeo(BaseModel):
    metaTitle: str = Field(default="", max_length=60)
    metaDescription: str = Field(default="", max_length=160)
    canonicalUrl: str = ""
    ogImage: str = ""


class CategoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    parentCategory: str = ""

    image: str = ""
    icon: str = ""

    shortDescription: str = ""
    longDescription: str = ""

    productCount: int = 0
    sortOrder: int = 1

    showInMenu: str = "Yes"
    showOnHomepage: str = "No"
    status: str = "active"

    seo: CategorySeo = Field(default_factory=CategorySeo)
    updatedAt: str = ""


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    parentCategory: Optional[str] = None

    image: Optional[str] = None
    icon: Optional[str] = None

    shortDescription: Optional[str] = None
    longDescription: Optional[str] = None

    productCount: Optional[int] = None
    sortOrder: Optional[int] = None

    showInMenu: Optional[str] = None
    showOnHomepage: Optional[str] = None
    status: Optional[str] = None

    seo: Optional[CategorySeo] = None
    updatedAt: Optional[str] = None


class CategoryResponse(CategoryBase):
    id: int
    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class CategoryListResponse(BaseModel):
    items: List[CategoryResponse]
    total: int

class BrandSeo(BaseModel):
    metaTitle: str = ""
    metaDescription: str = ""
    canonicalUrl: str = ""
    ogImage: str = ""


class BrandBase(BaseModel):
    brandName: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    brandLogo: str = ""
    brandDescription: str = ""
    websiteUrl: str = ""
    contactEmail: str = ""
    status: str = "active"
    showOnHomepage: str = "No"
    sortOrder: int = 1
    seo: BrandSeo = Field(default_factory=BrandSeo)
    updatedAt: str = ""


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BaseModel):
    brandName: Optional[str] = None
    slug: Optional[str] = None
    brandLogo: Optional[str] = None
    brandDescription: Optional[str] = None
    websiteUrl: Optional[str] = None
    contactEmail: Optional[str] = None
    status: Optional[str] = None
    showOnHomepage: Optional[str] = None
    sortOrder: Optional[int] = None
    seo: Optional[BrandSeo] = None
    updatedAt: Optional[str] = None


class BrandResponse(BrandBase):
    id: int
    productCount: int = 0
    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class BrandListResponse(BaseModel):
    items: List[BrandResponse]
    total: int


class MenuItemBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    location: str = "Header"
    type: str = "Internal"
    linkUrl: str = ""
    status: str = "active"
    sortOrder: int = 1
    updatedAt: str = ""


class MenuItemCreate(MenuItemBase):
    pass


class MenuItemUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    linkUrl: Optional[str] = None
    status: Optional[str] = None
    sortOrder: Optional[int] = None
    updatedAt: Optional[str] = None


class MenuItemResponse(MenuItemBase):
    id: int
    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class MenuItemListResponse(BaseModel):
    items: List[MenuItemResponse]
    total: int

    
class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class AdminUserBase(BaseModel):
    firstName: str = ""
    lastName: str = ""
    email: EmailStr
    phone: str = ""
    companyName: str = ""
    companyUserRole: str = ""
    role: str = "Admin"
    status: str = "active"
    lastLogin: str = "-"
    createdAt: str = ""


class AdminUserCreate(AdminUserBase):
    password: str = Field(min_length=6)


class AdminUserUpdate(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    companyName: Optional[str] = None
    companyUserRole: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    lastLogin: Optional[str] = None
    createdAt: Optional[str] = None
    password: Optional[str] = None


class AdminPasswordResetRequest(BaseModel):
    password: str = Field(min_length=6)


class AdminStatusUpdateRequest(BaseModel):
    status: str


class AdminUserResponse(AdminUserBase):
    id: int
    name: str
    displayName: str
    isActive: bool

    class Config:
        from_attributes = True


class AdminUserListResponse(BaseModel):
    items: List[AdminUserResponse]
    total: int


class AdminAuthResponse(BaseModel):
    accessToken: str
    tokenType: str = "bearer"
    admin: AdminUserResponse

class MediaFileUpdate(BaseModel):
    title: Optional[str] = None
    altText: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[str] = None


class MediaFileResponse(BaseModel):
    id: int
    fileName: str
    originalName: str
    fileUrl: str
    fileType: str
    mimeType: str = ""
    fileSize: str
    uploadedBy: str
    companyName: str = ""
    uploadedByAdminId: Optional[int] = None
    uploadedAt: str
    title: str
    altText: str = ""
    description: str = ""
    tags: str = ""

    class Config:
        from_attributes = True


class MediaFileListResponse(BaseModel):
    items: List[MediaFileResponse]
    total: int

class ApprovalComment(BaseModel):
    id: Optional[str] = None
    by: str = ""
    text: str = ""
    date: str = ""


class ApprovalRequestResponse(BaseModel):
    id: int
    requestId: str
    module: str = "product"
    entityType: str = "product"
    entityId: int
    entityName: str
    companyName: str = ""
    submittedById: Optional[int] = None
    submittedBy: str = ""
    currentStage: str = "Product Review"
    assignedApprover: str = "Admin"
    status: str = "pending"
    submittedDate: str
    reviewedById: Optional[int] = None
    reviewedBy: str = ""
    reviewedAt: str = ""
    reviewNote: str = ""
    comments: List[ApprovalComment] = Field(default_factory=list)

    class Config:
        from_attributes = True


class ApprovalRequestListResponse(BaseModel):
    items: List[ApprovalRequestResponse]
    total: int

class CompanyBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    domain: str = ""
    contactEmail: str = ""
    status: str = "active"
    sortOrder: int = 1
    updatedAt: str = ""


class CompanyCreate(CompanyBase):
    pass


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    domain: Optional[str] = None
    contactEmail: Optional[str] = None
    status: Optional[str] = None
    sortOrder: Optional[int] = None
    updatedAt: Optional[str] = None


class CompanyResponse(CompanyBase):
    id: int
    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class CompanyListResponse(BaseModel):
    items: List[CompanyResponse]
    total: int

class NotificationBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    type: str = "email"
    recipient: str = ""
    status: str = "active"
    createdAt: str = ""


class NotificationCreate(NotificationBase):
    pass


class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    recipient: Optional[str] = None
    status: Optional[str] = None
    createdAt: Optional[str] = None


class NotificationResponse(NotificationBase):
    id: int

    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    items: List[NotificationResponse]
    total: int

class FormSubmissionCreate(BaseModel):
    formName: str = "Contact Form"
    submittedBy: str = Field(min_length=1, max_length=255)
    email: EmailStr
    phone: str = ""
    message: str = ""
    status: str = "new"
    submittedAt: str = ""


class FormSubmissionAdminCreate(FormSubmissionCreate):
    pass


class FormSubmissionUpdate(BaseModel):
    status: Optional[str] = None


class FormSubmissionResponse(BaseModel):
    id: int
    formName: str
    submittedBy: str
    email: EmailStr
    phone: str = ""
    message: str = ""
    status: str
    submittedAt: str
    createdAt: Optional[str] = None

    class Config:
        from_attributes = True


class FormSubmissionListResponse(BaseModel):
    items: List[FormSubmissionResponse]
    total: int