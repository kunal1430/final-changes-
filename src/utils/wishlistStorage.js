export const WISHLIST_STORAGE_KEY = "exclusive_wishlist_items";

export const getStoredWishlist = () => {
  const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);

  if (!storedWishlist) {
    return [];
  }

  try {
    return JSON.parse(storedWishlist);
  } catch {
    return [];
  }
};

export const saveWishlist = (wishlistItems) => {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
};

export const getWishlistItemById = (productId) => {
  const wishlistItems = getStoredWishlist();

  return wishlistItems.find((item) => item.id === productId);
};

export const toggleWishlistItem = (wishlistItems, product) => {
  const existingItem = wishlistItems.find((item) => item.id === product.id);

  if (existingItem) {
    return wishlistItems.filter((item) => item.id !== product.id);
  }

  return [...wishlistItems, product];
};
