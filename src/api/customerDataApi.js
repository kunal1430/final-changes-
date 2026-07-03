import { getAccessToken } from "../utils/authStorage";

const API_BASE_URL = "http://127.0.0.1:8000";

const getCustomerAuthHeaders = (extraHeaders = {}) => {
  const accessToken = getAccessToken();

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
      "Something went wrong while processing customer data.";

    throw new Error(errorMessage);
  }

  return data;
};

export const getCustomerCart = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/cart`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const saveCustomerCart = async (items) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/cart`, {
    method: "PUT",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify({
      items,
    }),
  });

  return handleApiResponse(response);
};

export const clearCustomerCart = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/cart`, {
    method: "DELETE",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const getCustomerWishlist = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/wishlist`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const saveCustomerWishlist = async (items) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/wishlist`, {
    method: "PUT",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify({
      items,
    }),
  });

  return handleApiResponse(response);
};

export const clearCustomerWishlist = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/wishlist`, {
    method: "DELETE",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const getCustomerProfile = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/profile`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const saveCustomerProfile = async (profileData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/profile`, {
    method: "PUT",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(profileData),
  });

  return handleApiResponse(response);
};

export const getCustomerOrders = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/orders`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const cancelCustomerOrder = async (orderId, cancellationData = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/orders/${orderId}/cancel`, {
    method: "PATCH",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(cancellationData),
  });

  return handleApiResponse(response);
};

export const getCustomerReviews = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/reviews`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createCustomerReview = async (reviewData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/reviews`, {
    method: "POST",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(reviewData),
  });

  return handleApiResponse(response);
};

export const updateCustomerReview = async (reviewId, reviewData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/reviews/${reviewId}`, {
    method: "PUT",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(reviewData),
  });

  return handleApiResponse(response);
};

export const deleteCustomerReview = async (reviewId) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/reviews/${reviewId}`, {
    method: "DELETE",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const updateCustomerPassword = async (passwordData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/password`, {
    method: "PUT",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(passwordData),
  });

  return handleApiResponse(response);
};
export const getCustomerPaymentMethods = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/payment-methods`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createCustomerPaymentMethod = async (paymentData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/payment-methods`, {
    method: "POST",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(paymentData),
  });

  return handleApiResponse(response);
};

export const setDefaultCustomerPaymentMethod = async (methodId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/customer/payment-methods/${methodId}/default`,
    {
      method: "PATCH",
      headers: getCustomerAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const deleteCustomerPaymentMethod = async (methodId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/customer/payment-methods/${methodId}`,
    {
      method: "DELETE",
      headers: getCustomerAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const getCustomerAddresses = async () => {
  const response = await fetch(`${API_BASE_URL}/api/customer/addresses`, {
    method: "GET",
    headers: getCustomerAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createCustomerAddress = async (addressData) => {
  const response = await fetch(`${API_BASE_URL}/api/customer/addresses`, {
    method: "POST",
    headers: getCustomerAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(addressData),
  });

  return handleApiResponse(response);
};

export const updateCustomerAddress = async (addressId, addressData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/customer/addresses/${addressId}`,
    {
      method: "PUT",
      headers: getCustomerAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify(addressData),
    }
  );

  return handleApiResponse(response);
};

export const setDefaultCustomerAddress = async (addressId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/customer/addresses/${addressId}/default`,
    {
      method: "PATCH",
      headers: getCustomerAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const deleteCustomerAddress = async (addressId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/customer/addresses/${addressId}`,
    {
      method: "DELETE",
      headers: getCustomerAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};