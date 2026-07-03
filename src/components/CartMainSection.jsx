const CartMainSection = ({ className = "" }) => {
  return (
    <section className={`cart-main-section ${className}`}>
      <span>Product</span>
      <span>Price</span>
      <span>Quantity</span>
      <span>Subtotal</span>
    </section>
  );
};

export default CartMainSection;