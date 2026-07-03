import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const cartItems = [
  {
    id: 1,
    partNumber: "MX-43025",
    description: "Wire To Board Connector",
    quantity: 100,
    moq: 10,
    price: "$1.20",
    total: "$120.00",
  },
  {
    id: 2,
    partNumber: "AMP-9912",
    description: "Industrial Connector",
    quantity: 250,
    moq: 5,
    price: "$3.80",
    total: "$950.00",
  },
];

function Cart() {
  return (
    <B2BLayout>
      <div className="b2b-cart-page">

        <div className="b2b-page-header">
          <h1>Procurement Cart</h1>

          <p>
            Review products before checkout or RFQ.
          </p>
        </div>

        <div className="b2b-orders-card">

          <table className="b2b-products-table">
            <thead>
              <tr>
                <th>Part Number</th>
                <th>Description</th>
                <th>MOQ</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {cartItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.partNumber}</td>
                  <td>{item.description}</td>
                  <td>{item.moq}</td>
                  <td>{item.quantity}</td>
                  <td>{item.price}</td>
                  <td>{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="b2b-cart-summary">

            <div className="b2b-summary-card">
              <h3>Total Items</h3>
              <span>2</span>
            </div>

            <div className="b2b-summary-card">
              <h3>Total Quantity</h3>
              <span>350</span>
            </div>

            <div className="b2b-summary-card">
              <h3>Cart Value</h3>
              <span>$1,070</span>
            </div>

          </div>

          <div className="b2b-cart-actions">

            <button
              type="button"
              className="b2b-secondary-btn"
            >
              Save Cart
            </button>

            <button
              type="button"
              className="b2b-secondary-btn"
            >
              Export Cart
            </button>

            <a
              href="/b2b/rfq"
              className="b2b-secondary-btn"
            >
              Request Quote
            </a>

            <a
              href="/b2b/checkout"
              className="b2b-primary-btn"
            >
              Checkout
            </a>

          </div>

        </div>

      </div>
    </B2BLayout>
  );
}

export default Cart;