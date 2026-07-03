import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";
import { AdminTableActions, AdminPagination } from "../components/common";

import { deleteOrder, getOrders, updateOrder } from "../../api/orderApi";
import { getCurrentAdminUser } from "../utils/adminAccess";

const normalizeOrder = (order) => ({
  id: order?.id,
  orderNumber: order?.orderNumber || "",
  company: order?.company || "",
  total: order?.total || "0",
  status: order?.status || "pending",
  sortOrder: Number(order?.sortOrder || 1),
  updatedAt: order?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const currentAdminUser = getCurrentAdminUser();
  const isCompanyUser = currentAdminUser?.role === "Company User";
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getOrders({
        limit: 500,
      });

      const nextOrders = Array.isArray(response?.items)
        ? response.items.map(normalizeOrder)
        : [];

      setOrders(nextOrders);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load orders from backend.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !searchText ||
        order.orderNumber.toLowerCase().includes(searchText) ||
        order.company.toLowerCase().includes(searchText) ||
        order.status.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchValue, statusFilter]);

  const handleEditOrder = async (order) => {
    const nextStatus = window.prompt(
      "Update order status: pending, processing, completed, cancelled",
      order.status
    );

    if (!nextStatus) {
      return;
    }

    try {
      await updateOrder(order.id, {
        status: nextStatus,
        updatedAt: new Date().toISOString().slice(0, 10),
      });

      setMessage({
        type: "success",
        text: "Order updated successfully.",
      });

      await loadOrders();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to update order.",
      });
    }
  };

  const handleDeleteOrder = async (orderId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteOrder(orderId);

      setMessage({
        type: "success",
        text: "Order deleted successfully.",
      });

      await loadOrders();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete order.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Order Management"
        subtitle="Track B2B orders, status, and company fulfillment details."
        breadcrumbs={[{ label: "Order Management" }]}
      />

      <section className="admin-panel-card admin-panel-panel">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        
      <div className="admin-orders-filter-row">
        <div className="admin-orders-search-wrap">
          <AdminToolbar
            searchValue={searchValue}
            searchPlaceholder="Search orders..."
            onSearchChange={setSearchValue}
          />
        </div>
        <div className="admin-orders-status-filter">
          <span className="admin-orders-status-label">Status</span>

            <select
              className="admin-select admin-orders-status-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter orders by status"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <AdminEmptyState
            title="Loading orders..."
            description="Please wait while orders are loaded from the backend."
          />
        ) : filteredOrders.length === 0 ? (
          <AdminEmptyState
            title="No orders found"
            description="Orders placed from checkout will appear here."
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className=" admin-orders-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Company</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Payment Status</th>
                  <th>Payment ID</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.company}</td>
                    <td>{order.total}</td>
                    <td>
                      <AdminStatusBadge status={order.status} />
                    </td>                   
                    <td>{order.paymentMethod || "-"}</td>
                    <td>{order.paymentStatus || "pending"}</td>
                    <td>{order.razorpayPaymentId || "-"}</td>
                    <td>{order.updatedAt}</td>
                    <td>
                      <AdminTableActions
                        actions={
                          isCompanyUser
                            ? []
                            : [
                                {
                                  label: "Edit",
                                  onClick: () => handleEditOrder(order),
                                },
                                {
                                  label: "Delete",
                                  onClick: () => handleDeleteOrder(order.id),
                                },
                              ]
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          showing={filteredOrders.length}
          total={orders.length}
          label="orders"
        />
      </section>
    </AdminLayout>
  );
};

export default AdminOrders;