import { useEffect, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";

import {
  getCustomerCart,
  getCustomerWishlist,
  saveCustomerCart,
  saveCustomerWishlist,
} from "../api/customerDataApi";

import { isUserAuthenticated } from "../utils/authStorage";

const addItemToCart = (cartItems, product, quantityToAdd = 1) => {
  const existingItem = cartItems.find((item) => item.id === product.id);

  if (existingItem) {
    return cartItems.map((item) =>
      item.id === product.id
        ? {
            ...item,
            quantity: Number(item.quantity || 0) + quantityToAdd,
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

const toggleWishlistItem = (wishlistItems, product) => {
  const existingItem = wishlistItems.find((item) => item.id === product.id);

  if (existingItem) {
    return wishlistItems.filter((item) => item.id !== product.id);
  }

  return [...wishlistItems, product];
};

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [pageMessage, setPageMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadCustomerData = async () => {
    if (!isUserAuthenticated()) {
      setWishlistItems([]);
      setCartItems([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const [wishlistResponse, cartResponse] = await Promise.all([
        getCustomerWishlist(),
        getCustomerCart(),
      ]);

      setWishlistItems(
        Array.isArray(wishlistResponse?.items) ? wishlistResponse.items : []
      );

      setCartItems(Array.isArray(cartResponse?.items) ? cartResponse.items : []);
    } catch (error) {
      setPageMessage(error.message || "Unable to load wishlist.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCustomerData();
  }, []);

  const handleAddToCart = async (product) => {
    if (!isUserAuthenticated()) {
      window.location.href = "/login";
      return;
    }

    const updatedCart = addItemToCart(cartItems, product, 1);
    setCartItems(updatedCart);
    await saveCustomerCart(updatedCart);
  };

  const handleWishlistToggle = async (product) => {
    if (!isUserAuthenticated()) {
      window.location.href = "/login";
      return;
    }

    const updatedWishlist = toggleWishlistItem(wishlistItems, product);
    setWishlistItems(updatedWishlist);
    await saveCustomerWishlist(updatedWishlist);
  };

  const handleMoveAllToBag = async () => {
    if (!isUserAuthenticated()) {
      window.location.href = "/login";
      return;
    }

    let updatedCart = [...cartItems];

    wishlistItems.forEach((item) => {
      updatedCart = addItemToCart(updatedCart, item, 1);
    });

    setCartItems(updatedCart);
    await saveCustomerCart(updatedCart);
    setPageMessage("Wishlist items moved to cart.");
  };


  return (
    <main className="wishlist-page">
      <TopHeader />

      <Header
        activePath="/wishlist"
        cartCount={cartItems.length}
        wishlistCount={wishlistItems.length}
      />

      <section className="wishlist-content">
        <div className="wishlist-section-header">
          <h1>Wishlist ({wishlistItems.length})</h1>

          <button
            type="button"
            className="wishlist-move-button"
            onClick={handleMoveAllToBag}
            disabled={!isUserAuthenticated() || wishlistItems.length === 0}
          >
            Move All To Bag
          </button>
        </div>

        {pageMessage && <p className="cart-page-message">{pageMessage}</p>}

        {isLoading ? (
          <p className="cart-page-message">Loading wishlist...</p>
        ) : wishlistItems.length === 0 ? (
          <p className="cart-page-message">
            {isUserAuthenticated()
              ? "Your wishlist is empty."
              : "Please login to view your wishlist."}
          </p>
        ) : (
          <div className="product-grid">
            {wishlistItems.map((item) => (
              <ProductCard
                key={item.id}
                {...item}
                isWishlisted={wishlistItems.some(
                  (wishlistItem) => wishlistItem.id === item.id
                )}
                onAddToCart={handleAddToCart}
                onWishlistToggle={handleWishlistToggle}
              />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
};

export default Wishlist;