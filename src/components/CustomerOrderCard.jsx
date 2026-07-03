import Button from "./Button";

const statusColorMap = {
  pending: {
    background: "#fff3cd",
    color: "#856404",
  },
  processing: {
    background: "#fff3cd",
    color: "#856404",
  },
  completed: {
    background: "#d4edda",
    color: "#155724",
  },
  cancelled: {
    background: "#f8d7da",
    color: "#842029",
  },
};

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
  return ["pending", "processing", "confirmed"].includes(
    String(status).toLowerCase()
  );
};

const canReviewOrder = (status = "") => {
  return String(status || "").toLowerCase() === "completed";
};

const CustomerOrderCard = ({
  order,
  type = "orders",
  reviewedProductKeys = [],
  onCancel,
  onWriteReview,
  onBackToOrders,
}) => {
  const status = String(order?.status || "").toLowerCase();
  const statusColors = statusColorMap[status] || statusColorMap.processing;
  const items = Array.isArray(order?.items) ? order.items : [];

  return (
    <article
      style={{
        border: "1px solid #e5e5e5",
        borderRadius: "8px",
        padding: "24px",
        background: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          marginBottom: "18px",
        }}
      >
        <div>
          <h2 style={{ margin: "0 0 6px", fontSize: "22px" }}>
            Order #{order.orderNumber}
          </h2>

          <p style={{ margin: 0, color: "#666" }}>
            Updated: {order.updatedAt || "—"}
          </p>
        </div>

        <span
          style={{
            display: "inline-block",
            padding: "8px 14px",
            borderRadius: "999px",
            background: statusColors.background,
            color: statusColors.color,
            fontWeight: 600,
            textTransform: "capitalize",
            alignSelf: "flex-start",
          }}
        >
          {order.status}
        </span>
      </div>

      <div style={{ display: "grid", gap: "16px" }}>
        {items.length === 0 ? (
          <p style={{ color: "#666", margin: 0 }}>No products found.</p>
        ) : (
          items.map((item, index) => {
            const productKey = `${order.id}-${item.id || index}`;
            const alreadyReviewed = reviewedProductKeys.includes(productKey);

            return (
              <div
                key={productKey}
                style={{
                  display: "grid",
                  gridTemplateColumns: "86px 1fr auto",
                  gap: "16px",
                  alignItems: "center",
                  borderBottom:
                    index === items.length - 1 ? "0" : "1px solid #f1f1f1",
                  paddingBottom: index === items.length - 1 ? "0" : "16px",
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
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name || "Product"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: "12px", color: "#777" }}>
                      No Image
                    </span>
                  )}
                </div>

                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>
                    {formatProductLabel(item)}
                  </h3>

                  <p style={{ margin: "0 0 4px", color: "#666" }}>
                    Quantity: {Number(item.quantity || 1)}
                  </p>

                  <p style={{ margin: 0, color: "#666" }}>
                    Price: $
                    {formatMoney(
                      Number(item.price || 0) * Number(item.quantity || 1)
                    )}
                  </p>
                </div>

                <div style={{ minWidth: "150px", textAlign: "right" }}>
                  {type === "orders" && canReviewOrder(order.status) && (
                    alreadyReviewed ? (
                      <span style={{ color: "#777" }}>Reviewed</span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onWriteReview?.(order, item)}
                      >
                        Write Review
                      </Button>
                    )
                  )}

                  {type === "orders" && !canReviewOrder(order.status) && (
                    <span style={{ color: "#777" }}>
                      Review after completion
                    </span>
                  )}

                  {type === "cancellations" && (
                    <span style={{ color: "#842029", fontWeight: 600 }}>
                      Cancelled
                    </span>
                  )}

                  {type === "reviews" && (
                    alreadyReviewed ? (
                      <span style={{ color: "#777" }}>Reviewed</span>
                    ) : (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => onWriteReview?.(order, item)}
                      >
                        Write Review
                      </Button>
                    )
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          marginTop: "20px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <strong>Total Quantity:</strong> {order.totalQuantity || "—"}
          <br />
          <strong>Order Total:</strong> ${formatMoney(order.orderTotal || 0)}
          {status === "cancelled" && (
  <>
    <br />
    <strong>Cancellation Reason:</strong>{" "}
    {order.cancellationReason || "—"}

    {order.cancellationNote && (
      <>
        <br />
        <strong>Cancellation Note:</strong>{" "}
        {order.cancellationNote}
      </>
    )}

    {order.cancelledAt && (
      <>
        <br />
        <strong>Cancelled At:</strong>{" "}
        {order.cancelledAt}
      </>
    )}
  </>
)}
        </div>

        {type === "orders" && canCancelOrder(order.status) && (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={()=> onCancel?.(order)}
            >
                Cancel order
            </Button>
        )}

        {type === "cancellations" && (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onBackToOrders}
          >
            Back To Orders
          </Button>
        )}
      </div>
    </article>
  );
};

export default CustomerOrderCard;