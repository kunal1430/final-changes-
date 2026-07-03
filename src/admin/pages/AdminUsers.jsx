import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";

import {
  AdminButton,
  AdminSelect,
  AdminFormField,
  AdminModal,
  AdminTableActions,
  AdminPagination,
} from "../components/common";

import {
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  resetAdminUserPassword,
  updateAdminUser,
  updateAdminUserStatus,
} from "../../api/adminUserApi";

const roleOptions = [
  "Super Admin",
  "Admin",
  "Content Editor",
  "Content Reviewer",
  "Product Manager",
  "Sales Manager",
  "Company User",
];

const statusOptions = ["active", "inactive", "disabled"];

const permissionModules = [
  {
    module: "Dashboard",
    permissions: ["View"],
  },
  {
    module: "Pages",
    permissions: ["View", "Create", "Edit", "Delete", "Publish"],
  },
  {
    module: "Products",
    permissions: ["View", "Create", "Edit", "Delete", "Publish"],
  },
  {
    module: "Media",
    permissions: ["View", "Upload", "Edit", "Delete"],
  },
  {
    module: "Approvals",
    permissions: ["View", "Approve", "Reject", "Request Changes"],
  },
  {
    module: "Users",
    permissions: ["View", "Create", "Edit", "Disable"],
  },
  {
    module: "Settings",
    permissions: ["View", "Manage"],
  },
];

const emptyUserForm = {
  id: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  companyName: "",
  role: "Admin",
  status: "active",
  password: "",
  confirmPassword: "",
  lastLogin: "-",
  createdAt: "",
};

const normalizeAdminUser = (user) => {
  return {
    ...emptyUserForm,
    ...(user || {}),
    id: user?.id || "",
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    companyName: user?.companyName || "",
    role: user?.role || "Admin",
    status: user?.status || "active",
    lastLogin: user?.lastLogin || "-",
    createdAt: user?.createdAt || new Date().toISOString().slice(0, 10),
    password: "",
    confirmPassword: "",
  };
};

const getFullName = (user) => {
  return `${user.firstName} ${user.lastName}`.trim() || "Unnamed User";
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const AdminUsers = () => {
  const [adminUsers, setAdminUsers] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [selectedRoleForMatrix, setSelectedRoleForMatrix] =
    useState("Super Admin");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadAdminUsers = async () => {
    try {
      setIsLoading(true);

      const response = await getAdminUsers({
        limit: 500,
      });

      const nextUsers = Array.isArray(response?.items)
        ? response.items.map(normalizeAdminUser)
        : [];

      setAdminUsers(nextUsers);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load admin users.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return adminUsers.filter((user) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        getFullName(user).toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText) ||
        String(user.phone || "").toLowerCase().includes(searchText) ||
        String(user.companyName || "").toLowerCase().includes(searchText);

      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [adminUsers, searchValue, roleFilter, statusFilter]);

  const openCreateUserModal = () => {
    setEditingUserId(null);
    setUserForm({
      ...emptyUserForm,
      createdAt: new Date().toISOString().slice(0, 10),
      lastLogin: "-",
    });
    setMessage({
      type: "",
      text: "",
    });
    setIsUserModalOpen(true);
  };

  const openEditUserModal = (userId) => {
    const selectedUser = adminUsers.find((user) => user.id === userId);

    if (!selectedUser) {
      return;
    }

    setEditingUserId(userId);
    setUserForm({
      ...normalizeAdminUser(selectedUser),
      password: "",
      confirmPassword: "",
    });
    setMessage({
      type: "",
      text: "",
    });
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    setIsUserModalOpen(false);
    setEditingUserId(null);
    setUserForm(emptyUserForm);
  };

  const updateUserFormField = (fieldName, value) => {
    setUserForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const validateUserForm = () => {
    if (!userForm.firstName.trim()) {
      return "First name is required.";
    }

    if (!userForm.lastName.trim()) {
      return "Last name is required.";
    }

    if (!userForm.email.trim()) {
      return "Email is required.";
    }

    if (!isValidEmail(userForm.email)) {
      return "Please enter a valid email address.";
    }

    const duplicateEmailUser = adminUsers.find(
      (user) =>
        user.email.toLowerCase() === userForm.email.toLowerCase() &&
        user.id !== userForm.id
    );

    if (duplicateEmailUser) {
      return "Email already exists.";
    }

    if (!userForm.role) {
      return "Role is required.";
    }
    
    if (userForm.role === "Company User" && !userForm.companyName.trim()) {
     return "Company name is required for Company User role.";
    }

    if (!editingUserId) {
      if (!userForm.password) {
        return "Password is required for new admin user.";
      }

      if (userForm.password.length < 6) {
        return "Password should be at least 6 characters.";
      }

      if (userForm.password !== userForm.confirmPassword) {
        return "Password and confirm password do not match.";
      }
    }

    return "";
  };

  const buildUserPayload = () => {
    const payload = {
      firstName: userForm.firstName.trim(),
      lastName: userForm.lastName.trim(),
      email: userForm.email.trim(),
      phone: userForm.phone,
      companyName: userForm.companyName.trim(),
      role: userForm.role,
      status: userForm.status,
      lastLogin: userForm.lastLogin || "-",
      createdAt: userForm.createdAt || new Date().toISOString().slice(0, 10),
    };

    if (userForm.password) {
      payload.password = userForm.password;
    }

    return payload;
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();

    const validationError = validateUserForm();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    try {
      setIsSaving(true);

      const payload = buildUserPayload();

      if (editingUserId) {
        await updateAdminUser(editingUserId, payload);
      } else {
        await createAdminUser(payload);
      }

      setMessage({
        type: "success",
        text: editingUserId
          ? "Admin user updated successfully."
          : "Admin user created successfully.",
      });

      closeUserModal();
      await loadAdminUsers();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save admin user.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    const selectedUser = adminUsers.find((user) => user.id === userId);

    if (!selectedUser) {
      return;
    }

    const nextStatus =
      selectedUser.status === "disabled" ? "active" : "disabled";

    try {
      await updateAdminUserStatus(userId, nextStatus);

      setMessage({
        type: "success",
        text: "User status updated successfully.",
      });

      await loadAdminUsers();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to update user status.",
      });
    }
  };

  const handleDeleteUser = async (userId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this admin user?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteAdminUser(userId);

      setMessage({
        type: "success",
        text: "Admin user deleted successfully.",
      });

      await loadAdminUsers();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete admin user.",
      });
    }
  };

  const handleResetPassword = async (userEmail, userId) => {
    const nextPassword = window.prompt(
      `Enter new password for ${userEmail}. Minimum 6 characters.`
    );

    if (!nextPassword) {
      return;
    }

    if (nextPassword.length < 6) {
      setMessage({
        type: "error",
        text: "Password should be at least 6 characters.",
      });
      return;
    }

    try {
      await resetAdminUserPassword(userId, nextPassword);

      setMessage({
        type: "success",
        text: `Password reset successfully for ${userEmail}.`,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to reset password.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Users & Roles"
        subtitle="Create admin users, assign roles, manage permissions, reset passwords, disable accounts, and review access levels."
        breadcrumbs={[{label: "Users & Roles"}]}
        actionText="Add Admin User"
        onAction={openCreateUserModal}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by name, email, or phone..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="all">All roles</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading admin users..."
            description="Please wait while admin users are loaded from backend."
          />
        ) : filteredUsers.length === 0 ? (
          <AdminEmptyState
            title="No admin users found"
            description="Try changing the search or filters."
            actionText="Add Admin User"
            onAction={openCreateUserModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{getFullName(user)}</strong>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.phone || "—"}</td>
                    <td>{user.companyName || "—"}</td>
                    <td>{user.role}</td>
                    <td>
                      <AdminStatusBadge status={user.status} />
                    </td>
                    <td>{user.lastLogin}</td>
                    <td>{user.createdAt}</td>
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditUserModal(user.id),
                          },
                          {
                            label:
                              user.status === "disabled"
                                ? "Enable"
                                : "Disable",
                            onClick: () => handleToggleUserStatus(user.id),
                          },
                          {
                            label: "Reset Password",
                            onClick: () =>
                              handleResetPassword(user.email, user.id),
                          },
                          {
                            label: "Delete",
                            onClick: () => handleDeleteUser(user.id),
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
          showing={filteredUsers.length}
          total={adminUsers.length}
          label="admin users"
        />
      </section>

      <section className="admin-panel-card admin-role-matrix-card">
        <div className="admin-panel-card__header">
          <div>
            <h2>Role Permission Matrix</h2>
            <p className="admin-role-matrix-card__subtitle">
              Placeholder permission matrix for role-based UI and API access.
            </p>
          </div>

          <select
            className="admin-select"
            value={selectedRoleForMatrix}
            onChange={(event) => setSelectedRoleForMatrix(event.target.value)}
          >
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table admin-permission-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Permissions</th>
              </tr>
            </thead>

            <tbody>
              {permissionModules.map((moduleItem) => (
                <tr key={moduleItem.module}>
                  <td>
                    <strong>{moduleItem.module}</strong>
                  </td>

                  <td>
                    <div className="admin-permission-chip-list">
                      {moduleItem.permissions.map((permission) => (
                        <span
                          key={`${moduleItem.module}-${permission}`}
                          className="admin-permission-chip"
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="admin-role-matrix-card__note">
          Permission editing will be connected after backend role and permission
          APIs are added.
        </p>
      </section>

      <AdminModal
        isOpen={isUserModalOpen}
        title={editingUserId ? "Edit Admin User" : "Add Admin User"}
        subtitle="Configure admin user details, role assignment, account status, and access."
        size="lg"
        onClose={closeUserModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeUserModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-user-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save User"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-user-form" onSubmit={handleSaveUser}>
          <div className="admin-form-grid">
            <AdminFormField
              label="First Name"
              required
              value={userForm.firstName}
              onChange={(value) => updateUserFormField("firstName", value)}
              placeholder="First name"
            />

            <AdminFormField
              label="Last Name"
              required
              value={userForm.lastName}
              onChange={(value) => updateUserFormField("lastName", value)}
              placeholder="Last name"
            />

            <AdminFormField
              label="Email"
              type="email"
              required
              value={userForm.email}
              onChange={(value) => updateUserFormField("email", value)}
              placeholder="admin@example.com"
            />

            <AdminFormField
              label="Phone"
              value={userForm.phone}
              onChange={(value) => updateUserFormField("phone", value)}
              placeholder="Phone number"
            />

            <AdminFormField
              label="Company Name"
              required={userForm.role === "Company User"}
              value={userForm.companyName}
              onChange={(value) => updateUserFormField("companyName", value)}
              placeholder="Company name"
            />

            <AdminSelect
              label="Role"
              required
              value={userForm.role}
              onChange={(value) => updateUserFormField("role", value)}
              options={roleOptions}
            />

            <AdminSelect
              label="Status"
              value={userForm.status}
              onChange={(value) => updateUserFormField("status", value)}
              options={statusOptions}
            />

            {!editingUserId && (
              <>
                <AdminFormField
                  label="Password"
                  type="password"
                  required
                  value={userForm.password}
                  onChange={(value) => updateUserFormField("password", value)}
                  placeholder="Minimum 6 characters"
                />

                <AdminFormField
                  label="Confirm Password"
                  type="password"
                  required
                  value={userForm.confirmPassword}
                  onChange={(value) =>
                    updateUserFormField("confirmPassword", value)
                  }
                  placeholder="Confirm password"
                />
              </>
            )}
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminUsers;