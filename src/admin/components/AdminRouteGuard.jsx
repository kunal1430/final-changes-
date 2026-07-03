import {
  adminActions,
  canAccessAdminModule,
  isAdminAuthenticated,
} from "../utils/adminAccess";

const AdminRouteGuard = ({
  moduleName,
  action = adminActions.VIEW,
  children,
}) => {
  const isAuthenticated = isAdminAuthenticated();

  if (!isAuthenticated) {
    window.location.href = "/admin/login";
    return null;
  }

  const hasPermission = moduleName
    ? canAccessAdminModule(moduleName, action)
    : true;

  if (!hasPermission) {
    return (
      <div className="admin-access-denied">
        <h2>Access Denied</h2>
        <p>You do not have permission to view this admin module.</p>
        <button type="button" onClick={() => (window.location.href = "/admin")}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  return children;
};

export default AdminRouteGuard;