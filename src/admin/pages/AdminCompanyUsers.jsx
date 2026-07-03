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
  deleteCompanyUser,
  getCompanyUsers,
  saveCompanyUser,
} from "../../api/companyUserApi";

import { getCurrentAdminUser } from "../utils/adminAccess";

const roleOptions = ["Buyer", "Manager", "Approver", "Admin"];
const statusOptions = ["active", "inactive"];

const emptyCompanyUserForm = {
  id: "",
  name: "",
  email: "",
  role: "Buyer",
  company: "",
  status: "active",
  sortOrder: 1,
  updatedAt: "",
  password: "",
  confirmPassword: "",

};

const normalizeCompanyUser = (user) => ({
  ...emptyCompanyUserForm,
  ...(user || {}),
  id: user?.id || "",
  name: user?.name || "",
  email: user?.email || "",
  role: user?.role || "Buyer",
  company: user?.company || "",
  status: user?.status || "active",
  sortOrder: Number(user?.sortOrder || 1),
  updatedAt: user?.updatedAt || new Date().toISOString().slice(0, 10),
  password: "",
  confirmPassword: "",

});

const AdminCompanyUsers = () => {
  const currentAdminUser = getCurrentAdminUser();
  const isSystemAdmin =
    currentAdminUser?.role === "Super Admin" || currentAdminUser?.role === "Admin";
  const isCompanyUser = currentAdminUser?.role === "Company User";
  const isCompanyAdmin =
    isCompanyUser && (currentAdminUser?.companyUserRole || "").toLowerCase() === "admin";

  const canAddCompanyUser = isSystemAdmin || isCompanyAdmin;
  const canDirectlyManage = isSystemAdmin;

  const [companyUsers, setCompanyUsers] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompanyUserId, setEditingCompanyUserId] = useState(null);
  const [companyUserForm, setCompanyUserForm] = useState(emptyCompanyUserForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadCompanyUsers = async () => {
    try {
      setIsLoading(true);
      const response = await getCompanyUsers({
        limit: 500,
      });

      const nextUsers = Array.isArray(response?.items)
        ? response.items.map(normalizeCompanyUser)
        : [];

      setCompanyUsers(nextUsers);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load company users.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCompanyUsers();
  }, []);

  const filteredCompanyUsers = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return companyUsers.filter((user) => {
      const matchesSearch =
        !searchText ||
        user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText) ||
        user.company.toLowerCase().includes(searchText) ||
        user.role.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [companyUsers, searchValue, statusFilter]);

  const openCreateModal = () => {
    if (!canAddCompanyUser) {
      setMessage({
        type: "error",
        text: "You do not have permission to add company users.",
      });
      return;
    }

    setEditingCompanyUserId(null);

    setCompanyUserForm({
      ...emptyCompanyUserForm,
      company: isCompanyUser ? currentAdminUser?.companyName || "" : "",
      updatedAt: new Date().toISOString().slice(0, 10),
      sortOrder: companyUsers.length + 1,
    });

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const openEditModal = (companyUserId) => {
    if (!canDirectlyManage) {
      setMessage({
        type: "error",
        text: "Only Super Admin/Admin can edit company users directly.",
      });
      return;
    }

    const selectedUser = companyUsers.find((user) => user.id === companyUserId);

    if (!selectedUser) {
      return;
    }

    setEditingCompanyUserId(companyUserId);
    setCompanyUserForm(normalizeCompanyUser(selectedUser));

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCompanyUserId(null);
    setCompanyUserForm(emptyCompanyUserForm);
  };

  const updateCompanyUserField = (fieldName, value) => {
    setCompanyUserForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const validateCompanyUserForm = () => {
    if (!companyUserForm.name.trim()) {
      return "Name is required.";
    }

    if (!companyUserForm.email.trim()) {
      return "Email is required.";
    }

    if (!companyUserForm.company.trim()) {
      return "Company is required.";
    }

    if (!companyUserForm.role) {
      return "Role is required.";
    }

    if (!editingCompanyUserId) {
      if (!companyUserForm.password) {
        return "Password is required for new company user.";
      }

      if (companyUserForm.password.length < 6) {
        return "Password should be at least 6 characters.";
      }

      if (companyUserForm.password !== companyUserForm.confirmPassword) {
        return "Password and confirm password do not match.";
      }
    }

    return "";
  };

  const handleSaveCompanyUser = async (event) => {
    event.preventDefault();

    const validationError = validateCompanyUserForm();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    try {
      setIsSaving(true);

      const payload = {
        name: companyUserForm.name.trim(),
        email: companyUserForm.email.trim(),
        role: companyUserForm.role,
        company: isCompanyUser
          ? currentAdminUser?.companyName || companyUserForm.company.trim()
          : companyUserForm.company.trim(),
        status: companyUserForm.status,
        sortOrder: Number(companyUserForm.sortOrder || 1),
      };

if (companyUserForm.password) {
  payload.password = companyUserForm.password;
}

      const response = await saveCompanyUser(
        payload,
        editingCompanyUserId || null
      );

      setMessage({
        type: "success",
        text:
          response?.message ||
          (editingCompanyUserId
            ? "Company user updated successfully."
            : "Company user saved successfully."),
      });

      closeModal();
      await loadCompanyUsers();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save company user.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCompanyUser = async (companyUserId) => {
    if (!canDirectlyManage) {
      setMessage({
        type: "error",
        text: "Only Super Admin/Admin can delete company users directly.",
      });
      return;
    }

    const shouldDelete = window.confirm("Delete this company user?");

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteCompanyUser(companyUserId);

      setMessage({
        type: "success",
        text: "Company user deleted successfully.",
      });

      await loadCompanyUsers();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete company user.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Company Users"
        subtitle="Manage company accounts, user roles, and access for B2B purchasing."
        breadcrumbs={[{ label: "Company Users" }]}
        actionText={canAddCompanyUser ? "Add Company User" : ""}
        onAction={canAddCompanyUser ? openCreateModal : undefined}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search company users..."
          onSearchChange={setSearchValue}
        >
          <AdminSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={["all", ...statusOptions]}
          />
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading company users..."
            description="Please wait while company users are loaded from backend."
          />
        ) : filteredCompanyUsers.length === 0 ? (
          <AdminEmptyState
            title="No company users found"
            description="Try changing search or filter criteria."
            actionText={canAddCompanyUser ? "Add Company User" : ""}
            onAction={canAddCompanyUser ? openCreateModal : undefined}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-entity-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanyUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.company}</td>
                    <td>
                      <AdminStatusBadge status={user.status} />
                    </td>
                    <td>{user.updatedAt}</td>
                    <td>
                      <AdminTableActions
                        actions={
                          canDirectlyManage
                            ? [
                                {
                                  label: "Edit",
                                  onClick: () => openEditModal(user.id),
                                },
                                {
                                  label: "Delete",
                                  onClick: () => handleDeleteCompanyUser(user.id),
                                },
                              ]
                            : []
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
          showing={filteredCompanyUsers.length}
          total={companyUsers.length}
          label="company users"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingCompanyUserId ? "Edit company user" : "Add company user"}
        subtitle="Create or update a company user record."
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
              form="admin-company-user-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save company user"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-company-user-form" onSubmit={handleSaveCompanyUser}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Name"
              required
              value={companyUserForm.name}
              onChange={(value) => updateCompanyUserField("name", value)}
            />

            <AdminFormField
              label="Email"
              type="email"
              required
              value={companyUserForm.email}
              onChange={(value) => updateCompanyUserField("email", value)}
            />

            {!editingCompanyUserId && (
              <>
                <AdminFormField
                  label="Password"
                  type="password"
                  required
                  value={companyUserForm.password}
                  onChange={(value) => updateCompanyUserField("password", value)}
                  placeholder="Minimum 6 characters"
                />

                <AdminFormField
                  label="Confirm Password"
                  type="password"
                  required
                  value={companyUserForm.confirmPassword}
                  onChange={(value) => updateCompanyUserField("confirmPassword", value)}
                  placeholder="Confirm password"
                />
              </>
            )}

            <AdminSelect
              label="Role"
              value={companyUserForm.role}
              onChange={(value) => updateCompanyUserField("role", value)}
              options={roleOptions}
            />

            <AdminFormField
              label="Company"
              value={companyUserForm.company}
              onChange={(value) => updateCompanyUserField("company", value)}
            />

            <AdminFormField
              label="Sort Order"
              type="number"
              value={companyUserForm.sortOrder}
              onChange={(value) => updateCompanyUserField("sortOrder", value)}
            />

            <AdminSelect
              label="Status"
              value={companyUserForm.status}
              onChange={(value) => updateCompanyUserField("status", value)}
              options={statusOptions}
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminCompanyUsers;