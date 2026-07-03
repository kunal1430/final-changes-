import AdminEntityPage from "../components/AdminEntityPage";

const defaultFooterItems = [
  {
    id: "footer_001",
    title: "About Us",
    slug: "about-us",
    linkUrl: "/about",
    status: "active",
    position: "left",
    sortOrder: 1,
    updatedAt: "2026-06-01",
  },
  {
    id: "footer_002",
    title: "Privacy Policy",
    slug: "privacy-policy",
    linkUrl: "/privacy",
    status: "active",
    position: "left",
    sortOrder: 2,
    updatedAt: "2026-06-02",
  },
  {
    id: "footer_003",
    title: "Support",
    slug: "support",
    linkUrl: "/support",
    status: "inactive",
    position: "right",
    sortOrder: 1,
    updatedAt: "2026-06-03",
  },
];

const normalizeFooterItem = (footerItem) => ({
  id: footerItem?.id || `footer_${Date.now()}`,
  title: footerItem?.title || "",
  slug: footerItem?.slug || "",
  linkUrl: footerItem?.linkUrl || "",
  status: footerItem?.status || "active",
  position: footerItem?.position || "left",
  sortOrder: Number(footerItem?.sortOrder || 1),
  updatedAt: footerItem?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminFooterManager = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_footer_links"
      defaultItems={defaultFooterItems}
      normalizeItem={normalizeFooterItem}
      pageTitle="Footer Manager"
      subtitle="Manage footer links, positions, and ordering for the storefront." 
      breadcrumbs={[{ label: "Footer Manager" }]}
      actionText="Add Footer Link"
      recordLabel="footer link"
      recordLabelPlural="footer links"
      searchFields={["title", "slug", "linkUrl"]}
      filterFields={[
        { name: "position", label: "Position", options: ["left", "right"] },
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true },
        { name: "linkUrl", label: "Link URL", type: "text", placeholder: "/example" },
        { name: "position", label: "Position", type: "select", options: ["left", "right"] },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        { name: "sortOrder", label: "Sort Order", type: "number" },
      ]}
      tableColumns={[
        { key: "title", label: "Title" },
        { key: "position", label: "Position" },
        { key: "linkUrl", label: "Link" },
        { key: "status", label: "Status", render: (item) => <span>{item.status}</span> },
        { key: "sortOrder", label: "Sort" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminFooterManager;
