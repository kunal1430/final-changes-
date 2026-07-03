const Button = ({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  ariaLabel,
  className = "",
  onClick,
}) => {
  const buttonClassName = [
    "common-button",
    `common-button--${variant}`,
    `common-button--${size}`,
    fullWidth ? "common-button--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={buttonClassName}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Button;