import Button from "./Button";

const CartTotal = ({
  subtotal = 0,
  shipping = "Free",
  total = 0,
  buttonText = "Proceed to checkout",
  onCheckoutClick,
  className = "",
}) => {
  return (
    <section className={`cart-total ${className}`}>
      <h2 className="cart-total__title">Cart Total</h2>

      <div className="cart-total__content">
        <div className="cart-total__row">
          <span>Subtotal:</span>
          <span>${subtotal}</span>
        </div>

        <div className="cart-total__divider" />

        <div className="cart-total__row">
          <span>Shipping:</span>
          <span>{shipping}</span>
        </div>

        <div className="cart-total__divider" />

        <div className="cart-total__row">
          <span>Total:</span>
          <span>${total}</span>
        </div>
      </div>

      <Button
        type="button"
        variant="primary"
        size="md"
        className="cart-total__button"
        onClick={onCheckoutClick}
      >
        {buttonText}
      </Button>
    </section>
  );
};

export default CartTotal;