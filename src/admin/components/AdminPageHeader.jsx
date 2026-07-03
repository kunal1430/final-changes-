import AdminBreadcrumb from "./AdminBreadcrumb";

const AdminPageHeader = ({
  title,
  subtitle,
  breadcrumbs = [],
  actionText,
  onAction,
}) => {
  return (
    <section className="admin-page-header">
      <div>
        <AdminBreadcrumb items={breadcrumbs} />

        <h1 className="admin-page-header__title">{title}</h1>

        {subtitle && (
          <p className="admin-page-header__subtitle">{subtitle}</p>
        )}
      </div>

      {actionText && (
        <button
          type="button"
          className="admin-primary-button"
          onClick={onAction}
        >
          {actionText}
        </button>
      )}
    </section>
  );
};

export default AdminPageHeader;