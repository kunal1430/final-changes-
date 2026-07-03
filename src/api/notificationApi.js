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
      "Something went wrong while processing notification request.";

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

export const getNotifications = async ({
  search = "",
  type = "",
  status = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    type,
    status,
    skip,
    limit,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/admin/notifications${queryString}`,
    {
      method: "GET",
      headers: getAdminAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const createNotification = async (notificationData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(notificationData),
  });

  return handleApiResponse(response);
};

export const updateNotification = async (notificationId, notificationData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/notifications/${notificationId}`,
    {
      method: "PUT",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify(notificationData),
    }
  );

  return handleApiResponse(response);
};

export const deleteNotification = async (notificationId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/notifications/${notificationId}`,
    {
      method: "DELETE",
      headers: getAdminAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};