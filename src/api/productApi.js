import { getAdminAccessToken } from "../admin/utils/adminAccess";

const API_BASE_URL = "http://127.0.0.1:8000";

const getAdminAuthHeaders = (extraHeaders = {}) => {
  const accessToken = getAdminAccessToken();

  return {
    ...extraHeaders,
    ...(accessToken
      ? {
          Authorization: `Bearer ${accessToken}`,
        }
      : {}),
  };
};

const handleApiResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const hasJsonResponse = contentType.includes("application/json");

  const data = hasJsonResponse ? await response.json() : null;

  if (!response.ok) {
    let errorMessage =
      data?.detail ||
      data?.message ||
      "Something went wrong while processing product request.";

    if (Array.isArray(data?.detail)) {
      errorMessage = data.detail
        .map((error) => error.msg || JSON.stringify(error))
        .join(", ");
    }

    throw new Error(errorMessage);
  }

  return data;
};

const buildQueryString = (params = {}) => {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    queryParams.append(key, value);
  });

  const queryString = queryParams.toString();

  return queryString ? `?${queryString}` : "";
};

export const getProducts = async ({
  search = "",
  category = "",
  brand = "",
  stockStatus = "",
  productStatus = "",
  approvalStatus = "",
  includeAll = false,
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    category,
    brand,
    stock_status: stockStatus,
    product_status: productStatus,
    approval_status: approvalStatus,
    include_all: includeAll,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/products${queryString}`, {
    method: "GET",
    headers: includeAll
      ? getAdminAuthHeaders({
          Accept: "application/json",
        })
      : {
          Accept: "application/json",
        },
  });

  return handleApiResponse(response);
};

export const getAdminProducts = async (filters = {}) => {
  return getProducts({
    ...filters,
    includeAll: true,
  });
};

export const getStorefrontProducts = async (filters = {}) => {
  return getProducts({
    ...filters,
    includeAll: false,
  });
};

export const getProductById = async (productId) => {
  const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const getProductBySlug = async (slug) => {
  const response = await fetch(`${API_BASE_URL}/api/products/slug/${slug}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return handleApiResponse(response);
};

export const searchProducts = async (query) => {
  const queryString = buildQueryString({
    q: query,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/products/search${queryString}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleApiResponse(response);
};

export const getProductsByCategory = async (categoryName) => {
  const response = await fetch(
    `${API_BASE_URL}/api/products/category/${encodeURIComponent(categoryName)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleApiResponse(response);
};

export const createProduct = async (productData) => {
  const response = await fetch(`${API_BASE_URL}/api/products`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(productData),
  });

  return handleApiResponse(response);
};

export const updateProduct = async (productId, productData) => {
  const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(productData),
  });

  return handleApiResponse(response);
};

export const submitProductForApproval = async (productId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${productId}/submit-approval`,
    {
      method: "POST",
      headers: getAdminAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const deleteProduct = async (productId) => {
  const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const getBestSellingProducts = async ({
  limit = 15,
  days = 30,
} = {}) => {
  const queryParams = new URLSearchParams({
    limit,
    days,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/products/best-selling?${queryParams.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleApiResponse(response);
};

export const duplicateProductPayload = (product) => {
  const timestamp = Date.now();

  return {
    ...product,
    id: undefined,
    name: `${product.name || "Product"} Copy`,
    slug: `${product.slug || "product"}-copy-${timestamp}`,
    sku: `${product.sku || "SKU"}-COPY-${timestamp}`,
    productStatus: "draft",
    approvalStatus: "pending",
    lastUpdated: new Date().toISOString().slice(0, 10),
  };
};

export const mapBackendProductToCardProduct = (product) => {
  const commerce = product?.commerce || {};
  const media = product?.media || {};
  const categories = product?.categories || {};
  const basePrice = Number(commerce.basePrice || 0);

  return {
    id: product.id,
    name: product.name || "",
    slug: product.slug || "",
    sku: product.sku || "",
    manufacturerPartNumber: product.manufacturerPartNumber || "",
    brand: product.brand || "",
    category: product.category || categories.primaryCategory || "",
    image: product.image || media.mainImage || "",
    originalPrice: basePrice,
    discountPercent: product.discountPercent || undefined,
    badgeType: product.productStatus === "published" ? undefined : "new",
    ratingIcon: product.ratingIcon,
    reviewCount: product.reviewCount || 0,
    stockStatus: product.stockStatus || commerce.stockStatus || "in_stock",
    shortDescription: product.shortDescription || "",
    commerce,
    rawProduct: product,
  };
};