import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminMediaSelectorModal from "../components/AdminMediaSelectorModal";
import {
  AdminButton,
  AdminFormField,
  AdminSelect,
} from "../components/common";

import {
  createProduct,
  deleteProduct,
  getProductById,
  submitProductForApproval,
  updateProduct,
} from "../../api/productApi";

import { getCurrentAdminUser } from "../utils/adminAccess";
import { getCategories } from "../../api/categoryApi";
import { getBrands } from "../../api/brandApi";

const productStatusOptions = [
  "draft",
  "in_review",
  "approved",
  "published",
  "rejected",
  "archived",
];

const productTypeOptions = [
  "Simple Product",
  "Configurable Product",
  "Vendor Product",
  "Quote Only Product",
];

const fallbackBrandOptions = ["HAVIT", "AK", "Molex", "CoolMax", "Samsung", "Apple"];


const vendorOptions = ["Internal", "Vendor A", "Vendor B", "Vendor C"];

const stockStatusOptions = [
  "in_stock",
  "out_of_stock",
  "limited_stock",
  "made_to_order",
  "contact_for_availability",
];

const currencyOptions = ["USD", "INR", "EUR"];

const yesNoOptions = ["Yes", "No"];

const priceVisibilityOptions = ["Show Price", "Hide Price", "Login Required"];

const robotsOptions = [
  "index, follow",
  "noindex, follow",
  "index, nofollow",
  "noindex, nofollow",
];

const documentTypeOptions = [
  "Datasheet",
  "Manual",
  "Certificate",
  "CAD File",
  "Compliance Document",
  "Installation Guide",
];

const defaultSeo = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogImage: "",
  robots: "index, follow",
};

const defaultCommerce = {
  basePrice: "",
  currency: "USD",
  priceVisibility: "Show Price",
  quoteRequired: "No",
  moq: "",
  leadTime: "",
  stockStatus: "in_stock",
  inventoryQuantity: "",
  allowAddToCart: "Yes",
  allowRequestQuote: "Yes",
  allowWishlist: "Yes",
};

const defaultCategories = {
  primaryCategory: "Gaming",
  additionalCategories: [],
  tags: "",
};

const defaultMedia = {
  mainImage: "",
  galleryImages: "",
  productVideoUrl: "",
  productVideoThumbnail: "",
};

const defaultRelated = {
  relatedProducts: "",
  similarProducts: "",
  accessories: "",
  replacementProducts: "",
};

const createSlugFromName = (name) => {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const toArrayFromCsv = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (!value) {
    return [];
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const toCsvFromArray = (value) => {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  return value || "";
};

const normalizeProduct = (product) => {
  const media = {
    ...defaultMedia,
    ...(product?.media || {}),
  };

  const categories = {
    ...defaultCategories,
    ...(product?.categories || {}),
    additionalCategories: Array.isArray(product?.categories?.additionalCategories)
      ? product.categories.additionalCategories
      : toArrayFromCsv(product?.categories?.additionalCategories),
  };

  const commerce = {
    ...defaultCommerce,
    ...(product?.commerce || {}),
  };

  const related = {
    ...defaultRelated,
    ...(product?.related || {}),
  };

  const seo = {
    ...defaultSeo,
    ...(product?.seo || {}),
  };

  return {
    id: product?.id,
    image: product?.image || media.mainImage || "",
    name: product?.name || "",
    slug: product?.slug || "",
    sku: product?.sku || "",
    manufacturerPartNumber: product?.manufacturerPartNumber || "",
    brand: product?.brand || "HAVIT",
    category: product?.category || categories.primaryCategory || "Gaming",
    vendor: product?.vendor || "Internal",
    productType: product?.productType || "Simple Product",
    shortDescription: product?.shortDescription || "",
    longDescription: product?.longDescription || "",
    productStatus: product?.productStatus || "draft",
    approvalStatus: product?.approvalStatus || "pending",
    stockStatus: product?.stockStatus || commerce.stockStatus || "in_stock",
    lastUpdated:
      product?.lastUpdated ||
      (product?.updatedAt ? product.updatedAt.slice(0, 10) : new Date().toISOString().slice(0, 10)),
    categories,
    media,
    specifications: Array.isArray(product?.specifications)
      ? product.specifications
      : [],
    documents: Array.isArray(product?.documents) ? product.documents : [],
    commerce,
    related,
    seo,
  };
};

const createDefaultProduct = () => {
  return normalizeProduct({
    lastUpdated: new Date().toISOString().slice(0, 10),
    productStatus: "draft",
    approvalStatus: "pending",
  });
};

const buildProductPayload = (productData, nextStatus) => {
  const media = {
    ...defaultMedia,
    ...(productData.media || {}),
  };

  const categories = {
    ...defaultCategories,
    ...(productData.categories || {}),
    additionalCategories: Array.isArray(productData.categories?.additionalCategories)
      ? productData.categories.additionalCategories
      : toArrayFromCsv(productData.categories?.additionalCategories),
  };

  const commerce = {
    ...defaultCommerce,
    ...(productData.commerce || {}),
  };

  const related = {
    ...defaultRelated,
    ...(productData.related || {}),
  };

  const seo = {
    ...defaultSeo,
    ...(productData.seo || {}),
  };

  const productStatus = nextStatus || productData.productStatus || "draft";

  const approvalStatus =
    productStatus === "in_review"
      ? "pending"
      : productStatus === "published"
        ? "approved"
        : productData.approvalStatus || "pending";

  return {
    name: productData.name || "",
    slug: productData.slug || "",
    sku: productData.sku || "",
    manufacturerPartNumber: productData.manufacturerPartNumber || "",
    brand: productData.brand || "",
    category: categories.primaryCategory || productData.category || "",
    vendor: productData.vendor || "Internal",
    productType: productData.productType || "Simple Product",
    shortDescription: productData.shortDescription || "",
    longDescription: productData.longDescription || "",
    productStatus,
    approvalStatus,
    stockStatus: commerce.stockStatus || productData.stockStatus || "in_stock",
    image: media.mainImage || productData.image || "",
    categories,
    media,
    specifications: Array.isArray(productData.specifications)
      ? productData.specifications
      : [],
    documents: Array.isArray(productData.documents) ? productData.documents : [],
    commerce,
    related,
    seo,
    lastUpdated: new Date().toISOString().slice(0, 10),
  };
};

const AdminProductForm = ({ mode = "create", productId }) => {
  const isEditMode = mode === "edit";
  const currentAdminUser = getCurrentAdminUser();
  const isCompanyUser = currentAdminUser?.role === "Company User";

  const [activeTab, setActiveTab] = useState("basic");
  const [productData, setProductData] = useState(createDefaultProduct);
  const [savedProductId, setSavedProductId] = useState(null);
  const [mediaSelectorTarget, setMediaSelectorTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [categoryOptions, setCategoryOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState(fallbackBrandOptions);

  const effectiveProductId = savedProductId || productData.id || productId;

  const selectedMediaUrl = useMemo(() => {
    if (!mediaSelectorTarget) {
      return "";
    }

    if (mediaSelectorTarget.type === "nested") {
      return (
        productData?.[mediaSelectorTarget.sectionName]?.[
          mediaSelectorTarget.fieldName
        ] || ""
      );
    }

    if (mediaSelectorTarget.type === "document") {
      const selectedDocument = productData.documents.find(
        (document) => document.id === mediaSelectorTarget.documentId
      );

      return selectedDocument?.fileUrl || "";
    }

    return "";
  }, [mediaSelectorTarget, productData]);

  useEffect(() => {
    const loadProductCategories = async () => {
      try {
        const response = await getCategories({
          status: "active",
          limit: 500,
        });

        const nextCategoryOptions = Array.isArray(response?.items)
          ? response.items
              .filter((category) => category.status === "active")
              .sort(
                (firstCategory, secondCategory) =>
                  Number(firstCategory.sortOrder || 0) -
                  Number(secondCategory.sortOrder || 0)
              )
              .map((category) => category.name)
          : [];

        setCategoryOptions(nextCategoryOptions);

        if (
          nextCategoryOptions.length > 0 &&
          !nextCategoryOptions.includes(productData.categories.primaryCategory)
        ) {
          setProductData((currentProduct) => ({
            ...currentProduct,
            category: nextCategoryOptions[0],
            categories: {
              ...(currentProduct.categories || {}),
              primaryCategory: nextCategoryOptions[0],
            },
          }));
        }
      } catch {
        setCategoryOptions([]);
      }
    };

    loadProductCategories();
  }, []);
  useEffect(() => {
  const loadProductBrands = async () => {
    try {
      const response = await getBrands({
        status: "active",
        limit: 500,
      });

      const nextBrandOptions = Array.isArray(response?.items)
        ? response.items
            .filter((brand) => brand.status === "active")
            .sort(
              (firstBrand, secondBrand) =>
                Number(firstBrand.sortOrder || 0) -
                Number(secondBrand.sortOrder || 0)
            )
            .map((brand) => brand.brandName)
            .filter(Boolean)
        : [];

      setBrandOptions(
        nextBrandOptions.length > 0
          ? nextBrandOptions
          : fallbackBrandOptions
      );
    } catch {
      setBrandOptions(fallbackBrandOptions);
    }
  };

  loadProductBrands();
}, []);

  useEffect(() => {
    const loadProductForEdit = async () => {
      if (!isEditMode || !productId) {
        return;
      }

      try {
        setIsLoading(true);
        setMessage({
          type: "",
          text: "",
        });

        const product = await getProductById(productId);
        const normalizedProduct = normalizeProduct(product);

        setProductData(normalizedProduct);
        setSavedProductId(normalizedProduct.id);
      } catch (error) {
        setMessage({
          type: "error",
          text: error.message || "Unable to load product.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadProductForEdit();
  }, [isEditMode, productId]);

  const updateProductField = (fieldName, value) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      [fieldName]: value,
    }));
  };

  const updateNestedField = (sectionName, fieldName, value) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      [sectionName]: {
        ...(currentProduct[sectionName] || {}),
        [fieldName]: value,
      },
    }));
  };

  const handleNameChange = (value) => {
    setProductData((currentProduct) => {
      const shouldAutoGenerateSlug = !currentProduct.slug || mode === "create";

      return {
        ...currentProduct,
        name: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromName(value)
          : currentProduct.slug,
      };
    });
  };

  const openMediaSelector = (target) => {
    setMediaSelectorTarget(target);
  };

  const closeMediaSelector = () => {
    setMediaSelectorTarget(null);
  };

  const handleSelectMedia = (mediaFile) => {
    if (!mediaSelectorTarget) {
      return;
    }

    if (mediaSelectorTarget.type === "nested") {
      if (
        mediaSelectorTarget.sectionName === "media" &&
        mediaSelectorTarget.fieldName === "galleryImages"
      ) {
        const existingGallery = productData.media.galleryImages || "";
        const nextGallery = existingGallery
          ? `${existingGallery}, ${mediaFile.fileUrl}`
          : mediaFile.fileUrl;

        updateNestedField("media", "galleryImages", nextGallery);
      } else {
        updateNestedField(
          mediaSelectorTarget.sectionName,
          mediaSelectorTarget.fieldName,
          mediaFile.fileUrl
        );
      }
    }

    if (mediaSelectorTarget.type === "document") {
      handleDocumentChange(
        mediaSelectorTarget.documentId,
        "fileUrl",
        mediaFile.fileUrl
      );
    }

    closeMediaSelector();
  };

  const renderMediaInput = ({
    label,
    value,
    placeholder,
    onChange,
    onSelect,
  }) => {
    return (
      <label className="admin-form-field">
        <span>{label}</span>

        <div className="admin-media-field">
          <input
            type="text"
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
          />

          <AdminButton variant="secondary" onClick={onSelect}>
            Select
          </AdminButton>
        </div>

        {value && (
          <div className="admin-media-field-preview">
            <img src={value} alt={label} />
          </div>
        )}
      </label>
    );
  };

  const handleAddSpecification = () => {
    const newSpecification = {
      id: `spec_${Date.now()}`,
      attributeGroup: "General",
      attributeName: "",
      attributeValue: "",
      unit: "",
      displayOnProductPage: "Yes",
      useAsFilter: "No",
    };

    setProductData((currentProduct) => ({
      ...currentProduct,
      specifications: [
        ...(currentProduct.specifications || []),
        newSpecification,
      ],
    }));
  };

  const handleSpecificationChange = (specId, fieldName, value) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      specifications: currentProduct.specifications.map((spec) =>
        spec.id === specId
          ? {
              ...spec,
              [fieldName]: value,
            }
          : spec
      ),
    }));
  };

  const handleDeleteSpecification = (specId) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      specifications: currentProduct.specifications.filter(
        (spec) => spec.id !== specId
      ),
    }));
  };

  const handleAddDocument = () => {
    const newDocument = {
      id: `doc_${Date.now()}`,
      documentTitle: "",
      documentType: "Datasheet",
      fileUrl: "",
      sortOrder: productData.documents.length + 1,
      status: "active",
    };

    setProductData((currentProduct) => ({
      ...currentProduct,
      documents: [...currentProduct.documents, newDocument],
    }));
  };

  const handleDocumentChange = (documentId, fieldName, value) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      documents: currentProduct.documents.map((document) =>
        document.id === documentId
          ? {
              ...document,
              [fieldName]: value,
            }
          : document
      ),
    }));
  };

  const handleDeleteDocument = (documentId) => {
    setProductData((currentProduct) => ({
      ...currentProduct,
      documents: currentProduct.documents.filter(
        (document) => document.id !== documentId
      ),
    }));
  };

  const validateProduct = ({ requirePublishFields = false } = {}) => {
    if (!productData.name.trim()) {
      return "Product name is required.";
    }

    if (!productData.slug.trim()) {
      return "Product slug is required.";
    }

    if (!productData.sku.trim()) {
      return "SKU is required.";
    }

    if (!productData.categories.primaryCategory) {
      return "Primary category is required.";
    }

    if (!productData.brand) {
      return "Brand is required.";
    }

    if (requirePublishFields && !productData.media.mainImage.trim()) {
      return "Main product image is required before publishing.";
    }

    if (productData.commerce.moq && Number(productData.commerce.moq) < 0) {
      return "MOQ should be a positive number.";
    }

    if (
      productData.commerce.basePrice &&
      Number(productData.commerce.basePrice) < 0
    ) {
      return "Price should be a positive number.";
    }

    if (
      productData.commerce.inventoryQuantity &&
      Number(productData.commerce.inventoryQuantity) < 0
    ) {
      return "Inventory quantity should be a positive number.";
    }

    if ((productData.seo.metaTitle || "").length > 60) {
      return "Meta title should not exceed 60 characters.";
    }

    if ((productData.seo.metaDescription || "").length > 160) {
      return "Meta description should not exceed 160 characters.";
    }

    return "";
  };

  const persistProduct = async (nextStatus) => {
    const payload = buildProductPayload(productData, nextStatus);
    const currentProductId = savedProductId || productData.id || productId;

    setIsSaving(true);

    try {
      let savedProduct;

      if (currentProductId) {
        savedProduct = await updateProduct(currentProductId, payload);
      } else {
        savedProduct = await createProduct(payload);
      }

      const normalizedSavedProduct = normalizeProduct(savedProduct);

      setProductData(normalizedSavedProduct);
      setSavedProductId(normalizedSavedProduct.id);

      return normalizedSavedProduct;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    const validationError = validateProduct();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      return;
    }

    try {
      await persistProduct("draft");

      setMessage({
        type: "success",
        text: "Product saved as draft.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save product as draft.",
      });
    }
  };

  const handleSubmitForApproval = async () => {
    const validationError = validateProduct();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      return;
    }

    try {
      const savedProduct = await persistProduct("draft");
      await submitProductForApproval(savedProduct.id);

      setMessage({
        type: "success",
        text: "Product submitted for approval.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to submit product for approval.",
      });
    }
  };

  const handlePublish = async () => {
    if (isCompanyUser) {
      setMessage({
        type: "error",
        text: "Company users cannot publish products directly.",
      });
      return;
    }

    const validationError = validateProduct({
      requirePublishFields: true,
    });

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      return;
    }

    const shouldPublish = window.confirm(
      "Are you sure you want to publish this product?"
    );

    if (!shouldPublish) {
      return;
    }

    try {
      await persistProduct("published");

      setMessage({
        type: "success",
        text: "Product published successfully.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to publish product.",
      });
    }
  };

  const handlePreview = () => {
    if (!effectiveProductId) {
      setMessage({
        type: "error",
        text: "Please save the product before previewing.",
      });

      return;
    }

    window.open(
      `/product-details?id=${effectiveProductId}`,
      "_blank",
      "noopener"
    );
  };

  const handleDelete = async () => {
    if (isCompanyUser) {
      setMessage({
        type: "error",
        text: "Company users cannot delete products.",
      });
      return;
    }

    if (!effectiveProductId) {
      window.location.href = "/admin/products";
      return;
    }

    const shouldDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteProduct(effectiveProductId);
      window.location.href = "/admin/products";
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete product.",
      });
    }
  };

  const handleCancel = () => {
    window.location.href = "/admin/products";
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <AdminPageHeader
          title={isEditMode ? "Edit Product" : "Add Product"}
          subtitle="Loading product data..."
          breadcrumbs={[
            { label: "Product Catalog", href: "/admin/products" },
            { label: isEditMode ? "Edit Product" : "Add Product" },
          ]}
        />

        <section className="admin-panel-card">
          <p className="admin-form-message">Loading product...</p>
        </section>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title={isEditMode ? "Edit Product" : "Add Product"}
        subtitle="Manage product information, category assignment, media, specifications, documents, commerce settings, related products, and SEO."
        breadcrumbs={[
          { label: "Product Catalog", href: "/admin/products" },
          { label: isEditMode ? "Edit Product" : "Add Product" },
        ]}
      />

      <section className="admin-panel-card">
        <div className="admin-form-tabs">
          {[
            ["basic", "Basic Info"],
            ["categories", "Categories"],
            ["media", "Media"],
            ["specifications", "Specifications"],
            ["documents", "Documents"],
            ["commerce", "Commerce"],
            ["related", "Related Products"],
            ["seo", "SEO"],
          ].map(([tabKey, tabLabel]) => (
            <button
              key={tabKey}
              type="button"
              className={activeTab === tabKey ? "admin-form-tab--active" : ""}
              onClick={() => setActiveTab(tabKey)}
            >
              {tabLabel}
            </button>
          ))}
        </div>

        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        {activeTab === "basic" && (
          <div className="admin-form-section">
            <h2>Basic Product Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Product Name"
                required
                value={productData.name}
                onChange={handleNameChange}
                placeholder="Example: Industrial Connector"
              />

              <AdminFormField
                label="Slug"
                required
                value={productData.slug}
                onChange={(value) => updateProductField("slug", value)}
                placeholder="industrial-connector"
              />

              <AdminFormField
                label="SKU"
                required
                value={productData.sku}
                onChange={(value) => updateProductField("sku", value)}
                placeholder="SKU-001"
              />

              <AdminFormField
                label="Manufacturer Part Number"
                value={productData.manufacturerPartNumber}
                onChange={(value) =>
                  updateProductField("manufacturerPartNumber", value)
                }
                placeholder="MPN-001"
              />

              <AdminSelect
                label="Brand"
                required
                value={productData.brand}
                onChange={(value) => updateProductField("brand", value)}
                options={brandOptions}
              />

              <AdminSelect
                label="Vendor"
                value={productData.vendor}
                onChange={(value) => updateProductField("vendor", value)}
                options={vendorOptions}
              />

              <AdminSelect
                label="Product Type"
                value={productData.productType}
                onChange={(value) => updateProductField("productType", value)}
                options={productTypeOptions}
              />

              <AdminSelect
                label="Product Status"
                value={productData.productStatus}
                onChange={(value) => updateProductField("productStatus", value)}
                options={productStatusOptions}
              />

              <AdminFormField
                label="Short Description"
                type="textarea"
                className="admin-form-field--wide"
                value={productData.shortDescription}
                onChange={(value) =>
                  updateProductField("shortDescription", value)
                }
                placeholder="Short product summary"
              />

              <AdminFormField
                label="Long Description"
                type="textarea"
                className="admin-form-field--wide"
                value={productData.longDescription}
                onChange={(value) =>
                  updateProductField("longDescription", value)
                }
                placeholder="Detailed product description"
              />
            </div>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="admin-form-section">
            <h2>Category Assignment</h2>

            <div className="admin-form-grid">
              <AdminSelect
                label="Primary Category"
                required
                value={productData.categories.primaryCategory}
                onChange={(value) =>{
                  updateProductField("category", value);
                  updateNestedField("categories", "primaryCategory", value);
                }}
                options={categoryOptions}
              />

              <AdminFormField
                label="Additional Categories"
                className="admin-form-field--wide"
                value={toCsvFromArray(productData.categories.additionalCategories)}
                onChange={(value) =>
                  updateNestedField(
                    "categories",
                    "additionalCategories",
                    toArrayFromCsv(value)
                  )
                }
                placeholder="Computers, Electronics"
                helperText="Comma-separated additional category names."
              />

              <AdminFormField
                label="Product Tags"
                className="admin-form-field--wide"
                value={productData.categories.tags}
                onChange={(value) =>
                  updateNestedField("categories", "tags", value)
                }
                placeholder="connector, industrial, cable"
              />
            </div>
          </div>
        )}

        {activeTab === "media" && (
          <div className="admin-form-section">
            <h2>Product Media</h2>

            <div className="admin-form-grid">
              {renderMediaInput({
                label: "Main Product Image",
                value: productData.media.mainImage,
                placeholder: "Select or paste image URL",
                onChange: (value) =>
                  updateNestedField("media", "mainImage", value),
                onSelect: () =>
                  openMediaSelector({
                    type: "nested",
                    sectionName: "media",
                    fieldName: "mainImage",
                  }),
              })}

              {renderMediaInput({
                label: "Product Video Thumbnail",
                value: productData.media.productVideoThumbnail,
                placeholder: "Select or paste thumbnail URL",
                onChange: (value) =>
                  updateNestedField("media", "productVideoThumbnail", value),
                onSelect: () =>
                  openMediaSelector({
                    type: "nested",
                    sectionName: "media",
                    fieldName: "productVideoThumbnail",
                  }),
              })}

              <AdminFormField
                label="Product Video URL"
                value={productData.media.productVideoUrl || ""}
                onChange={(value) =>
                  updateNestedField("media", "productVideoUrl", value)
                }
                placeholder="https://youtube.com/..."
              />

              <AdminFormField
                label="Gallery Image URLs"
                type="textarea"
                className="admin-form-field--wide"
                value={productData.media.galleryImages || ""}
                onChange={(value) =>
                  updateNestedField("media", "galleryImages", value)
                }
                placeholder="Add image URLs separated by comma"
              />

              <div className="admin-form-field admin-form-field--wide">
                <span>Add Gallery Image</span>

                <AdminButton
                  variant="secondary"
                  onClick={() =>
                    openMediaSelector({
                      type: "nested",
                      sectionName: "media",
                      fieldName: "galleryImages",
                    })
                  }
                >
                  Select Gallery Image
                </AdminButton>

                <small>
                  Selected image URL will be appended to gallery image URLs.
                </small>
              </div>
            </div>
          </div>
        )}

        {activeTab === "specifications" && (
          <div className="admin-form-section">
            <div className="admin-form-section__header">
              <div>
                <h2>Technical Specifications</h2>
                <p>Add product attributes and technical details.</p>
              </div>

              <AdminButton variant="primary" onClick={handleAddSpecification}>
                Add Specification
              </AdminButton>
            </div>

            <div className="admin-dynamic-list">
              {productData.specifications.length === 0 && (
                <div className="admin-section-empty">
                  No specifications added yet.
                </div>
              )}

              {productData.specifications.map((spec) => (
                <article key={spec.id} className="admin-dynamic-row">
                  <input
                    type="text"
                    value={spec.attributeGroup}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "attributeGroup",
                        event.target.value
                      )
                    }
                    placeholder="Group"
                  />

                  <input
                    type="text"
                    value={spec.attributeName}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "attributeName",
                        event.target.value
                      )
                    }
                    placeholder="Attribute name"
                  />

                  <input
                    type="text"
                    value={spec.attributeValue}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "attributeValue",
                        event.target.value
                      )
                    }
                    placeholder="Value"
                  />

                  <input
                    type="text"
                    value={spec.unit}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "unit",
                        event.target.value
                      )
                    }
                    placeholder="Unit"
                  />

                  <select
                    value={spec.displayOnProductPage}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "displayOnProductPage",
                        event.target.value
                      )
                    }
                  >
                    <option>Yes</option>
                    <option>No</option>
                  </select>

                  <select
                    value={spec.useAsFilter}
                    onChange={(event) =>
                      handleSpecificationChange(
                        spec.id,
                        "useAsFilter",
                        event.target.value
                      )
                    }
                  >
                    <option>Yes</option>
                    <option>No</option>
                  </select>

                  <AdminButton
                    variant="danger"
                    onClick={() => handleDeleteSpecification(spec.id)}
                  >
                    Delete
                  </AdminButton>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="admin-form-section">
            <div className="admin-form-section__header">
              <div>
                <h2>Product Documents</h2>
                <p>
                  Add datasheets, manuals, certificates, CAD files, and
                  compliance documents.
                </p>
              </div>

              <AdminButton variant="primary" onClick={handleAddDocument}>
                Add Document
              </AdminButton>
            </div>

            <div className="admin-dynamic-list">
              {productData.documents.length === 0 && (
                <div className="admin-section-empty">
                  No product documents added yet.
                </div>
              )}

              {productData.documents.map((document) => (
                <article key={document.id} className="admin-dynamic-row">
                  <input
                    type="text"
                    value={document.documentTitle}
                    onChange={(event) =>
                      handleDocumentChange(
                        document.id,
                        "documentTitle",
                        event.target.value
                      )
                    }
                    placeholder="Document title"
                  />

                  <select
                    value={document.documentType}
                    onChange={(event) =>
                      handleDocumentChange(
                        document.id,
                        "documentType",
                        event.target.value
                      )
                    }
                  >
                    {documentTypeOptions.map((documentType) => (
                      <option key={documentType}>{documentType}</option>
                    ))}
                  </select>

                  <div className="admin-media-field">
                    <input
                      type="text"
                      value={document.fileUrl || ""}
                      onChange={(event) =>
                        handleDocumentChange(
                          document.id,
                          "fileUrl",
                          event.target.value
                        )
                      }
                      placeholder="File URL"
                    />

                    <AdminButton
                      variant="secondary"
                      onClick={() =>
                        openMediaSelector({
                          type: "document",
                          documentId: document.id,
                        })
                      }
                    >
                      Select
                    </AdminButton>
                  </div>

                  <input
                    type="number"
                    value={document.sortOrder}
                    onChange={(event) =>
                      handleDocumentChange(
                        document.id,
                        "sortOrder",
                        Number(event.target.value || 1)
                      )
                    }
                    placeholder="Sort"
                  />

                  <select
                    value={document.status}
                    onChange={(event) =>
                      handleDocumentChange(
                        document.id,
                        "status",
                        event.target.value
                      )
                    }
                  >
                    <option>active</option>
                    <option>inactive</option>
                  </select>

                  <AdminButton
                    variant="danger"
                    onClick={() => handleDeleteDocument(document.id)}
                  >
                    Delete
                  </AdminButton>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === "commerce" && (
          <div className="admin-form-section">
            <h2>Commerce Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Base Price"
                type="number"
                value={productData.commerce.basePrice}
                onChange={(value) =>
                  updateNestedField("commerce", "basePrice", value)
                }
              />

              <AdminSelect
                label="Currency"
                value={productData.commerce.currency}
                onChange={(value) =>
                  updateNestedField("commerce", "currency", value)
                }
                options={currencyOptions}
              />

              <AdminSelect
                label="Price Visibility"
                value={productData.commerce.priceVisibility}
                onChange={(value) =>
                  updateNestedField("commerce", "priceVisibility", value)
                }
                options={priceVisibilityOptions}
              />

              <AdminFormField
                label="MOQ"
                type="number"
                value={productData.commerce.moq}
                onChange={(value) =>
                  updateNestedField("commerce", "moq", value)
                }
              />

              <AdminFormField
                label="Lead Time"
                value={productData.commerce.leadTime}
                onChange={(value) =>
                  updateNestedField("commerce", "leadTime", value)
                }
                placeholder="2-3 weeks"
              />

              <AdminSelect
                label="Stock Status"
                value={productData.commerce.stockStatus}
                onChange={(value) =>
                  updateNestedField("commerce", "stockStatus", value)
                }
                options={stockStatusOptions}
              />

              <AdminFormField
                label="Inventory Quantity"
                type="number"
                value={productData.commerce.inventoryQuantity}
                onChange={(value) =>
                  updateNestedField("commerce", "inventoryQuantity", value)
                }
              />

              <AdminSelect
                label="Quote Required"
                value={productData.commerce.quoteRequired}
                onChange={(value) =>
                  updateNestedField("commerce", "quoteRequired", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Allow Add To Cart"
                value={productData.commerce.allowAddToCart}
                onChange={(value) =>
                  updateNestedField("commerce", "allowAddToCart", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Allow Request Quote"
                value={productData.commerce.allowRequestQuote}
                onChange={(value) =>
                  updateNestedField("commerce", "allowRequestQuote", value)
                }
                options={yesNoOptions}
              />

              <AdminSelect
                label="Allow Wishlist"
                value={productData.commerce.allowWishlist}
                onChange={(value) =>
                  updateNestedField("commerce", "allowWishlist", value)
                }
                options={yesNoOptions}
              />
            </div>
          </div>
        )}

        {activeTab === "related" && (
          <div className="admin-form-section">
            <h2>Related Products</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Related Products"
                className="admin-form-field--wide"
                value={productData.related.relatedProducts}
                onChange={(value) =>
                  updateNestedField("related", "relatedProducts", value)
                }
                placeholder="Comma-separated product SKUs"
              />

              <AdminFormField
                label="Similar Products"
                className="admin-form-field--wide"
                value={productData.related.similarProducts}
                onChange={(value) =>
                  updateNestedField("related", "similarProducts", value)
                }
                placeholder="Comma-separated product SKUs"
              />

              <AdminFormField
                label="Accessories"
                className="admin-form-field--wide"
                value={productData.related.accessories}
                onChange={(value) =>
                  updateNestedField("related", "accessories", value)
                }
                placeholder="Comma-separated product SKUs"
              />

              <AdminFormField
                label="Replacement Products"
                className="admin-form-field--wide"
                value={productData.related.replacementProducts}
                onChange={(value) =>
                  updateNestedField("related", "replacementProducts", value)
                }
                placeholder="Comma-separated product SKUs"
              />
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="admin-form-section">
            <h2>SEO Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Meta Title"
                value={productData.seo.metaTitle}
                onChange={(value) => updateNestedField("seo", "metaTitle", value)}
                helperText={`${productData.seo.metaTitle.length}/60 recommended`}
                placeholder="Recommended max 60 characters"
              />

              <AdminFormField
                label="Meta Description"
                type="textarea"
                className="admin-form-field--wide"
                value={productData.seo.metaDescription}
                onChange={(value) =>
                  updateNestedField("seo", "metaDescription", value)
                }
                helperText={`${productData.seo.metaDescription.length}/160 recommended`}
                placeholder="Recommended max 160 characters"
              />

              <AdminFormField
                label="Canonical URL"
                value={productData.seo.canonicalUrl}
                onChange={(value) =>
                  updateNestedField("seo", "canonicalUrl", value)
                }
                placeholder="/products/product-slug"
              />

              <AdminFormField
                label="Open Graph Image"
                value={productData.seo.ogImage}
                onChange={(value) => updateNestedField("seo", "ogImage", value)}
              />

              <AdminSelect
                label="Robots Setting"
                value={productData.seo.robots}
                onChange={(value) => updateNestedField("seo", "robots", value)}
                options={robotsOptions}
              />
            </div>
          </div>
        )}

        <div className="admin-form-actions">
          <AdminButton variant="secondary" onClick={handleCancel}>
            Cancel
          </AdminButton>

          {!isCompanyUser && (isEditMode || effectiveProductId) && (
            <AdminButton
              variant="danger"
              onClick={handleDelete}
              disabled={isSaving}
            >
              Delete
            </AdminButton>
          )}

          <AdminButton
            variant="secondary"
            onClick={handlePreview}
            disabled={isSaving}
          >
            Preview
          </AdminButton>

          <AdminButton
            variant="secondary"
            onClick={handleSaveDraft}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Draft"}
          </AdminButton>

          <AdminButton
            variant="primary"
            onClick={handleSubmitForApproval}
            disabled={isSaving}
          >
            Submit for Approval
          </AdminButton>
        {!isCompanyUser && (
          <AdminButton
            variant="primary"
            onClick={handlePublish}
            disabled={isSaving}
          >
            Publish
          </AdminButton>
        )}
        </div>
      </section>

      <AdminMediaSelectorModal
        isOpen={Boolean(mediaSelectorTarget)}
        selectedUrl={selectedMediaUrl}
        onSelect={handleSelectMedia}
        onClose={closeMediaSelector}
      />
    </AdminLayout>
  );
};

export default AdminProductForm;