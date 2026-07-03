const ADMIN_AUTH_STORAGE_KEY = "exclusive_admin_auth";

export const adminRoles = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  CONTENT_EDITOR: "Content Editor",
  CONTENT_REVIEWER: "Content Reviewer",
  PRODUCT_MANAGER: "Product Manager",
  SALES_MANAGER: "Sales Manager",
  COMPANY_USER: "Company User",
};

export const adminModules = {
  DASHBOARD: "dashboard",
  PAGES: "pages",
  MEDIA: "media",
  PRODUCTS: "products",
  CATEGORIES: "categories",
  MENU: "menu",
  BRANDS: "brands",
  ATTRIBUTES: "attributes",
  COMPANIES: "companies",
  COMPANY_USERS: "company_users",
  FOOTER: "footer",
  RFQS: "rfqs",
  NOTIFICATIONS: "notifications",
  AUDIT_LOGS: "audit_logs",
  ROLES: "roles",
  ORDERS: "orders",
  VENDORS: "vendors",
  FORM_SUBMISSIONS: "form_submissions",
  SEO: "seo",
  REDIRECTS: "redirects",
  USERS: "users",
  APPROVALS: "approvals",
  SETTINGS: "settings",
};

export const adminActions = {
  VIEW: "view",
  CREATE: "create",
  EDIT: "edit",
  DELETE: "delete",
  PUBLISH: "publish",
  APPROVE: "approve",
  MANAGE: "manage",
};

export const adminLoginUsers = [
  {
    id: "admin_user_001",
    name: "Super Admin",
    email: "superadmin@example.com",
    password: "super123",
    role: adminRoles.SUPER_ADMIN,
  },
  {
    id: "admin_user_002",
    name: "Admin",
    email: "admin@example.com",
    password: "admin123",
    role: adminRoles.ADMIN,
  },
  {
    id: "admin_user_003",
    name: "Content Editor",
    email: "editor@example.com",
    password: "editor123",
    role: adminRoles.CONTENT_EDITOR,
  },
  {
    id: "admin_user_004",
    name: "Content Reviewer",
    email: "reviewer@example.com",
    password: "reviewer123",
    role: adminRoles.CONTENT_REVIEWER,
  },
  {
    id: "admin_user_005",
    name: "Product Manager",
    email: "productmanager@example.com",
    password: "product123",
    role: adminRoles.PRODUCT_MANAGER,
  },
  {
    id: "admin_user_006",
    name: "Sales Manager",
    email: "salesmanager@example.com",
    password: "sales123",
    role: adminRoles.SALES_MANAGER,
  },
];

const rolePermissionMap = {
  [adminRoles.SUPER_ADMIN]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view", "create", "edit", "delete", "publish"],
    [adminModules.MEDIA]: ["view", "create", "edit", "delete"],
    [adminModules.PRODUCTS]: ["view", "create", "edit", "delete", "publish"],
    [adminModules.CATEGORIES]: ["view", "create", "edit", "delete"],
    [adminModules.MENU]: ["view", "create", "edit", "delete"],
    [adminModules.BRANDS]: ["view", "create", "edit", "delete"],
    [adminModules.ATTRIBUTES]: ["view", "create", "edit", "delete"],
    [adminModules.COMPANIES]: ["view", "create", "edit", "delete"],
    [adminModules.COMPANY_USERS]: ["view", "create", "edit", "delete"],
    [adminModules.FOOTER]: ["view", "create", "edit", "delete"],
    [adminModules.RFQS]: ["view", "create", "edit", "delete"],
    [adminModules.NOTIFICATIONS]: ["view", "create", "edit", "delete"],
    [adminModules.AUDIT_LOGS]: ["view"],
    [adminModules.ROLES]: ["view", "create", "edit", "delete"],
    [adminModules.ORDERS]: ["view", "create", "edit", "delete"],
    [adminModules.VENDORS]: ["view", "create", "edit", "delete"],
    [adminModules.FORM_SUBMISSIONS]: ["view", "create", "edit", "delete"],
    [adminModules.SEO]: ["view", "create", "edit", "delete"],
    [adminModules.REDIRECTS]: ["view", "create", "edit", "delete"],
    [adminModules.USERS]: ["view", "create", "edit", "delete", "manage"],
    [adminModules.APPROVALS]: ["view", "approve", "edit", "delete"],
    [adminModules.SETTINGS]: ["view", "edit", "manage"],
  },

  [adminRoles.ADMIN]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view", "create", "edit", "publish"],
    [adminModules.MEDIA]: ["view", "create", "edit", "delete"],
    [adminModules.PRODUCTS]: ["view", "create", "edit", "publish"],
    [adminModules.CATEGORIES]: ["view", "create", "edit"],
    [adminModules.MENU]: ["view", "create", "edit"],
    [adminModules.BRANDS]: ["view", "create", "edit"],
    [adminModules.ATTRIBUTES]: ["view", "create", "edit"],
    [adminModules.COMPANIES]: ["view", "create", "edit"],
    [adminModules.COMPANY_USERS]: ["view", "create", "edit"],
    [adminModules.FOOTER]: ["view", "create", "edit"],
    [adminModules.RFQS]: ["view", "create", "edit"],
    [adminModules.NOTIFICATIONS]: ["view", "create", "edit"],
    [adminModules.AUDIT_LOGS]: ["view"],
    [adminModules.ROLES]: ["view", "edit"],
    [adminModules.ORDERS]: ["view", "create", "edit"],
    [adminModules.VENDORS]: ["view", "create", "edit"],
    [adminModules.FORM_SUBMISSIONS]: ["view", "create", "edit"],
    [adminModules.SEO]: ["view", "create", "edit"],
    [adminModules.REDIRECTS]: ["view", "create", "edit"],
    [adminModules.USERS]: ["view", "edit"],
    [adminModules.APPROVALS]: ["view", "approve"],
    [adminModules.SETTINGS]: ["view", "edit"],
  },

  [adminRoles.CONTENT_EDITOR]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view", "create", "edit"],
    [adminModules.MEDIA]: ["view", "create", "edit"],
    [adminModules.PRODUCTS]: ["view"],
    [adminModules.CATEGORIES]: ["view"],
    [adminModules.MENU]: ["view", "create", "edit"],
    [adminModules.BRANDS]: ["view"],
    [adminModules.ATTRIBUTES]: ["view", "create", "edit"],
    [adminModules.COMPANIES]: ["view", "create", "edit"],
    [adminModules.COMPANY_USERS]: ["view", "create", "edit"],
    [adminModules.FOOTER]: ["view", "create", "edit"],
    [adminModules.RFQS]: ["view", "create", "edit"],
    [adminModules.ORDERS]: ["view"],
    [adminModules.VENDORS]: ["view"],
    [adminModules.FORM_SUBMISSIONS]: ["view"],
    [adminModules.SEO]: ["view"],
    [adminModules.REDIRECTS]: ["view"],
    [adminModules.USERS]: [],
    [adminModules.APPROVALS]: ["view"],
    [adminModules.SETTINGS]: [],
  },

  [adminRoles.CONTENT_REVIEWER]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view", "edit"],
    [adminModules.MEDIA]: ["view"],
    [adminModules.PRODUCTS]: ["view"],
    [adminModules.CATEGORIES]: ["view"],
    [adminModules.MENU]: ["view"],
    [adminModules.BRANDS]: ["view"],
    [adminModules.ATTRIBUTES]: ["view"],
    [adminModules.COMPANIES]: ["view"],
    [adminModules.COMPANY_USERS]: ["view"],
    [adminModules.FOOTER]: ["view"],
    [adminModules.RFQS]: ["view"],
    [adminModules.ORDERS]: ["view"],
    [adminModules.VENDORS]: ["view"],
    [adminModules.FORM_SUBMISSIONS]: ["view"],
    [adminModules.SEO]: ["view"],
    [adminModules.REDIRECTS]: ["view"],
    [adminModules.USERS]: [],
    [adminModules.APPROVALS]: ["view", "approve"],
    [adminModules.SETTINGS]: [],
    [adminModules.NOTIFICATIONS]: [],
    [adminModules.AUDIT_LOGS]: ["view"],
    [adminModules.ROLES]: [],
  },

  [adminRoles.PRODUCT_MANAGER]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view"],
    [adminModules.MEDIA]: ["view", "create", "edit"],
    [adminModules.PRODUCTS]: ["view", "create", "edit", "delete"],
    [adminModules.CATEGORIES]: ["view", "create", "edit"],
    [adminModules.MENU]: ["view"],
    [adminModules.BRANDS]: ["view", "create", "edit"],
    [adminModules.ATTRIBUTES]: ["view", "create", "edit"],
    [adminModules.COMPANIES]: ["view"],
    [adminModules.COMPANY_USERS]: ["view"],
    [adminModules.FOOTER]: ["view"],
    [adminModules.RFQS]: ["view"],
    [adminModules.ORDERS]: ["view"],
    [adminModules.VENDORS]: ["view", "create", "edit"],
    [adminModules.FORM_SUBMISSIONS]: ["view"],
    [adminModules.SEO]: ["view", "create", "edit"],
    [adminModules.REDIRECTS]: ["view"],
    [adminModules.USERS]: [],
    [adminModules.APPROVALS]: ["view"],
    [adminModules.SETTINGS]: [],
    [adminModules.NOTIFICATIONS]: [],
    [adminModules.AUDIT_LOGS]: [],
    [adminModules.ROLES]: [],
  },

  [adminRoles.SALES_MANAGER]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PAGES]: ["view"],
    [adminModules.MEDIA]: ["view"],
    [adminModules.PRODUCTS]: ["view"],
    [adminModules.CATEGORIES]: ["view"],
    [adminModules.MENU]: ["view"],
    [adminModules.BRANDS]: ["view"],
    [adminModules.ATTRIBUTES]: ["view"],
    [adminModules.COMPANIES]: ["view", "create", "edit"],
    [adminModules.COMPANY_USERS]: ["view", "create", "edit"],
    [adminModules.FOOTER]: ["view"],
    [adminModules.RFQS]: ["view", "create", "edit"],
    [adminModules.ORDERS]: ["view", "create", "edit"],
    [adminModules.VENDORS]: ["view"],
    [adminModules.FORM_SUBMISSIONS]: ["view"],
    [adminModules.SEO]: ["view"],
    [adminModules.REDIRECTS]: ["view"],
    [adminModules.USERS]: [],
    [adminModules.APPROVALS]: ["view", "approve"],
    [adminModules.SETTINGS]: [],
    [adminModules.NOTIFICATIONS]: [],
    [adminModules.AUDIT_LOGS]: [],
    [adminModules.ROLES]: [],
  },

  [adminRoles.COMPANY_USER]: {
    [adminModules.DASHBOARD]: ["view"],
    [adminModules.PRODUCTS]: ["view", "create", "edit"],
    [adminModules.CATEGORIES]: ["view"],
    [adminModules.MEDIA]: ["view", "create"],
    [adminModules.ORDERS]: ["view"],
    [adminModules.COMPANY_USERS]: ["view", "create"],
},

};


export const getAdminSession = () => {
  const storedSession = localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);

  if (!storedSession) {
    return {
      isAuthenticated: false,
      user: null,
      accessToken: "",
    };
  }

  try {
    const parsedSession = JSON.parse(storedSession);

    return {
      isAuthenticated: Boolean(parsedSession?.isAuthenticated),
      user: parsedSession?.user || null,
      accessToken: parsedSession?.accessToken || "",
    };
  } catch {
    localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);

    return {
      isAuthenticated: false,
      user: null,
      accessToken: "",
    };
  }
};

export const setAdminSession = (session) => {
  localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(session));
};

export const clearAdminSession = () => {
  localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
};

export const saveBackendAdminSession = (loginResult) => {
  const backendAdmin = loginResult?.admin || {};

  const session = {
    isAuthenticated: true,
    accessToken: loginResult?.accessToken || "",
    tokenType: loginResult?.tokenType || "bearer",
    user: {
      id: backendAdmin.id,
      name:
        backendAdmin.displayName ||
        backendAdmin.name ||
        `${backendAdmin.firstName || ""} ${backendAdmin.lastName || ""}`.trim() ||
        backendAdmin.role,
      email: backendAdmin.email,
      role: backendAdmin.role,
      companyName: backendAdmin.companyName || "",
      companyUserRole: backendAdmin.companyUserRole || "",
      firstName: backendAdmin.firstName || "",
      lastName: backendAdmin.lastName || "",
      displayName:
        backendAdmin.displayName ||
        backendAdmin.name ||
        `${backendAdmin.firstName || ""} ${backendAdmin.lastName || ""}`.trim() ||
        backendAdmin.role,
      status: backendAdmin.status,
      isActive: backendAdmin.isActive,
    },
  };

  setAdminSession(session);

  return session;
};

export const loginAdminUser = () => {
  return {
    success: false,
    message: "Admin login is now handled by the backend.",
  };
};

export const getCurrentAdminRole = () => {
  const session = getAdminSession();

  return session?.user?.role || "";
};

export const getCurrentAdminUser = () => {
  const session = getAdminSession();

  return session?.user || null;
};

export const getAdminAccessToken = () => {
  const session = getAdminSession();

  return session?.accessToken || "";
};

export const isAdminAuthenticated = () => {
  const session = getAdminSession();

  return Boolean(
    session?.isAuthenticated &&
      session?.user &&
      session?.accessToken
  );
};

export const getRolePermissions = (role) => {
  return rolePermissionMap[role] || {};
};

export const canAccessAdminModule = (moduleName, action = "view", role) => {
  const currentRole = role || getCurrentAdminRole();
  const rolePermissions = getRolePermissions(currentRole);
  const modulePermissions = rolePermissions[moduleName] || [];

  return modulePermissions.includes(action);
};

export const getVisibleAdminNavigationItems = (navigationItems = []) => {
  const currentRole = getCurrentAdminRole();

  return navigationItems.filter((item) => {
    if (!item.module) {
      return true;
    }

    return canAccessAdminModule(item.module, "view", currentRole);
  });
};