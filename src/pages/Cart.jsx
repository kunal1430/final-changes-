import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import CartMainSection from "../components/CartMainSection";
import CartSection from "../components/CartSection";
import CartTotal from "../components/CartTotal";
import CouponCode from "../components/CouponCode";

import { getCustomerCart, saveCustomerCart } from "../api/customerDataApi";
import { isUserAuthenticated } from "../utils/authStorage";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [cartMessage, setCartMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadCart = async () => {
    if (!isUserAuthenticated()) {
      setCartItems([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await getCustomerCart();
      setCartItems(Array.isArray(response?.items) ? response.items : []);
    } catch (error) {
      setCartMessage(error.message || "Unable to load cart.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const subtotal = useMemo(() => {
    return cartItems.reduce((total, item) => {
      return total + Number(item.price || 0) * Number(item.quantity || 0);
    }, 0);
  }, [cartItems]);

  const total = subtotal;

  const updateCartItems = async (updatedCart) => {
    setCartItems(updatedCart);

    if (isUserAuthenticated()) {
      await saveCustomerCart(updatedCart);
    }
  };

  const handleIncreaseQuantity = async (itemId) => {
    const updatedCart = cartItems.map((item) =>
      item.id === itemId
        ? {
            ...item,
            quantity: Math.min(Number(item.quantity || 1) + 1, 99),
          }
        : item
    );

    await updateCartItems(updatedCart);
  };

  const handleDecreaseQuantity = async (itemId) => {
    const updatedCart = cartItems.map((item) =>
      item.id === itemId
        ? {
            ...item,
            quantity: Math.max(Number(item.quantity || 1) - 1, 1),
          }
        : item
    );

    await updateCartItems(updatedCart);
  };

  const handleRemoveItem = async (itemId) => {
    const updatedCart = cartItems.filter((item) => item.id !== itemId);
    await updateCartItems(updatedCart);
  };

  const handleUpdateCart = async () => {
    await updateCartItems(cartItems);
    setCartMessage("Cart updated successfully.");
  };

  const handleApplyCoupon = (couponCode) => {
    if (!couponCode) {
      setCartMessage("Please enter a coupon code.");
      return;
    }

    setCartMessage("Coupon applied for frontend preview.");
  };

  const handleReturnToShop = () => {
    window.location.href = "/";
  };

  const handleCheckout = () => {
    if (!isUserAuthenticated()) {
      setCartMessage("Please login to continue checkout.");
      window.location.href = "/login";
      return;
    }

    if (cartItems.length === 0) {
      setCartMessage("Your cart is empty. Please add products before checkout.");
      return;
    }

    window.location.href = "/checkout";
  };

  return (
    <main className="cart-page">
      <TopHeader />

      <Header activePath="/cart" cartCount={cartItems.length} />

      <section className="cart-content">
        <div className="cart-breadcrumb">
          <a href="/" className="cart-breadcrumb__link">
            Home
          </a>
          <span className="cart-breadcrumb__separator">/</span>
          <span className="cart-breadcrumb__current">Cart</span>
        </div>

        <section className="cart-page-table">
          <CartMainSection />

          <div className="cart-page-items">
            {isLoading ? (
              <p className="cart-page-message">Loading cart...</p>
            ) : cartItems.length === 0 ? (
              <p className="cart-page-message">
                {isUserAuthenticated()
                  ? "Your cart is empty. Add products from the storefront."
                  : "Please login to view your cart."}
              </p>
            ) : (
              cartItems.map((item) => (
                <CartSection
                  key={item.id}
                  id={item.id}
                  productName={item.name}
                  productImage={item.image}
                  price={Number(item.price || 0)}
                  quantity={Number(item.quantity || 1)}
                  onIncrease={handleIncreaseQuantity}
                  onDecrease={handleDecreaseQuantity}
                  onRemove={handleRemoveItem}
                />
              ))
            )}
          </div>

          <div className="cart-page-actions">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="cart-page-action-button"
              onClick={handleReturnToShop}
            >
              Return To Shop
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              className="cart-page-action-button"
              onClick={handleUpdateCart}
              disabled={!isUserAuthenticated()}
            >
              Update Cart
            </Button>
          </div>
        </section>

        <section className="cart-page-bottom">
          <div className="cart-page-coupon-area">
            <CouponCode onApply={handleApplyCoupon} />

            <div className="cart-page-message-area">
              {cartMessage && (
                <p className="cart-page-message">{cartMessage}</p>
              )}
            </div>
          </div>

          <CartTotal
            subtotal={subtotal}
            total={total}
            shipping="Free"
            onCheckoutClick={handleCheckout}
          />
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default Cart;