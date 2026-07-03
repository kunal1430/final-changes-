const AdminFormField = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
  required = false,
  helperText = "",
  error = "",
  rows = 4,
  className = "",
  disabled = false,
  maxLength,
  min,
  max,
  step,
}) => {
  const fieldId = label
    ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    : undefined;

  return (
    <label className={`admin-form-field ${className}`.trim()} htmlFor={fieldId}>
      {label && (
        <span>
          {label}
          {required ? " *" : ""}
        </span>
      )}

      {type === "textarea" ? (
        <textarea
          id={fieldId}
          value={value ?? ""}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          maxLength={maxLength}
        />
      ) : (
        <input
          id={fieldId}
          type={type}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          maxLength={maxLength}
          min={min}
          max={max}
          step={step}
        />
      )}

      {helperText && <small>{helperText}</small>}
      {error && <small className="admin-field-error">{error}</small>}
    </label>
  );
};

export default AdminFormField;