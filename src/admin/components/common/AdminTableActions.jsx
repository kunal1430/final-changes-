const AdminTableActions = ({ actions = [] }) => {
  return (
    <div className="admin-table-actions">
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={action.onClick}
          disabled={action.disabled}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
};

export default AdminTableActions;