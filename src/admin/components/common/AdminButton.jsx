const AdminButton = ({
  type = "button",
  variant = "primary",
  size = "md",
  children,
  onClick,
  disabled = false,
  className = "",
  ...restProps
}) => {
  return (
    <button
      type={type}
      className={`admin-btn admin-btn--${variant} admin-btn--${size} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
      {...restProps}
    >
      {children}
    </button>
  );
};

export default AdminButton;