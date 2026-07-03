import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import CustomerOrderCard from "../components/CustomerOrderCard";

import { getCustomerOrders, cancelCustomerOrder } from "../api/customerDataApi";
import {
  getCurrentUserFromStorage,
  isUserAuthenticated,
} from "../utils/authStorage";

const cancellationReasons = [
  "Ordered by mistake",
  "Found better price elsewhere",
  "Delivery is taking too long",
  "Changed my mind",
  "Other",
];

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

const canCancelOrder = (status = "") => {
  return ["pending", "processing"].includes(String(status).toLowerCase());
};

const canReviewOrder = (status = "") => {
  return String(status).toLowerCase() === "completed";
};

const goToReviewProduct = (order, item) => {
  const productId = item?.id;

  if (!productId) {
    window.location.href = "/my-reviews";
    return;
  }

  window.location.href = `/my-reviews?orderId=${order.id}&productId=${productId}`;
};

const MyOrders = () => {
  const currentUser = getCurrentUserFromStorage();

  const goToReviewProduct = (order, item) => {
    const productId = item?.id;

    if (!productId) {
      window.location.href = "/my-reviews";
      return;
    }

    window.location.href = `/my-reviews?orderId=${order.id}&productId=${productId}`;
  };

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelNote, setCancelNote] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") {
      return orders;
    }

    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const loadOrders = async () => {
    if (!isUserAuthenticated()) {
      setOrders([]);
      setPageMessage({
        type: "error",
        text: "Please login to view your orders.",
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
        text: error.message || "Unable to load your orders.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (order) => {
  setCancelModalOrder(order);
  setCancelReason("");
  setCancelNote("");
};
const handleSubmitCancellation = async () => {
  if (!cancelModalOrder) {
    return;
  }

  if (!cancelReason) {
    setPageMessage({
      type: "error",
      text: "Please select a cancellation reason.",
    });
    return;
  }

  if (cancelReason === "Other" && !cancelNote.trim()) {
    setPageMessage({
      type: "error",
      text: "Please enter a reason in Other.",
    });
    return;
  }

  try {
    setIsCancelling(true);

    await cancelCustomerOrder(cancelModalOrder.id, {
      reason: cancelReason,
      note: cancelNote,
    });

    setPageMessage({
      type: "success",
      text: "Order cancelled successfully.",
    });

    setCancelModalOrder(null);
    setCancelReason("");
    setCancelNote("");

    await loadOrders();
  } catch (error) {
    setPageMessage({
      type: "error",
      text: error.message || "Unable to cancel order.",
    });
  } finally {
    setIsCancelling(false);
  }
};

  return (
    <main className="my-orders-page">
      <TopHeader />

      <Header activePath="/my-orders" />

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
          <span className="cart-breadcrumb__current">My Orders</span>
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
              My Orders
            </h1>
            <p style={{ margin: 0, color: "#666" }}>
              Track your orders, check latest status, and cancel eligible
              orders.
            </p>

            {currentUser && (
              <p style={{ margin: "8px 0 0", color: "#666" }}>
                Showing orders for <strong>{currentUser.email}</strong>
              </p>
            )}
          </div>
        </div>

        {pageMessage.text && (
          <p className={`auth-form__message auth-form__message--${pageMessage.type}`}>
            {pageMessage.text}
          </p>
        )}

        <div
          style={{
            marginBottom: "24px",
            display: "flex",
            gap: "12px",
            alignItems: "center",
          }}
        >
          <strong>Status:</strong>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            style={{
              border: "1px solid #ddd",
              borderRadius: "4px",
              padding: "10px 12px",
              minWidth: "160px",
            }}
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {isLoading ? (
          <p>Loading your orders...</p>
        ) : filteredOrders.length === 0 ? (
          <div
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "40px",
              textAlign: "center",
            }}
          >
            <h2>No orders found</h2>
            <p style={{ color: "#666" }}>
              Orders placed from checkout will appear here.
            </p>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                window.location.href = isUserAuthenticated() ? "/" : "/login";
              }}
            >
              {isUserAuthenticated() ? "Continue Shopping" : "Login"}
            </Button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {filteredOrders.map((order) => (
              <CustomerOrderCard
                key={order.id}
                order={order}
                type="orders"
                onCancel={handleCancelOrder}
                onWriteReview={goToReviewProduct}
              />
            ))}
          </div>
        )}
      </section>
{cancelModalOrder && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      padding: "16px",
    }}
  >
    <div
      style={{
        background: "#fff",
        borderRadius: "10px",
        padding: "28px",
        width: "100%",
        maxWidth: "520px",
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        Cancel Order #{cancelModalOrder.orderNumber}
      </h2>

      <p style={{ color: "#666" }}>
        Please select a reason for cancelling this order.
      </p>

      <div style={{ display: "grid", gap: "12px", marginBottom: "18px" }}>
        {cancellationReasons.map((reason) => (
          <label key={reason} style={{ display: "flex", gap: "10px" }}>
            <input
              type="radio"
              name="cancelReason"
              value={reason}
              checked={cancelReason === reason}
              onChange={(event) => setCancelReason(event.target.value)}
            />
            <span>{reason}</span>
          </label>
        ))}
      </div>

      {cancelReason === "Other" && (
        <textarea
          value={cancelNote}
          onChange={(event) => setCancelNote(event.target.value)}
          placeholder="Please tell us your reason..."
          style={{
            width: "100%",
            minHeight: "100px",
            border: "1px solid #ddd",
            borderRadius: "6px",
            padding: "12px",
            marginBottom: "18px",
          }}
        />
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "12px",
        }}
      >
        <button
          type="button"
          onClick={() => setCancelModalOrder(null)}
          disabled={isCancelling}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Close
        </button>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleSubmitCancellation}
          disabled={isCancelling}
        >
          {isCancelling ? "Cancelling..." : "Confirm Cancel"}
        </Button>
      </div>
    </div>
  </div>
)}
      <Footer />
    </main>
  );
};

export default MyOrders;