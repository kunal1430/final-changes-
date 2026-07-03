import AdminSidebar from "../components/AdminSidebar";
import AdminTopbar from "../components/AdminTopbar";
import { isAdminAuthenticated } from "../utils/adminAccess";

const AdminLayout = ({ children }) => {
  if (!isAdminAuthenticated()) {
    window.location.href = "/admin/login";
    return null;
  }

  return (
    <div className="admin-app">
      <AdminSidebar />

      <div className="admin-main">
        <AdminTopbar />

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
