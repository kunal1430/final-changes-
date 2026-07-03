const ACCESS_TOKEN_KEY = "exclusive_access_token";
const CURRENT_USER_KEY = "exclusive_current_user";

export const saveAuthSession = ({ accessToken, user }) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
};

export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getCurrentUserFromStorage = () => {
  const storedUser = localStorage.getItem(CURRENT_USER_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
};

export const isUserAuthenticated = () => {
  return Boolean(getAccessToken() && getCurrentUserFromStorage());
};

export const clearAuthSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(CURRENT_USER_KEY);

  // Clear customer-only local data on logout.
  // Admin auth is not touched.
  localStorage.removeItem("exclusive_cart_items");
  localStorage.removeItem("exclusive_wishlist_items");
  localStorage.removeItem("exclusive_checkout_billing_details");
  localStorage.removeItem("exclusive_checkout_order");
};