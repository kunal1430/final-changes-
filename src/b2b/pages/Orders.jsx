import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const orders = [
  {
    id: "ORD-1001",
    date: "2026-06-10",
    amount: "$1,250",
    status: "Processing",
  },
  {
    id: "ORD-1002",
    date: "2026-06-08",
    amount: "$3,890",
    status: "Shipped",
  },
  {
    id: "ORD-1003",
    date: "2026-06-04",
    amount: "$850",
    status: "Delivered",
  },
];

function Orders() {
  return (
    <B2BLayout>
      <div className="b2b-orders-page">
        <div className="b2b-page-header">
          <h1>Orders</h1>

          <p>
            View and manage all procurement orders.
          </p>
        </div>

        <div className="b2b-orders-card">
          <table className="b2b-products-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>

                  <td>{order.date}</td>

                  <td>{order.amount}</td>

                  <td>
                    <span
                      className={`b2b-order-status b2b-order-status--${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <a
                      href="/b2b/order-details"
                      className="b2b-view-product"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </B2BLayout>
  );
}

export default Orders;