const AdminBreadcrumb = ({ items = [] }) => {
  return (
    <nav className="admin-breadcrumb" aria-label="Admin breadcrumb">
      <a href="/admin/dashboard" className="admin-breadcrumb__link">
        Admin
      </a>

      {items.map((item) => (
        <span key={item.label} className="admin-breadcrumb__item">
          <span className="admin-breadcrumb__separator">/</span>

          {item.href ? (
            <a href={item.href} className="admin-breadcrumb__link">
              {item.label}
            </a>
          ) : (
            <span className="admin-breadcrumb__current">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
};

export default AdminBreadcrumb;