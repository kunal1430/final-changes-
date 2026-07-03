import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function QuickOrder() {
  return (
    <B2BLayout>
      <div className="b2b-quick-order-page">

        <div className="b2b-page-header">
          <h1>Quick Order</h1>

          <p>
            Enter part numbers and quantities to quickly
            create an order or request a quote.
          </p>
        </div>

        <div className="b2b-quick-order-top-actions">

          <button
            type="button"
            className="b2b-primary-btn"
          >
            Add Row
          </button>

          <button
            type="button"
            className="b2b-secondary-btn"
          >
            Upload CSV
          </button>

          <button
            type="button"
            className="b2b-secondary-btn"
          >
            Paste BOM
          </button>

        </div>

        <div className="b2b-quick-order-card">

          <table className="b2b-products-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Part Number</th>
                <th>Description</th>
                <th>Quantity</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              <tr>
                <td>1</td>

                <td>
                  <input
                    type="text"
                    placeholder="MX-43025"
                  />
                </td>

                <td>
                  <input
                    type="text"
                    placeholder="Connector Description"
                  />
                </td>

                <td>
                  <input
                    type="number"
                    defaultValue="100"
                  />
                </td>

                <td>
                  <button
                    type="button"
                    className="b2b-secondary-btn"
                  >
                    Remove
                  </button>
                </td>
              </tr>

              <tr>
                <td>2</td>

                <td>
                  <input
                    type="text"
                    placeholder="AMP-9912"
                  />
                </td>

                <td>
                  <input
                    type="text"
                    placeholder="Connector Description"
                  />
                </td>

                <td>
                  <input
                    type="number"
                    defaultValue="250"
                  />
                </td>

                <td>
                  <button
                    type="button"
                    className="b2b-secondary-btn"
                  >
                    Remove
                  </button>
                </td>
              </tr>

            </tbody>
          </table>

          <div className="b2b-quick-order-summary">

            <div className="b2b-summary-card">
              <h3>Items</h3>
              <span>2</span>
            </div>

            <div className="b2b-summary-card">
              <h3>Total Quantity</h3>
              <span>350</span>
            </div>

          </div>

          <div className="b2b-quick-order-actions">

            <button
              type="button"
              className="b2b-primary-btn"
            >
              Add To Cart
            </button>

            <a
              href="/b2b/rfq"
              className="b2b-primary-btn"
            >
              Request Quote
            </a>

          </div>

        </div>

      </div>
    </B2BLayout>
  );
}

export default QuickOrder;