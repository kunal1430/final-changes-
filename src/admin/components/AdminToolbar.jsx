const AdminToolbar = ({
  searchValue = "",
  searchPlaceholder = "Search...",
  onSearchChange,
  children,
}) => {
  return (
    <div className="admin-toolbar">
      <input
        type="search"
        className="admin-search-input"
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={(event) => onSearchChange?.(event.target.value)}
      />

      {children}
    </div>
  );
};

export default AdminToolbar;