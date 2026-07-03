import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import RadioButton from "../components/RadioButton";
import CheckboxField from "../components/CheckboxField";
import { getCustomerCart, clearCustomerCart } from "../api/customerDataApi";
import { isUserAuthenticated, getCurrentUserFromStorage } from "../utils/authStorage";

import {
  bkashIcon,
  visaIcon,
  mastercardIcon,
  nagadIcon,
} from "../assets/icons";

import { getStoredCart, saveCart } from "../utils/cartStorage";
import { createOrder } from "../api/orderApi";

const CHECKOUT_ORDER_STORAGE_KEY = "exclusive_checkout_order";
const CHECKOUT_BILLING_STORAGE_KEY = "exclusive_checkout_billing_details";

const emptyBillingDetails = {
  firstName: "",
  companyName: "",
  streetAddress: "",
  apartment: "",
  townCity: "",
  phoneNumber: "",
  emailAddress: "",
};

const getStoredBillingDetails = () => {
  const storedBillingDetails = localStorage.getItem(
    CHECKOUT_BILLING_STORAGE_KEY
  );

  if (!storedBillingDetails) {
    return emptyBillingDetails;
  }

  try {
    return {
      ...emptyBillingDetails,
      ...JSON.parse(storedBillingDetails),
    };
  } catch {
    return emptyBillingDetails;
  }
};

const getTotalQuantity = (items) => {
  return items.reduce((quantityTotal, item) => {
    return quantityTotal + Number(item.quantity || 0);
  }, 0);
};

const getProductNames = (items) => {
  if (!items.length) {
    return "No Products";
  }

  return items
    .map((item) => {
      const productName = item.name || item.productName || "Product";
      const brandName = item.brand || item.companyName || item.company || "";

      return brandName ? `${productName} - ${brandName}` : productName;
    })
    .filter(Boolean)
    .join(", ");
};

const formatMoney = (value) => {
  return Number(value || 0).toFixed(2);
};

const Checkout = () => {
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [billingDetails, setBillingDetails] = useState(() =>
    getStoredBillingDetails()
  );
  useEffect(() => {
    const loadCheckoutCart = async () => {
      if (!isUserAuthenticated()) {
        setCheckoutMessage("Please login before checkout.");
        return;
      }

      try {
        const response = await getCustomerCart();
        setCheckoutItems(Array.isArray(response?.items) ? response.items : []);
      } catch (error) {
        setCheckoutMessage(error.message || "Unable to load checkout cart.");
      }
    };

    loadCheckoutCart();
  }, []);

  const [saveInfo, setSaveInfo] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [couponCode, setCouponCode] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  useEffect(() => {
    const loadCheckoutCart = async () => {
      if (!isUserAuthenticated()) {
        setCheckoutMessage("Please login before checkout.");
        return;
      }

      try {
        const response = await getCustomerCart();
        setCheckoutItems(Array.isArray(response?.items) ? response.items : []);
      } catch (error) {
        setCheckoutMessage(error.message || "Unable to load checkout cart.");
      }
    };

    loadCheckoutCart();
  }, []);

  const subtotal = useMemo(() => {
    return checkoutItems.reduce((sum, item) => {
      return sum + Number(item.price || 0) * Number(item.quantity || 0);
    }, 0);
  }, [checkoutItems]);

  const total = subtotal;
  const totalQuantity = getTotalQuantity(checkoutItems);

  const handleBillingChange = (event) => {
    const { name, value } = event.target;

    setBillingDetails((currentDetails) => ({
      ...currentDetails,
      [name]: value,
    }));
  };

  const handleApplyCoupon = (event) => {
    event.preventDefault();

    if (!couponCode.trim()) {
      setCheckoutMessage("Please enter a coupon code.");
      return;
    }

    setCheckoutMessage("Coupon applied for frontend preview.");
  };

const handlePlaceOrder = async () => {
  if (!isUserAuthenticated()) {
    setCheckoutMessage("Please login before placing order.");
    return;
  }

  if (checkoutItems.length === 0) {
    setCheckoutMessage("Cart is empty.");
    return;
  }

  try {
    setIsPlacingOrder(true);
    setCheckoutMessage("Processing payment...");

    setTimeout(async () => {
      
      const isSuccess = Math.random() > 0.3;

        if (!isSuccess) {
          setCheckoutMessage("❌ Payment failed. Try again.");
          setIsPlacingOrder(false);
          return;
        }

      const orderPayload = {
        company: getProductNames(checkoutItems),
        total: String(totalQuantity),
        status: "completed",
        billingDetails,
        items: checkoutItems,
        subtotal: formatMoney(subtotal),
        orderTotal: formatMoney(total),
        totalQuantity,
        paymentMethod: "fake_payment",
        shipping: "Free",
      };

      const savedOrder = await createOrder(orderPayload);

      await clearCustomerCart();
      setCheckoutItems([]);

      setCheckoutMessage(
        `✅ Payment successful! Order ${savedOrder.orderNumber} created.`
      );

      setIsPlacingOrder(false);
    }, 2000); // 2 seconds delay

  } catch (error) {
    setCheckoutMessage("❌ Payment failed.");
    setIsPlacingOrder(false);
  }
};


  const handleGoToCart = () => {
    window.location.href = "/cart";
  };

  return (
    <main className="checkout-page">
      <TopHeader />

      <Header activePath="/checkout" cartCount={checkoutItems.length} />

      <section className="checkout-content">
        <div className="checkout-breadcrumb">
          <a href="/account" className="checkout-breadcrumb__link">
            Account
          </a>
          <span className="checkout-breadcrumb__separator">/</span>

          <a href="/account" className="checkout-breadcrumb__link">
            My Account
          </a>
          <span className="checkout-breadcrumb__separator">/</span>

          <a href="/" className="checkout-breadcrumb__link">
            Product
          </a>
          <span className="checkout-breadcrumb__separator">/</span>

          <a href="/cart" className="checkout-breadcrumb__link">
            View Cart
          </a>
          <span className="checkout-breadcrumb__separator">/</span>

          <span className="checkout-breadcrumb__current">Checkout</span>
        </div>

        <div className="checkout-layout">
          <section className="checkout-billing">
            <h1 className="checkout-billing__title">Billing Details</h1>

            <form className="checkout-billing__form">
              <label className="checkout-field">
                <span className="checkout-field__label">
                  First Name<span>*</span>
                </span>
                <input
                  type="text"
                  name="firstName"
                  value={billingDetails.firstName}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
               />
              </label>*
              <label className="c*eckout-field">
                <span className="checkout-field__label">Company Name</span>
                <input
                  type="text"
                  name="companyName"
                  value={billingDetails.companyName}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <label className="checkout-field">
                <span className="checkout-field__label">
                  Street Address<span>*</span>
                </span>
                <input
                  type="text"
                  name="streetAddress"
                  value={billingDetails.streetAddress}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <label className="checkout-field">
                <span className="checkout-field__label">
                  Apartment, floor, etc. (optional)
                </span>
                <input
                  type="text"
                  name="apartment"
                  value={billingDetails.apartment}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <label className="checkout-field">
                <span className="checkout-field__label">
                  Town/City<span>*</span>
                </span>
                <input
                  type="text"
                  name="townCity"
                  value={billingDetails.townCity}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <label className="checkout-field">
                <span className="checkout-field__label">
                  Phone Number<span>*</span>
                </span>

                <input
                  type="tel"
                  name="phoneNumber"
                  value={billingDetails.phoneNumber}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <label className="checkout-field">
                <span className="checkout-field__label">
                  Email Address<span>*</span>
                </span>
                <input
                  type="email"
                  name="emailAddress"
                  value={billingDetails.emailAddress}
                  onChange={handleBillingChange}
                  className="checkout-field__input"
                />
              </label>

              <CheckboxField
                checked={saveInfo}
                onChange={(event) => setSaveInfo(event.target.checked)}
                label="Save this information for faster check-out next time"
                className="checkout-save-info"
              />
            </form>
          </section>

          <section className="checkout-summary">
            <div className="checkout-products">
              {checkoutItems.length === 0 ? (
                <div className="checkout-empty-cart">
                  <p className="checkout-message">
                    Your cart is empty. Please add products before checkout.
                  </p>

                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handleGoToCart}
                  >
                    Go To Cart
                  </Button>
                </div>
              ) : (
                checkoutItems.map((item) => (
                  <div key={item.id} className="checkout-product">
                    <div className="checkout-product__left">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="checkout-product__image"
                          />
                      )}

                      <span className="checkout-product__name">
                        {item.name} × {item.quantity}
                      </span>
                    </div>

                    <span className="checkout-product__price">
                      $
                      {formatMoney(
                        Number(item.price || 0) * Number(item.quantity || 0)
                      )}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="checkout-summary-row">
              <span>Subtotal:</span>
              <span>${formatMoney(subtotal)}</span>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Shipping:</span>
              <span>Free</span>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Total Quantity:</span>
              <span>{totalQuantity}</span>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Total:</span>
              <span>${formatMoney(total)}</span>
            </div>

            <div className="checkout-payment">
              <div className="checkout-payment__row">
                <RadioButton
                  name="paymentMethod"
                  value="bank"
                  checked={paymentMethod === "bank"}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  label="Bank"
                />

                <div className="checkout-payment__icons">
                  <img src={bkashIcon} alt="Bkash" />
                  <img src={visaIcon} alt="Visa" />
                  <img src={mastercardIcon} alt="Mastercard" />
                  <img src={nagadIcon} alt="Nagad" />
                </div>
              </div>

              <RadioButton
                name="paymentMethod"
                value="cash"
                checked={paymentMethod === "cash"}
                onChange={(event) => setPaymentMethod(event.target.value)}
                label="Cash on delivery"
              />
            </div>

            <form className="checkout-coupon" onSubmit={handleApplyCoupon}>
              <input
                type="text"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                className="checkout-coupon__input"
                placeholder="Coupon Code"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="checkout-coupon__button"
              >
                Apply Coupon
              </Button>
            </form>

            <div className="checkout-message-area">
              {checkoutMessage && (
                <p className="checkout-message">{checkoutMessage}</p>
              )}
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              className="checkout-place-order-button"
              onClick={handlePlaceOrder}
              disabled={checkoutItems.length === 0 || isPlacingOrder}
            >
              {isPlacingOrder ? "Placing Order..." : "Place Order"}
            </Button>
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Checkout;