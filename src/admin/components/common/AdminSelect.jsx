const AdminSelect = ({
  label,
  value,
  onChange,
  options = [],
  placeholder,
  required = false,
  className = "",
  disabled = false,
}) => {
  return (
    <label className={`admin-form-field ${className}`.trim()}>
      {label && (
        <span>
          {label}
          {required ? " *" : ""}
        </span>
      )}

      <select
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        {placeholder && <option value="">{placeholder}</option>}

        {options.map((option) => {
          const optionValue =
            typeof option === "string" ? option : option.value;

          const optionLabel =
            typeof option === "string" ? option : option.label;

          return (
            <option key={optionValue} value={optionValue}>
              {optionLabel}
            </option>
          );
        })}
      </select>
    </label>
  );
};

export default AdminSelect;
