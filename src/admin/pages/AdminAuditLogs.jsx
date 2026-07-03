import AdminEntityPage from "../components/AdminEntityPage";

const defaultAuditLogs = [
  {
    id: "audit_001",
    timestamp: "2026-06-01 10:30:00",
    user: "admin@example.com",
    module: "Pages",
    action: "Created",
    entityType: "Page",
    entityName: "About Us",
    ipAddress: "192.168.1.1",
  },
  {
    id: "audit_002",
    timestamp: "2026-06-01 11:15:00",
    user: "editor@example.com",
    module: "Products",
    action: "Updated",
    entityType: "Product",
    entityName: "Industrial Cable",
    ipAddress: "192.168.1.2",
  },
];

const normalizeAuditLog = (log) => ({
  id: log?.id || `audit_${Date.now()}`,
  timestamp: log?.timestamp || new Date().toISOString(),
  user: log?.user || "",
  module: log?.module || "",
  action: log?.action || "",
  entityType: log?.entityType || "",
  entityName: log?.entityName || "",
  ipAddress: log?.ipAddress || "",
});

const AdminAuditLogs = () => {
  return (
    <AdminEntityPage
      storageKey="exclusive_admin_audit_logs"
      defaultItems={defaultAuditLogs}
      normalizeItem={normalizeAuditLog}
      pageTitle="Audit Logs"
      subtitle="View system activity logs and user actions." 
      breadcrumbs={[{ label: "Audit Logs" }]}
      actionText="View Log"
      recordLabel="audit log"
      recordLabelPlural="audit logs"
      searchFields={["user", "module", "action", "entityName"]}
      filterFields={[
        { name: "module", label: "Module", options: ["Pages", "Products", "Users", "Orders", "RFQs"] },
        { name: "action", label: "Action", options: ["Created", "Updated", "Deleted", "Published", "Approved"] },
      ]}
      fields={[
        { name: "timestamp", label: "Timestamp", type: "text" },
        { name: "user", label: "User", type: "text" },
        { name: "module", label: "Module", type: "text" },
        { name: "action", label: "Action", type: "text" },
        { name: "entityType", label: "Entity Type", type: "text" },
        { name: "entityName", label: "Entity Name", type: "text" },
        { name: "ipAddress", label: "IP Address", type: "text" },
      ]}
      tableColumns={[
        { key: "timestamp", label: "Timestamp" },
        { key: "user", label: "User" },
        { key: "module", label: "Module" },
        { key: "action", label: "Action" },
        { key: "entityType", label: "Entity Type" },
        { key: "entityName", label: "Entity Name" },
        { key: "ipAddress", label: "IP Address" },
      ]}
    />
  );
};

export default AdminAuditLogs;
