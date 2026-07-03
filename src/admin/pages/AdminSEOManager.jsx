import AdminEntityPage from "../components/AdminEntityPage";

const defaultSeoRules = [
  {
    id: "seo_001",
    page: "Home",
    metaTitle: "Exclusive B2B E-commerce Platform",
    metaDescription: "Manage the storefront SEO metadata for the home page.",
    status: "active",
    updatedAt: "2026-06-01",
  },
  {
    id: "seo_002",
    page: "Products",
    metaTitle: "Industrial Products Catalog",
    metaDescription: "Discover our product catalog and filtering options.",
    status: "active",
    updatedAt: "2026-06-02",
  },
];

const normalizeSeoRule = (rule) => ({
  id: rule?.id || `seo_${Date.now()}`,
  page: rule?.page || "",
  metaTitle: rule?.metaTitle || "",
  metaDescription: rule?.metaDescription || "",
  status: rule?.status || "active",
  updatedAt: rule?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminSEOManager = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_seo_rules"
      defaultItems={defaultSeoRules}
      normalizeItem={normalizeSeoRule}
      pageTitle="SEO Manager"
      subtitle="Configure SEO metadata for key pages and marketing content." 
      breadcrumbs={[{ label: "SEO Manager" }]}
      actionText="Add SEO Rule"
      recordLabel="SEO rule"
      recordLabelPlural="SEO rules"
      searchFields={["page", "metaTitle", "metaDescription", "status"]}
      filterFields={[
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "page", label: "Page", type: "text", required: true },
        { name: "metaTitle", label: "Meta Title", type: "text", placeholder: "Up to 60 characters" },
        { name: "metaDescription", label: "Meta Description", type: "textarea", placeholder: "Up to 160 characters" },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
      ]}
      tableColumns={[
        { key: "page", label: "Page" },
        { key: "metaTitle", label: "Meta Title" },
        { key: "status", label: "Status" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminSEOManager;
