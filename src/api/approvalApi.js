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
      "Something went wrong while processing approval request.";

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

export const getApprovalRequests = async ({
  search = "",
  module = "",
  status = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    module,
    status,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/admin/approvals${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const approveApprovalRequest = async (approvalId, comment = "") => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/approvals/${approvalId}/approve`,
    {
      method: "PATCH",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify({
        comment,
      }),
    }
  );

  return handleApiResponse(response);
};

export const rejectApprovalRequest = async (approvalId, comment = "") => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/approvals/${approvalId}/reject`,
    {
      method: "PATCH",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify({
        comment,
      }),
    }
  );

  return handleApiResponse(response);
};

export const requestChangesApprovalRequest = async (
  approvalId,
  comment = ""
) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/approvals/${approvalId}/request-changes`,
    {
      method: "PATCH",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify({
        comment,
      }),
    }
  );

  return handleApiResponse(response);
};