import { getAdminAccessToken } from "../admin/utils/adminAccess";
import { getAccessToken } from "../utils/authStorage";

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
      "Something went wrong while processing order request.";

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

export const createOrder = async (orderData) => {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(getAccessToken()
        ? {
            Authorization: `Bearer ${getAccessToken()}`,
          }
        : {}),
    },
    
    body: JSON.stringify(orderData),
  });

  return handleApiResponse(response);
};

export const getOrders = async ({
  search = "",
  status = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    status,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/orders${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const getOrderById = async (orderId) => {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const updateOrder = async (orderId, orderData) => {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(orderData),
  });

  return handleApiResponse(response);
};

export const deleteOrder = async (orderId) => {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};