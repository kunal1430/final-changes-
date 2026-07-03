import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
  AdminPagination,
} from "../components/common";

import {
  createNotification,
  deleteNotification,
  getNotifications,
  updateNotification,
} from "../../api/notificationApi";

const notificationTypeOptions = ["email", "in-app"];
const notificationStatusOptions = ["active", "inactive"];

const emptyNotificationForm = {
  id: "",
  title: "",
  type: "email",
  recipient: "",
  status: "active",
  createdAt: "",
};

const normalizeNotification = (notification) => ({
  ...emptyNotificationForm,
  ...(notification || {}),
  id: notification?.id || "",
  title: notification?.title || "",
  type: notification?.type || "email",
  recipient: notification?.recipient || "",
  status: notification?.status || "active",
  createdAt: notification?.createdAt || new Date().toISOString().slice(0, 10),
});

const buildNotificationPayload = (notificationForm) => {
  const normalizedNotification = normalizeNotification({
    ...notificationForm,
    createdAt:
      notificationForm.createdAt || new Date().toISOString().slice(0, 10),
  });

  return {
    title: normalizedNotification.title.trim(),
    type: normalizedNotification.type,
    recipient: normalizedNotification.recipient.trim(),
    status: normalizedNotification.status,
    createdAt: normalizedNotification.createdAt,
  };
};

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotificationId, setEditingNotificationId] = useState(null);
  const [notificationForm, setNotificationForm] = useState(emptyNotificationForm);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadNotifications = async () => {
    try {
      setIsLoading(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getNotifications({
        limit: 500,
      });

      const nextNotifications = Array.isArray(response?.items)
        ? response.items.map(normalizeNotification)
        : [];

      setNotifications(nextNotifications);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load notifications.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const filteredNotifications = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return notifications.filter((notification) => {
      const matchesSearch =
        !searchText ||
        notification.title.toLowerCase().includes(searchText) ||
        notification.type.toLowerCase().includes(searchText) ||
        notification.recipient.toLowerCase().includes(searchText) ||
        notification.status.toLowerCase().includes(searchText);

      const matchesType =
        typeFilter === "all" || notification.type === typeFilter;

      const matchesStatus =
        statusFilter === "all" || notification.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [notifications, searchValue, typeFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingNotificationId(null);

    setNotificationForm({
      ...emptyNotificationForm,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const openEditModal = (notificationId) => {
    const selectedNotification = notifications.find(
      (notification) => notification.id === notificationId
    );

    if (!selectedNotification) {
      return;
    }

    setEditingNotificationId(notificationId);
    setNotificationForm(normalizeNotification(selectedNotification));

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNotificationId(null);
    setNotificationForm(emptyNotificationForm);
  };

  const updateNotificationField = (fieldName, value) => {
    setNotificationForm((currentForm) => ({
      ...currentForm,
      value,
    }));
  };

  const validateNotification = () => {
    if (!notificationForm.title.trim()) {
      return "Title is required.";
    }

    if (!notificationForm.type) {
      return "Type is required.";
    }

    if (!notificationForm.status) {
      return "Status is required.";
    }

    return "";
  };

  const handleSaveNotification = async (event) => {
    event.preventDefault();

    const validationError = validateNotification();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    const payload = buildNotificationPayload(notificationForm);

    try {
      setIsSaving(true);

      if (editingNotificationId) {
        await updateNotification(editingNotificationId, payload);
      } else {
        await createNotification(payload);
      }

      setMessage({
        type: "success",
        text: editingNotificationId
          ? "Notification updated successfully."
          : "Notification created successfully.",
      });

      closeModal();
      await loadNotifications();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save notification.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteNotification(notificationId);

      setMessage({
        type: "success",
        text: "Notification deleted successfully.",
      });

      await loadNotifications();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete notification.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Notifications"
        subtitle="Manage notification templates and delivery settings."
        breadcrumbs={[{ label: "Notifications" }]}
        actionText="Add Notification"
        onAction={openCreateModal}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search notifications..."
          onSearchChange={setSearchValue}
        >
          <AdminSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={["all", ...notificationTypeOptions]}
          />

          <AdminSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={["all", ...notificationStatusOptions]}
          />
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading notifications..."
            description="Please wait while notifications are loaded from backend."
          />
        ) : filteredNotifications.length === 0 ? (
          <AdminEmptyState
            title="No notifications found"
            description="Create a notification to get started."
            actionText="Add Notification"
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-entity-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Recipient</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredNotifications.map((notification) => (
                  <tr key={notification.id}>
                    <td>{notification.title}</td>
                    <td>{notification.type}</td>
                    <td>{notification.recipient}</td>
                    <td>
                      <AdminStatusBadge status={notification.status} />
                    </td>
                    <td>{notification.createdAt}</td>
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(notification.id),
                          },
                          {
                            label: "Delete",
                            onClick: () =>
                              handleDeleteNotification(notification.id),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          showing={filteredNotifications.length}
          total={notifications.length}
          label="notifications"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingNotificationId ? "Edit notification" : "Add notification"}
        subtitle="Create or update a notification record."
        size="lg"
        onClose={closeModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-notification-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save notification"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-notification-form" onSubmit={handleSaveNotification}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Title"
              required
              value={notificationForm.title}
              onChange={(value) => updateNotificationField("title", value)}
            />

            <AdminSelect
              label="Type"
              value={notificationForm.type}
              onChange={(value) => updateNotificationField("type", value)}
              options={notificationTypeOptions}
            />

            <AdminFormField
              label="Recipient"
              value={notificationForm.recipient}
              onChange={(value) => updateNotificationField("recipient", value)}
            />

            <AdminSelect
              label="Status"
              value={notificationForm.status}
              onChange={(value) => updateNotificationField("status", value)}
              options={notificationStatusOptions}
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminNotifications;