const API_BASE_URL = "http://127.0.0.1:8000";

const handleApiResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const hasJsonResponse = contentType.includes("application/json");
  const data = hasJsonResponse ? await response.json() : null;

  if (!response.ok) {
    const errorMessage =
      data?.detail ||
      data?.message ||
      "Something went wrong while processing your order request.";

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

export const getMyOrders = async ({ email, status = "", skip = 0, limit = 100 }) => {
  const queryString = buildQueryString({
    email,
    status,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/orders/customer/my-orders${queryString}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  return handleApiResponse(response);
};

export const cancelMyOrder = async (orderId, email) => {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/customer/my-orders/${orderId}/cancel`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
      }),
    }
  );

  return handleApiResponse(response);
};