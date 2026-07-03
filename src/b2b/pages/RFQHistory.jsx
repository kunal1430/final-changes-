import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const rfqs = [
  {
    id: "RFQ-1001",
    product: "MX-43025",
    quantity: 100,
    status: "Pending",
    date: "2026-06-10",
  },
  {
    id: "RFQ-1002",
    product: "AMP-9912",
    quantity: 500,
    status: "Quoted",
    date: "2026-06-08",
  },
  {
    id: "RFQ-1003",
    product: "TE-8811",
    quantity: 250,
    status: "Approved",
    date: "2026-06-05",
  },
];

function RFQHistory() {
  return (
    <B2BLayout>
      <div className="b2b-rfq-history-page">
        <div className="b2b-rfq-header">
          <h1>My RFQs</h1>

          <p>
            View all submitted quote requests.
          </p>
        </div>

        <table className="b2b-products-table">
          <thead>
            <tr>
              <th>RFQ Number</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {rfqs.map((rfq) => (
              <tr key={rfq.id}>
                <td>{rfq.id}</td>
                <td>{rfq.product}</td>
                <td>{rfq.quantity}</td>
                <td>
                  <span
                    className={`b2b-status b2b-status--${rfq.status.toLowerCase()}`}
                  >
                    {rfq.status}
                  </span>
                </td>
                <td>{rfq.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </B2BLayout>
  );
}

export default RFQHistory;