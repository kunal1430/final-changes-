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
      "Something went wrong while processing form submission.";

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

export const submitContactForm = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/api/form-submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(formData),
  });

  return handleApiResponse(response);
};

export const getFormSubmissions = async ({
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

  const response = await fetch(
    `${API_BASE_URL}/api/admin/form-submissions${queryString}`,
    {
      method: "GET",
      headers: getAdminAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};

export const createFormSubmission = async (submissionData) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/form-submissions`, {
    method: "POST",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(submissionData),
  });

  return handleApiResponse(response);
};

export const updateFormSubmission = async (submissionId, submissionData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/form-submissions/${submissionId}`,
    {
      method: "PUT",
      headers: getAdminAuthHeaders({
        "Content-Type": "application/json",
        Accept: "application/json",
      }),
      body: JSON.stringify(submissionData),
    }
  );

  return handleApiResponse(response);
};

export const deleteFormSubmission = async (submissionId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/form-submissions/${submissionId}`,
    {
      method: "DELETE",
      headers: getAdminAuthHeaders({
        Accept: "application/json",
      }),
    }
  );

  return handleApiResponse(response);
};