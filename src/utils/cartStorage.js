export const CART_STORAGE_KEY = "exclusive_cart_items";

export const getStoredCart = () => {
  const storedCart = localStorage.getItem(CART_STORAGE_KEY);

  if (!storedCart) {
    return [];
  }

  try {
    return JSON.parse(storedCart);
  } catch {
    return [];
  }
};

export const saveCart = (cartItems) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
};

export const addItemToCart = (cartItems, product, quantityToAdd = 1) => {
  const existingItem = cartItems.find((item) => item.id === product.id);

  if (existingItem) {
    return cartItems.map((item) =>
      item.id === product.id
        ? {
            ...item,
            quantity: item.quantity + quantityToAdd,
          }
        : item
    );
  }

  return [
    ...cartItems,
    {
      ...product,
      quantity: quantityToAdd,
    },
  ];
};