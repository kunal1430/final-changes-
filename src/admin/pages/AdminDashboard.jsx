import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Page Status Chart Data
const pageStatusData = [
  { status: "Published", count: 18, fill: "#22c55e" },
  { status: "Draft", count: 6, fill: "#94a3b8" },
  { status: "Pending Approval", count: 4, fill: "#f97316" },
];

// Content Distribution Data
const contentDistributionData = [
  { category: "Pages", count: 24, fill: "#3b82f6" },
  { category: "Products", count: 128, fill: "#8b5cf6" },
  { category: "Media", count: 342, fill: "#ec4899" },
  { category: "Users", count: 12, fill: "#06b6d4" },
];

// Approval Status Data
const approvalData = [
  { name: "Active/Published", value: 119, fill: "#22c55e" },
  { name: "Pending Review", value: 13, fill: "#f97316" },
];

const recentActivities = [
  "Home page updated by Content Editor",
  "Product catalog import completed",
  "About page submitted for review",
  "New media files uploaded",
  "Product approval requested by Product Manager",
];

const AdminDashboard = () => {
  return (
    <AdminLayout>
      <AdminPageHeader
        title="Dashboard"
        subtitle="Overview of pages, products, approvals, media, and admin activity."
        breadcrumbs={[{ label: "Dashboard" }]}
      />

      {/* Charts Section */}
      <section className="admin-dashboard-charts">
        {/* Page Status Bar Chart */}
        <article className="admin-chart-card">
          <div className="admin-chart-card__header">
            <h3>Page Status Overview</h3>
            <p>Distribution of pages by status</p>
          </div>
          <div className="admin-chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pageStatusData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="status" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                  cursor={{ fill: "rgba(0, 0, 0, 0.1)" }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Content Distribution Pie Chart */}
        <article className="admin-chart-card">
          <div className="admin-chart-card__header">
            <h3>Content Distribution</h3>
            <p>Breakdown by content type</p>
          </div>
          <div className="admin-chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <Pie
                  data={contentDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ category, count }) => `${category}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {contentDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Approval Status Pie Chart */}
        <article className="admin-chart-card">
          <div className="admin-chart-card__header">
            <h3>Approval Status</h3>
            <p>Content review progress</p>
          </div>
          <div className="admin-chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <Pie
                  data={approvalData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {approvalData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-panel-card">
          <div className="admin-panel-card__header">
            <h2>Recent Activities</h2>
          </div>

          <ul className="admin-activity-list">
            {recentActivities.map((activity) => (
              <li key={activity}>{activity}</li>
            ))}
          </ul>
        </article>

        <article className="admin-panel-card">
          <div className="admin-panel-card__header">
            <h2>Quick Actions</h2>
          </div>

          <div className="admin-quick-actions">
            <a href="/admin/pages" className="admin-quick-action">
              Manage Pages
            </a>

            <a href="/admin/products" className="admin-quick-action">
              Manage Products
            </a>

            <a href="/admin/media" className="admin-quick-action">
              Open Media Library
            </a>
                
            <a href="/admin/approvals" className="admin-quick-action">
              Review Approvals
            </a>
          </div>
        </article>
      </section>
    </AdminLayout>
  );
};

export default AdminDashboard;