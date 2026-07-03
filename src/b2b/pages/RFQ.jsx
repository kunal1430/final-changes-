import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function RFQ() {
  return (
    <B2BLayout>
      <div className="b2b-rfq-page">
        <div className="b2b-rfq-header">
          <h1>Request For Quote</h1>

          <p>
            Submit your procurement requirements and
            our sales team will provide pricing and
            availability.
          </p>
        </div>

        <div className="b2b-rfq-card">
          <div className="b2b-form-grid">
            <div className="b2b-form-group">
              <label>Company Name</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Contact Person</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Email</label>
              <input type="email" />
            </div>

            <div className="b2b-form-group">
              <label>Phone Number</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Part Number</label>
              <input
                type="text"
                defaultValue="MX-43025"
              />
            </div>

            <div className="b2b-form-group">
              <label>Required Quantity</label>
              <input type="number" />
            </div>

            <div className="b2b-form-group">
              <label>Target Price</label>
              <input type="text" />
            </div>

            <div className="b2b-form-group">
              <label>Required Delivery Date</label>
              <input type="date" />
            </div>
          </div>

          <div className="b2b-form-group">
            <label>Additional Notes</label>

            <textarea rows="5" />
          </div>

          <div className="b2b-rfq-actions">
            <button className="b2b-primary-btn">
              Submit RFQ
            </button>

            <a
              href="/b2b/rfq-history"
              className="b2b-secondary-btn"
            >
              View RFQs
            </a>
          </div>
        </div>
      </div>
    </B2BLayout>
  );
}

export default RFQ;