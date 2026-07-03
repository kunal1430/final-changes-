import AdminEntityPage from "../components/AdminEntityPage";

const defaultVendors = [
  {
    id: "vendor_001",
    name: "Prime Supply",
    slug: "prime-supply",
    website: "https://primesupply.example.com",
    contactEmail: "sales@primesupply.example.com",
    status: "active",
    sortOrder: 1,
    updatedAt: "2026-06-01",
  },
  {
    id: "vendor_002",
    name: "Alpha Distribution",
    slug: "alpha-distribution",
    website: "https://alpha.example.com",
    contactEmail: "contact@alpha.example.com",
    status: "inactive",
    sortOrder: 2,
    updatedAt: "2026-06-02",
  },
];

const normalizeVendor = (vendor) => ({
  id: vendor?.id || `vendor_${Date.now()}`,
  name: vendor?.name || "",
  slug: vendor?.slug || "",
  website: vendor?.website || "",
  contactEmail: vendor?.contactEmail || "",
  status: vendor?.status || "active",
  sortOrder: Number(vendor?.sortOrder || 1),
  updatedAt: vendor?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminVendors = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_vendors"
      defaultItems={defaultVendors}
      normalizeItem={normalizeVendor}
      pageTitle="Vendor / Third-Party Product Management"
      subtitle="Manage vendor partners, supplier details, and import-ready vendor records." 
      breadcrumbs={[{ label: "Vendor Management" }]}
      actionText="Add Vendor"
      recordLabel="vendor"
      recordLabelPlural="vendors"
      searchFields={["name", "slug", "website", "contactEmail"]}
      filterFields={[
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "name", label: "Vendor Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true },
        { name: "website", label: "Website", type: "text", placeholder: "https://example.com" },
        { name: "contactEmail", label: "Contact Email", type: "email" },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        { name: "sortOrder", label: "Sort Order", type: "number" },
      ]}
      tableColumns={[
        { key: "name", label: "Vendor" },
        { key: "website", label: "Website" },
        { key: "contactEmail", label: "Contact Email" },
        { key: "status", label: "Status" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminVendors;
