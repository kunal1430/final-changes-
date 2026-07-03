const AdminEmptyState = ({
  title = "No data found",
  description = "There are no records to display right now.",
  actionText,
  onAction,
}) => {
  return (
    <div className="admin-empty-state">
      <div className="admin-empty-state__content">
        <h3 className="admin-empty-state__title">{title}</h3>

        <p className="admin-empty-state__description">{description}</p>

        {actionText && (
          <button
            type="button"
            className="admin-primary-button"
            onClick={onAction}
          >
            {actionText}
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminEmptyState;