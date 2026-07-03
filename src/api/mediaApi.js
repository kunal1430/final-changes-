import { getAdminAccessToken } from "../admin/utils/adminAccess";

const API_BASE_URL = "http://127.0.0.1:8000";

const getAdminAuthHeaders = (extraHeaders = {}) => {
  const accessToken = getAdminAccessToken();

  return {
    ...extraHeaders,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
};

const getAbsoluteMediaUrl = (fileUrl = "") => {
  if (!fileUrl) {
    return "";
  }

  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    return fileUrl;
  }

  return `${API_BASE_URL}${fileUrl}`;
};

const handleApiResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const hasJsonResponse = contentType.includes("application/json");
  const data = hasJsonResponse ? await response.json() : null;

  if (!response.ok) {
    const errorMessage =
      data?.detail ||
      data?.message ||
      "Something went wrong while processing media request.";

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

export const normalizeMediaFileUrl = (mediaFile) => {
  return {
    ...mediaFile,
    fileUrl: getAbsoluteMediaUrl(mediaFile?.fileUrl || ""),
  };
};

export const getMediaFiles = async ({
  search = "",
  fileType = "",
  skip = 0,
  limit = 100,
} = {}) => {
  const queryString = buildQueryString({
    search,
    file_type: fileType,
    skip,
    limit,
  });

  const response = await fetch(`${API_BASE_URL}/api/media${queryString}`, {
    method: "GET",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  const data = await handleApiResponse(response);

  return {
    ...data,
    items: Array.isArray(data?.items)
      ? data.items.map(normalizeMediaFileUrl)
      : [],
  };
};

export const uploadMediaFile = async ({
  file,
  title = "",
  altText = "",
  description = "",
  tags = "",
  uploadedBy = "Admin User",
}) => {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("title", title);
  formData.append("altText", altText);
  formData.append("description", description);
  formData.append("tags", tags);
  formData.append("uploadedBy", uploadedBy);

  const response = await fetch(`${API_BASE_URL}/api/media/upload`, {
    method: "POST",
    headers: getAdminAuthHeaders(),
    body: formData,
  });

  const data = await handleApiResponse(response);

  return normalizeMediaFileUrl(data);
};

export const updateMediaFile = async (mediaId, mediaData) => {
  const response = await fetch(`${API_BASE_URL}/api/media/${mediaId}`, {
    method: "PUT",
    headers: getAdminAuthHeaders({
      "Content-Type": "application/json",
      Accept: "application/json",
    }),
    body: JSON.stringify(mediaData),
  });

  const data = await handleApiResponse(response);

  return normalizeMediaFileUrl(data);
};

export const deleteMediaFile = async (mediaId) => {
  const response = await fetch(`${API_BASE_URL}/api/media/${mediaId}`, {
    method: "DELETE",
    headers: getAdminAuthHeaders({
      Accept: "application/json",
    }),
  });

  return handleApiResponse(response);
};