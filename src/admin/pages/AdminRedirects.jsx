import AdminEntityPage from "../components/AdminEntityPage";

const defaultRedirects = [
  {
    id: "redirect_001",
    fromPath: "/old-products",
    toPath: "/products",
    type: "301",
    status: "active",
    updatedAt: "2026-06-01",
  },
  {
    id: "redirect_002",
    fromPath: "/old-contact",
    toPath: "/contact",
    type: "302",
    status: "active",
    updatedAt: "2026-06-02",
  },
];

const normalizeRedirect = (rule) => ({
  id: rule?.id || `redirect_${Date.now()}`,
  fromPath: rule?.fromPath || "",
  toPath: rule?.toPath || "",
  type: rule?.type || "301",
  status: rule?.status || "active",
  updatedAt: rule?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminRedirects = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_redirects"
      defaultItems={defaultRedirects}
      normalizeItem={normalizeRedirect}
      pageTitle="Redirect Manager"
      subtitle="Manage URL redirects for legacy pages and SEO-friendly path updates." 
      breadcrumbs={[{ label: "Redirect Manager" }]}
      actionText="Add Redirect"
      recordLabel="redirect"
      recordLabelPlural="redirects"
      searchFields={["fromPath", "toPath", "type", "status"]}
      filterFields={[
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "fromPath", label: "From Path", type: "text", required: true, placeholder: "/old-page" },
        { name: "toPath", label: "To Path", type: "text", required: true, placeholder: "/new-page" },
        { name: "type", label: "Redirect Type", type: "select", options: ["301", "302"] },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
      ]}
      tableColumns={[
        { key: "fromPath", label: "From" },
        { key: "toPath", label: "To" },
        { key: "type", label: "Type" },
        { key: "status", label: "Status" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminRedirects;
