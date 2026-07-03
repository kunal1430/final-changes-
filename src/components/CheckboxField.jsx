const CheckboxField = ({
  checked = false,
  label,
  onChange,
  className = "",
}) => {
  return (
    <label className={`checkbox-field ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="checkbox-field__input"
      />

      <span className="checkbox-field__control" />
      <span className="checkbox-field__label">{label}</span>
    </label>
  );
};

export default CheckboxField;