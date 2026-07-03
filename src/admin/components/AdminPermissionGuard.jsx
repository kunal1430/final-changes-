import {
  adminActions,
  canAccessAdminModule,
} from "../utils/adminAccess";

const AdminPermissionGuard = ({
  moduleName,
  action = adminActions.VIEW,
  children,
  fallback = null,
}) => {
  const hasPermission = moduleName
    ? canAccessAdminModule(moduleName, action)
    : true;

  if (!hasPermission) {
    return fallback;
  }

  return children;
};

export default AdminPermissionGuard;