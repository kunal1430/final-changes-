import AdminEntityPage from "../components/AdminEntityPage";

const defaultRoles = [
  {
    id: "role_001",
    name: "Super Admin",
    description: "Full system access with all permissions",
    permissions: ["dashboard_view", "pages_create", "products_manage", "users_manage"],
    status: "active",
    createdAt: "2026-06-01",
  },
  {
    id: "role_002",
    name: "Content Editor",
    description: "Can create and edit pages and content",
    permissions: ["dashboard_view", "pages_create", "pages_edit"],
    status: "active",
    createdAt: "2026-06-01",
  },
];

const normalizeRole = (role) => ({
  id: role?.id || `role_${Date.now()}`,
  name: role?.name || "",
  description: role?.description || "",
  permissions: role?.permissions || [],
  status: role?.status || "active",
  createdAt: role?.createdAt || new Date().toISOString().slice(0, 10),
});

const AdminRoles = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_roles"
      defaultItems={defaultRoles}
      normalizeItem={normalizeRole}
      pageTitle="Role Management"
      subtitle="Manage admin roles and permission matrices." 
      breadcrumbs={[{ label: "Role Management" }]}
      actionText="Add Role"
      recordLabel="role"
      recordLabelPlural="roles"
      searchFields={["name", "description"]}
      filterFields={[
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "name", label: "Role Name", type: "text", required: true },
        { name: "description", label: "Role Description", type: "textarea" },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
      ]}
      tableColumns={[
        { key: "name", label: "Role Name" },
        { key: "description", label: "Description" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Created" },
      ]}
    />
  );
};

export default AdminRoles;
