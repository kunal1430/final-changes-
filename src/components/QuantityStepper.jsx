const QuantityStepper = ({
  value = 1,
  min = 1,
  max = 99,
  onIncrease,
  onDecrease,
  className = "",
}) => {
  return (
    <div className={`quantity-stepper ${className}`}>
      <button
        type="button"
        className="quantity-stepper__button quantity-stepper__button--minus"
        onClick={onDecrease}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        -
      </button>

      <span className="quantity-stepper__value">{value}</span>

      <button
        type="button"
        className="quantity-stepper__button quantity-stepper__button--plus"
        onClick={onIncrease}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
};

export default QuantityStepper;