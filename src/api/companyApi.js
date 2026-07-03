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
      "Something went wrong while processing company request.";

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

export const getCompanies = async ({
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

  const response = await fetch(`${API_BASE_URL}/api/admin/companies${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};

export const createCompany = async (companyData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/companies`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(companyData),
  });

  return handleApiResponse(response);
};

export const updateCompany = async (companyId, companyData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/companies/${companyId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(companyData),
  });

  return handleApiResponse(response);
};

export const deleteCompany = async (companyId) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/companies/${companyId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};