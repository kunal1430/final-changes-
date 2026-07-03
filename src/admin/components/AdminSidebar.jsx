import {
  adminModules,
  clearAdminSession,
  getAdminSession,
  getVisibleAdminNavigationItems,
} from "../utils/adminAccess";

const adminNavItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    module: adminModules.DASHBOARD,
  },
  {
    label: "Pages Manager",
    href: "/admin/pages",
    module: adminModules.PAGES,
  },
  {
    label: "Product Catalog",
    href: "/admin/products",
    module: adminModules.PRODUCTS,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    module: adminModules.CATEGORIES,
  },
  {
    label: "Menu Manager",
    href: "/admin/menu",
    module: adminModules.MENU,
  },
  {
    label: "Brands",
    href: "/admin/brands",
    module: adminModules.BRANDS,
  },
  {
    label: "Attributes",
    href: "/admin/attributes",
    module: adminModules.ATTRIBUTES,
  },
  {
    label: "Companies",
    href: "/admin/companies",
    module: adminModules.COMPANIES,
  },
  {
    label: "Company Users",
    href: "/admin/company-users",
    module: adminModules.COMPANY_USERS,
  },
  {
    label: "Footer Manager",
    href: "/admin/footer",
    module: adminModules.FOOTER,
  },
  {
    label: "RFQs",
    href: "/admin/rfqs",
    module: adminModules.RFQS,
  },
  {
    label: "Notifications",
    href: "/admin/notifications",
    module: adminModules.NOTIFICATIONS,
  },
  {
    label: "Audit Logs",
    href: "/admin/audit-logs",
    module: adminModules.AUDIT_LOGS,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    module: adminModules.ORDERS,
  },
  {
    label: "Vendors",
    href: "/admin/vendors",
    module: adminModules.VENDORS,
  },
  {
    label: "Form Submissions",
    href: "/admin/form-submissions",
    module: adminModules.FORM_SUBMISSIONS,
  },
  {
    label: "SEO Manager",
    href: "/admin/seo",
    module: adminModules.SEO,
  },
  {
    label: "Redirects",
    href: "/admin/redirects",
    module: adminModules.REDIRECTS,
  },
  {
    label: "Media Library",
    href: "/admin/media",
    module: adminModules.MEDIA,
  },
  {
    label: "Approvals",
    href: "/admin/approvals",
    module: adminModules.APPROVALS,
  },
  {
    label: "Users & Roles",
    href: "/admin/users",
    module: adminModules.USERS,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    module: adminModules.SETTINGS,
  },
];

const AdminSidebar = () => {
  const currentPath = window.location.pathname;
  const adminSession = getAdminSession();
  const visibleNavItems = getVisibleAdminNavigationItems(adminNavItems);

  const handleLogout = () => {
    clearAdminSession();
    window.location.href = "/admin/login";
  };

  return (
    <aside className="admin-sidebar">
      <a href="/admin/dashboard" className="admin-sidebar__brand">
        Exclusive Admin
      </a>

      <div className="admin-sidebar__user">
        <span className="admin-sidebar__user-name">
          {adminSession.user?.name || "Admin User"}
        </span>

        <span className="admin-sidebar__user-role">
          {adminSession.user?.role || "No Role"}
        </span>
      </div>

      <nav className="admin-sidebar__nav" aria-label="Admin navigation">
        {visibleNavItems.map((item) => {
          const isActive =
            currentPath === item.href ||
            (item.href !== "/admin/dashboard" && currentPath.startsWith(item.href));

          return (
            <a
              key={item.href}
              href={item.href}
              className={`admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="admin-sidebar__footer">
        <a
          href="/"
          className="admin-sidebar__store-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          View Storefront
        </a>

        <button
          type="button"
          className="admin-sidebar__logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;