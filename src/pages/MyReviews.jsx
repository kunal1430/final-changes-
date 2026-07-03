import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import CustomerOrderCard from "../components/CustomerOrderCard";

import {
  fiveStarIcon,
  fourStarIcon,
} from "../assets/icons";

import {
  createCustomerReview,
  deleteCustomerReview,
  getCustomerOrders,
  getCustomerReviews,
} from "../api/customerDataApi";

import {
  getCurrentUserFromStorage,
  isUserAuthenticated,
} from "../utils/authStorage";

const formatProductLabel = (item = {}) => {
  const productName = item.name || item.productName || item.title || "Product";
  const brandName = item.brand || item.companyName || item.company || "";

  return brandName ? `${productName} - ${brandName}` : productName;
};

const getRatingIcon = (rating) => {
  const numericRating = Number(rating || 0);

  if (numericRating >= 5) {
    return fiveStarIcon;
  }

  if (numericRating >= 4) {
    return fourStarIcon;
  }

  return "";
};

const RatingDisplay = ({ rating }) => {
  const numericRating = Number(rating || 0);
  const ratingIcon = getRatingIcon(numericRating);

  if (ratingIcon) {
    return (
      <img
        src={ratingIcon}
        alt={`${numericRating} star rating`}
        style={{
          height: "20px",
          width: "auto",
          objectFit: "contain",
          display: "inline-block",
        }}
      />
    );
  }

  return (
    <span style={{ color: "#ffad33", fontSize: "18px", letterSpacing: "2px" }}>
      {"★".repeat(numericRating)}
      {"☆".repeat(5 - numericRating)}
    </span>
  );
};

const MyReviews = () => {
  const currentUser = getCurrentUserFromStorage();

  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewForms, setReviewForms] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });

  const [selectedReviewTarget, setSelectedReviewTarget] = useState(null);

  const reviewedProductKeys = useMemo(() => {
    return reviews.map((review) => `${review.orderId}-${review.productId}`);
    }, [reviews]);

  const completedOrders = useMemo(() => {
    return orders.filter(
        (order) => String(order.status || "").toLowerCase() === "completed"
    );
   }, [orders]);

   const selectedReviewItem = useMemo(() => {
    if (selectedReviewTarget) {
        return selectedReviewTarget;
    }

    const searchParams = new URLSearchParams(window.location.search);
    const selectedOrderId = searchParams.get("orderId");
    const selectedProductId = searchParams.get("productId");

    if (!selectedOrderId || !selectedProductId) {
        return null;
    }

    const selectedOrder = orders.find(
        (order) => String(order.id) === String(selectedOrderId)
    );

    if (!selectedOrder) {
        return null;
    }

    const selectedItem = (selectedOrder.items || []).find(
        (item) => String(item.id) === String(selectedProductId)
    );

    if (!selectedItem) {
        return null;
    }

    return {
        order: selectedOrder,
        item: selectedItem,
    };
    }, [orders, selectedReviewTarget]);

  const loadReviewData = async () => {
    if (!isUserAuthenticated()) {
      setOrders([]);
      setReviews([]);
      setPageMessage({
        type: "error",
        text: "Please login to view your reviews.",
      });
      return;
    }

    try {
      setIsLoading(true);
      setPageMessage({
        type: "",
        text: "",
      });

      const [ordersResponse, reviewsResponse] = await Promise.all([
        getCustomerOrders(),
        getCustomerReviews(),
      ]);

      setOrders(Array.isArray(ordersResponse?.items) ? ordersResponse.items : []);
      setReviews(
        Array.isArray(reviewsResponse?.items) ? reviewsResponse.items : []
      );
    } catch (error) {
      setPageMessage({
        type: "error",
        text: error.message || "Unable to load reviews.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviewData();
  }, []);

  const reviewableItems = useMemo(() => {
    const completedOrders = orders.filter(
      (order) => String(order.status || "").toLowerCase() === "completed"
    );

    const existingReviewKeys = new Set(
      reviews.map((review) => `${review.orderId}-${review.productId}`)
    );

    const items = [];

    completedOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const productId = String(item.id || "");

        if (!productId) {
          return;
        }

        const reviewKey = `${order.id}-${productId}`;

        if (existingReviewKeys.has(reviewKey)) {
          return;
        }

        items.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          productId,
          productName: item.name || item.productName || item.title || "Product",
          brand: item.brand || item.companyName || item.company || "",
          item,
        });
      });
    });

    return items;
  }, [orders, reviews]);

  const updateReviewForm = (reviewKey, fieldName, value) => {
    setReviewForms((currentForms) => ({
      ...currentForms,
      [reviewKey]:{
        rating: 5,
        comment: "",
        ...(currentForms[reviewKey] || {}),
        [fieldName]: value,
      },
    }));
  };

  const openReviewForm = (order, item) => {
    setSelectedReviewTarget({
        order,
        item,
    });

    setTimeout(() => {
        document.getElementById("write-review-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
        });
    }, 100);
    };

  const handleSubmitReview = async (reviewableItem) => {
    const reviewKey = `${reviewableItem.orderId}-${reviewableItem.productId}`;
    const form = reviewForms[reviewKey] || {
      rating: 5,
      comment: "",
    };

    try {
      await createCustomerReview({
        orderId: reviewableItem.orderId,
        orderNumber: reviewableItem.orderNumber,
        productId: reviewableItem.productId,
        productName: reviewableItem.productName,
        brand: reviewableItem.brand,
        rating: Number(form.rating || 5),
        comment: form.comment || "",
      });

      setPageMessage({
        type: "success",
        text: "Review submitted successfully.",
      });

      await loadReviewData();
      setSelectedReviewTarget(null);
      window.history.replaceState(null, "", "/my-reviews");
    } catch (error) {
      setPageMessage({
        type: "error",
        text: error.message || "Unable to submit review.",
      });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    const shouldDelete = window.confirm("Delete this review?");

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteCustomerReview(reviewId);

      setPageMessage({
        type: "success",
        text: "Review deleted successfully.",
      });

      await loadReviewData();
    } catch (error) {
      setPageMessage({
        type: "error",
        text: error.message || "Unable to delete review.",
      });
    }
  };

  return (
    <main className="my-reviews-page">
      <TopHeader />

      <Header activePath="/my-reviews" />

      <section
        style={{
          maxWidth: "1170px",
          margin: "80px auto",
          padding: "0 16px",
        }}
      >
        <div className="cart-breadcrumb">
            <a href="/">Home</a>
          <span className="cart-breadcrumb__separator">/</span>
          <span className="cart-breadcrumb__current">My Reviews</span>
        </div>

        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "36px", margin: "0 0 8px" }}>My Reviews</h1>

          <p style={{ margin: 0, color: "#666" }}>
            View and manage reviews for products you have purchased.
          </p>

          {currentUser && (
            <p style={{ margin: "8px 0 0", color: "#666" }}>
              Showing reviews for <strong>{currentUser.email}</strong>
            </p>
          )}
        </div>

        {pageMessage.text && (
          <p
            className={`auth-form__message auth-form__message--${pageMessage.type}`}
          >
            {pageMessage.text}
          </p>
        )}

        {selectedReviewItem && (
            <section
                id="write-review-form"
                style={{
                border: "1px solid #e5e5e5",
                borderRadius: "8px",
                padding: "24px",
                background: "#fff",
                marginBottom: "40px",
                }}
            >
                <h2 style={{ fontSize: "24px", margin: "0 0 20px" }}>
                Write Review
                </h2>

                <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "86px 1fr",
                    gap: "16px",
                    alignItems: "center",
                    marginBottom: "24px",
                }}
                >
                <div
                    style={{
                    width: "86px",
                    height: "86px",
                    background: "#f5f5f5",
                    borderRadius: "6px",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    }}
                >
                    {selectedReviewItem.item.image ? (
                    <img
                        src={selectedReviewItem.item.image}
                        alt={formatProductLabel(selectedReviewItem.item)}
                        style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        }}
                    />
                    ) : (
                    <span style={{ fontSize: "12px", color: "#777" }}>No Image</span>
                    )}
                </div>

                <div>
                    <h3 style={{ margin: "0 0 8px" }}>
                    {formatProductLabel(selectedReviewItem.item)}
                    </h3>

                    <p style={{ margin: 0, color: "#666" }}>
                    Order #{selectedReviewItem.order.orderNumber}
                    </p>
                </div>
                </div>

                {(() => {
                const reviewKey = `${selectedReviewItem.order.id}-${selectedReviewItem.item.id}`;
                const form = reviewForms[reviewKey] || {
                    rating: 5,
                    comment: "",
                };

                return (
                  <div
                    style={{
                        display: "grid",
                        gap: "16px",
                        maxWidth: "560px",
                    }}
                    >
                        <label>
                            <strong>Rating</strong>
                            <select             
                              value={form.rating}
                              onChange={(event) =>
                               updateReviewForm(reviewKey, "rating", event.target.value)
                            }
                            style={{
                                display: "block",
                                marginTop: "8px",
                                padding: "10px 12px",
                                border: "1px solid #ddd",
                                borderRadius: "4px",
                                width: "160px",
                            }}
                         >
                        <option value={5}>5 Stars</option>
                        <option value={4}>4 Stars</option>
                        <option value={3}>3 Stars</option>
                        <option value={2}>2 Stars</option>
                        <option value={1}>1 Star</option>
                        </select>

                        <div style={{ marginTop: "8px" }}>
                          <RatingDisplay rating={form.rating} />
                        </div>
                    </label>

                    <label>
                        <strong>Review</strong>

                        <textarea
                        value={form.comment}
                        onChange={(event) =>
                            updateReviewForm(reviewKey, "comment", event.target.value)
                        }
                        placeholder="Write your review..."
                        rows={4}
                        style={{
                            display: "block",
                            marginTop: "8px",
                            padding: "12px",
                            border: "1px solid #ddd",
                            borderRadius: "4px",
                            width: "100%",
                        }}
                        />
                    </label>

                    <Button
                        type="button"
                        variant="primary"
                        size="md"
                        onClick={() =>
                        handleSubmitReview({
                            orderId: selectedReviewItem.order.id,
                            orderNumber: selectedReviewItem.order.orderNumber,
                            productId: selectedReviewItem.item.id,
                            productName:
                            selectedReviewItem.item.name ||
                            selectedReviewItem.item.productName ||
                            selectedReviewItem.item.title ||
                            "Product",
                            brand:
                            selectedReviewItem.item.brand ||
                            selectedReviewItem.item.companyName ||
                            selectedReviewItem.item.company ||
                            "",
                            item: selectedReviewItem.item,
                        })
                        }
                    >
                        Submit Review
                    </Button>
                    </div>
                );
                })()}
            </section>
            )}

        {isLoading ? (
          <p>Loading your reviews...</p>
        ) : (
          <>
            <section style={{ marginBottom: "48px" }}>
              <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
                Your Reviews
              </h2>

              {reviews.length === 0 ? (
                <div
                  style={{
                    border: "1px solid #eee",
                    borderRadius: "8px",
                    padding: "32px",
                    background: "#fff",
                  }}
                >
                  <h3>No reviews found</h3>
                  <p style={{ color: "#666" }}>
                    Reviews you submit will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "16px" }}>
                  {reviews.map((review) => (
                    <article
                      key={review.id}
                      style={{
                        border: "1px solid #e5e5e5",
                        borderRadius: "8px",
                        padding: "20px",
                        background: "#fff",
                      }}
                    >
                      <h3 style={{ margin: "0 0 8px" }}>
                        {review.brand
                          ? `${review.productName} - ${review.brand}`
                          : review.productName}
                      </h3>

                      <p style={{ margin: "0 0 6px", color: "#666" }}>
                        Order #{review.orderNumber}
                      </p>

                      <div style={{ margin: "0 0 10px" }}>
                        <RatingDisplay rating={review.rating} />
                      </div>

                      <p style={{ margin: "0 0 16px", color: "#444" }}>
                        {review.comment || "No comment added."}
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteReview(review.id)}
                      >
                        Delete Review
                      </Button>
                    </article>
                  ))}
                </div>
              )}
            </section>

          <section>
            <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
                Products Available For Review
            </h2>

            {completedOrders.length === 0 ? (
                <div
                style={{
                    border: "1px solid #eee",
                    borderRadius: "8px",
                    padding: "32px",
                    background: "#fff",
                }}
                >
                <h3>No products available for review</h3>

                <p style={{ color: "#666" }}>
                    Products from completed orders will appear here.
                </p>

                <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => {
                    window.location.href = "/my-orders";
                    }}
                >
                    View My Orders
                </Button>
                </div>
            ) : (
                <div style={{ display: "grid", gap: "20px" }}>
                {completedOrders.map((order) => (
                    <CustomerOrderCard
                    key={order.id}
                    order={order}
                    type="reviews"
                    reviewedProductKeys={reviewedProductKeys}
                    onWriteReview={(selectedOrder, selectedItem) => {
                      openReviewForm(selectedOrder, selectedItem);
                    }}
                    />
                ))}
                </div>
            )}
            </section>
          </>
        )}
      </section>

      <Footer />
    </main>
  );
};

export default MyReviews;