const RadioButton = ({
  name,
  value,
  checked = false,
  label,
  onChange,
  className = "",
}) => {
  return (
    <label className={`radio-button ${className}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="radio-button__input"
      />

      <span className="radio-button__control" />
      <span className="radio-button__label">{label}</span>
    </label>
  );
};

export default RadioButton;