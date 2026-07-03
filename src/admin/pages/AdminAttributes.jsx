import AdminEntityPage from "../components/AdminEntityPage";

const defaultAttributes = [
  {
    id: "attr_001",
    name: "Color",
    slug: "color",
    type: "Dropdown",
    values: "Red,Green,Blue",
    status: "active",
    sortOrder: 1,
    updatedAt: "2026-06-01",
  },
  {
    id: "attr_002",
    name: "Size",
    slug: "size",
    type: "Dropdown",
    values: "S,M,L,XL",
    status: "active",
    sortOrder: 2,
    updatedAt: "2026-06-02",
  },
  {
    id: "attr_003",
    name: "Material",
    slug: "material",
    type: "Text",
    values: "",
    status: "inactive",
    sortOrder: 3,
    updatedAt: "2026-06-03",
  },
];

const normalizeAttribute = (attribute) => ({
  id: attribute?.id || `attr_${Date.now()}`,
  name: attribute?.name || "",
  slug: attribute?.slug || "",
  type: attribute?.type || "Text",
  values: attribute?.values || "",
  status: attribute?.status || "active",
  sortOrder: Number(attribute?.sortOrder || 1),
  updatedAt: attribute?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminAttributes = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_attributes"
      defaultItems={defaultAttributes}
      normalizeItem={normalizeAttribute}
      pageTitle="Product Attributes"
      subtitle="Manage attribute definitions used by product catalog and filtering." 
      breadcrumbs={[{ label: "Product Attributes" }]}
      actionText="Add Attribute"
      recordLabel="attribute"
      recordLabelPlural="attributes"
      searchFields={["name", "slug", "type"]}
      filterFields={[
        { name: "type", label: "Type", options: ["Text", "Dropdown", "Number"] },
        { name: "status", label: "Status", options: ["active", "inactive"] },
      ]}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true },
        { name: "type", label: "Attribute Type", type: "select", options: ["Text", "Dropdown", "Number"] },
        { name: "values", label: "Values", type: "text", placeholder: "Comma-separated values" },
        { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        { name: "sortOrder", label: "Sort Order", type: "number" },
      ]}
      tableColumns={[
        { key: "name", label: "Attribute" },
        { key: "type", label: "Type" },
        { key: "values", label: "Values" },
        { key: "status", label: "Status" },
        { key: "sortOrder", label: "Sort" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminAttributes;
