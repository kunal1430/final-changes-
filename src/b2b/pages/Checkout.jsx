import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function Checkout() {
  return (
    <B2BLayout>
      <div className="b2b-checkout-page">

        <div className="b2b-page-header">
          <h1>Enterprise Checkout</h1>

          <p>
            Complete procurement information and
            submit your order.
          </p>
        </div>

        <div className="b2b-company-card">

          <div className="b2b-form-grid">

            <div className="b2b-form-group">
              <label>Company Name</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>GST Number</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Purchase Order Number</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Payment Terms</label>
              <input type="text" />
            </div>

          </div>

          <div className="b2b-form-group">
            <label>Shipping Address</label>

            <textarea rows="4" />
          </div>

          <button
            type="button"
            className="b2b-primary-btn"
          >
            Place Order
          </button>

        </div>

      </div>
    </B2BLayout>
  );
}

export default Checkout;