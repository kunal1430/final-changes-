import AdminEntityPage from "../components/AdminEntityPage";

const defaultRfqs = [
  {
    id: "rfq_001",
    reference: "RFQ-2026-0001",
    company: "Acme Industrial",
    product: "Industrial Cable",
    quantity: 120,
    status: "pending",
    sortOrder: 1,
    updatedAt: "2026-06-01",
  },
  {
    id: "rfq_002",
    reference: "RFQ-2026-0002",
    company: "Global Components",
    product: "Connector Kit",
    quantity: 200,
    status: "approved",
    sortOrder: 2,
    updatedAt: "2026-06-02",
  },
];

const normalizeRfq = (rfq) => ({
  id: rfq?.id || `rfq_${Date.now()}`,
  reference: rfq?.reference || "",
  company: rfq?.company || "",
  product: rfq?.product || "",
  quantity: Number(rfq?.quantity || 0),
  status: rfq?.status || "pending",
  sortOrder: Number(rfq?.sortOrder || 1),
  updatedAt: rfq?.updatedAt || new Date().toISOString().slice(0, 10),
});

const AdminRFQs = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_rfqs"
      defaultItems={defaultRfqs}
      normalizeItem={normalizeRfq}
      pageTitle="RFQ Management"
      subtitle="Manage requests for quotes, quantities, and approval status." 
      breadcrumbs={[{ label: "RFQ Management" }]}
      actionText="Add RFQ"
      recordLabel="RFQ"
      recordLabelPlural="RFQs"
      searchFields={["reference", "company", "product", "status"]}
      filterFields={[
        { name: "status", label: "Status", options: ["pending", "approved", "rejected"] },
      ]}
      fields={[
        { name: "reference", label: "RFQ Reference", type: "text", required: true },
        { name: "company", label: "Company", type: "text", required: true },
        { name: "product", label: "Product", type: "text", required: true },
        { name: "quantity", label: "Quantity", type: "number" },
        { name: "status", label: "Status", type: "select", options: ["pending", "approved", "rejected"] },
        { name: "sortOrder", label: "Sort Order", type: "number" },
      ]}
      tableColumns={[
        { key: "reference", label: "Reference" },
        { key: "company", label: "Company" },
        { key: "product", label: "Product" },
        { key: "quantity", label: "Quantity" },
        { key: "status", label: "Status" },
        { key: "updatedAt", label: "Updated" },
      ]}
    />
  );
};

export default AdminRFQs;
