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
      "Something went wrong while processing menu request.";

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

export const getMenuItems = async ({
  search = "",
  location = "",
  status = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    location,
    status,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/menu-items${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createMenuItem = async (menuData) => {
  const response = await fetch(`${API_BASE_URL}/api/menu-items`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(menuData),
  });

  return handleApiResponse(response);
};

export const updateMenuItem = async (menuId, menuData) => {
  const response = await fetch(`${API_BASE_URL}/api/menu-items/${menuId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(menuData),
  });

  return handleApiResponse(response);
};

export const deleteMenuItem = async (menuId) => {
  const response = await fetch(`${API_BASE_URL}/api/menu-items/${menuId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};