import {
  clearAdminSession,
  getAdminSession,
} from "../utils/adminAccess";

const AdminTopbar = () => {
  const adminSession = getAdminSession();

  const handleLogout = () => {
    clearAdminSession();
    window.location.href = "/admin/login";
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left">
        <p className="admin-topbar__eyebrow">Admin Control Center</p>
        <span className="admin-topbar__caption">
          Dynamic B2B website management
        </span>
      </div>

      <div className="admin-topbar__actions">
        <div className="admin-topbar__user">
          <span className="admin-topbar__user-name">
            {adminSession.user?.name || "Admin User"}
          </span>

          <span className="admin-topbar__user-role">
            {adminSession.user?.role || "Super Admin"}
          </span>
        </div>

        <button
          type="button"
          className="admin-topbar__logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default AdminTopbar;