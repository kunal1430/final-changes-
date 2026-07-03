import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function Account() {
  return (
    <B2BLayout>
      <div className="b2b-account-page">
        <div className="b2b-account-header">
          <h1>Buyer Dashboard</h1>

          <p>
            Manage procurement activity, RFQs,
            orders and company information.
          </p>
        </div>

        <div className="b2b-dashboard-grid">
          <div className="b2b-dashboard-card">
            <h3>My RFQs</h3>
            <p>12 Active RFQs</p>

            <a href="/b2b/rfq-history">
              View RFQs
            </a>
          </div>

          <div className="b2b-dashboard-card">
            <h3>Orders</h3>
            <p>4 Active Orders</p>

            <a href="/b2b/orders">
              View Orders
            </a>
          </div>

          <div className="b2b-dashboard-card">
            <h3>Quick Order</h3>
            <p>Create bulk orders instantly</p>

            <a href="/b2b/quick-order">
              Open Quick Order
            </a>
          </div>

          <div className="b2b-dashboard-card">
            <h3>Cart</h3>
            <p>Review procurement cart</p>

            <a href="/b2b/cart">
              View Cart
            </a>
          </div>

          <div className="b2b-dashboard-card">
            <h3>Saved Products</h3>
            <p>Frequently purchased components</p>

            <a href="/b2b/saved-products">
              View Saved Products
            </a>
          </div>

          <div className="b2b-dashboard-card">
            <h3>Company Profile</h3>
            <p>Manage business information</p>

            <a href="/b2b/company-profile">
              Open Profile
            </a>
          </div>
        </div>
      </div>
    </B2BLayout>
  );
}

export default Account;