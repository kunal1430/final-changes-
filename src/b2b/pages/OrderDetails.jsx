import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function OrderDetails() {
  return (
    <B2BLayout>
      <div className="b2b-order-details-page">

        <div className="b2b-page-header">
          <h1>Order #ORD-1001</h1>

          <p>
            Order details and shipment tracking.
          </p>
        </div>

        <div className="b2b-order-summary">

          <div className="b2b-summary-card">
            <h3>Status</h3>
            <span>Processing</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Total Amount</h3>
            <span>$1,250</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Items</h3>
            <span>5</span>
          </div>

        </div>

        <div className="b2b-orders-card">
          <table className="b2b-products-table">
            <thead>
              <tr>
                <th>Part Number</th>
                <th>Description</th>
                <th>Quantity</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>MX-43025</td>
                <td>Wire To Board Connector</td>
                <td>100</td>
              </tr>

              <tr>
                <td>AMP-9912</td>
                <td>Industrial Connector</td>
                <td>250</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </B2BLayout>
  );
}

export default OrderDetails;