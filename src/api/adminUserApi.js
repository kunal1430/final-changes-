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
      "Something went wrong while processing admin user request.";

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

export const getAdminUsers = async ({
  search = "",
  role = "",
  status = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    role,
    status,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/admin/users${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createAdminUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(userData),
  });

  return handleApiResponse(response);
};

export const updateAdminUser = async (userId, userData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(userData),
  });

  return handleApiResponse(response);
};

export const updateAdminUserStatus = async (userId, status) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${userId}/status`,
    {
      method: "PATCH",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify({
        status,
      }),
    }
  );

  return handleApiResponse(response);
};

export const resetAdminUserPassword = async (userId, password) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${userId}/reset-password`,
    {
      method: "PATCH",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify({
        password,
      }),
    }
  );

  return handleApiResponse(response);
};

export const deleteAdminUser = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};