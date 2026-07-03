import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import CustomerOrderCard from "../components/CustomerOrderCard";

import { getCustomerOrders } from "../api/customerDataApi";
import {
  getCurrentUserFromStorage,
  isUserAuthenticated,
} from "../utils/authStorage";

const formatMoney = (value) => {
  const numberValue = Number(value || 0);

  if (Number.isNaN(numberValue)) {
    return "0.00";
  }

  return numberValue.toFixed(2);
};

const formatProductLabel = (item = {}) => {
  const productName = item.name || item.productName || item.title || "Product";
  const brandName = item.brand || item.companyName || item.company || "";

  return brandName ? `${productName} - ${brandName}` : productName;
};

const MyCancellations = () => {
  const currentUser = getCurrentUserFromStorage();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });

  const cancelledOrders = useMemo(() => {
    return orders.filter(
      (order) => String(order.status || "").toLowerCase() === "cancelled"
    );
  }, [orders]);

  const loadCancelledOrders = async () => {
    if (!isUserAuthenticated()) {
      setOrders([]);
      setPageMessage({
        type: "error",
        text: "Please login to view your cancellations.",
      });
      return;
    }

    try {
      setIsLoading(true);
      setPageMessage({
        type: "",
        text: "",
      });

      const response = await getCustomerOrders();

      setOrders(Array.isArray(response?.items) ? response.items : []);
    } catch (error) {
      setPageMessage({
        type: "error",
        text: error.message || "Unable to load your cancellations.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCancelledOrders();
  }, []);

  return (
    <main className="my-cancellations-page">
      <TopHeader />

      <Header activePath="/my-cancellations" />

      <section
        style={{
          maxWidth: "1170px",
          margin: "80px auto",
          padding: "0 16px",
        }}
      >
        <div className="cart-breadcrumb">
          <a href="/" className="cart-breadcrumb__link">
            Home
          </a>
          <span className="cart-breadcrumb__separator">/</span>
          <span className="cart-breadcrumb__current">My Cancellations</span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "24px",
            alignItems: "end",
            marginBottom: "32px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ fontSize: "36px", margin: "0 0 8px" }}>
              My Cancellations
            </h1>

            <p style={{ margin: 0, color: "#666" }}>
              View all orders that have been cancelled from your account.
            </p>

            {currentUser && (
              <p style={{ margin: "8px 0 0", color: "#666" }}>
                Showing cancellations for <strong>{currentUser.email}</strong>
              </p>
            )}
          </div>
        </div>

        {pageMessage.text && (
          <p
            className={`auth-form__message auth-form__message--${pageMessage.type}`}
          >
            {pageMessage.text}
          </p>
        )}

        {isLoading ? (
          <p>Loading your cancellations...</p>
        ) : cancelledOrders.length === 0 ? (
          <div
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "40px",
              textAlign: "center",
              background: "#fff",
            }}
          >
            <h2>No cancellations found</h2>

            <p style={{ color: "#666" }}>
              Cancelled orders will appear here.
            </p>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                window.location.href = isUserAuthenticated()
                  ? "/my-orders"
                  : "/login";
              }}
            >
              {isUserAuthenticated() ? "View My Orders" : "Login"}
            </Button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {cancelledOrders.map((order) => (
                <CustomerOrderCard
                key={order.id}
                order={order}
                type="cancellations"
                onBackToOrders={() => {
                    window.location.href = "/my-orders";
                }}
                />
            ))}
            </div>
        )}
      </section>

      <Footer />
    </main>
  );
};

export default MyCancellations;