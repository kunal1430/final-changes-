import { getAdminAccessToken } from "../admin/utils/adminAccess";

const API_BASE_URL = "http://127.0.0.1:8000";

const getAdminAuthHeaders = (extraHeaders = {}) => {
  const accessToken = getAdminAccessToken();

  return {
    ...extraHeaders,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
};

const handleApiResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const hasJsonResponse = contentType.includes("application/json");
  const data = hasJsonResponse ? await response.json() : null;

  if (!response.ok) {
    const errorMessage =
      data?.detail ||
      data?.message ||
      "Something went wrong while processing category request.";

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

export const getCategories = async ({
  search = "",
  parentCategory = "",
  status = "",
  showInMenu = "",
  showOnHomepage = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    parent_category: parentCategory,
    status,
    show_in_menu: showInMenu,
    show_on_homepage: showOnHomepage,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/categories${queryString}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return handleApiResponse(response);
};

export const getCategoryById = async (categoryId) => {
  const response = await fetch(`${API_BASE_URL}/api/categories/${categoryId}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return handleApiResponse(response);
};

export const createCategory = async (categoryData) => {
  const response = await fetch(`${API_BASE_URL}/api/categories`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(categoryData),
  });

  return handleApiResponse(response);
};

export const updateCategory = async (categoryId, categoryData) => {
  const response = await fetch(`${API_BASE_URL}/api/categories/${categoryId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(categoryData),
  });

  return handleApiResponse(response);
};

export const deleteCategory = async (categoryId) => {
  const response = await fetch(`${API_BASE_URL}/api/categories/${categoryId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};