import { cartIcon } from "../assets/icons";

const AddToCart = ({ label = "Add To Cart", onClick, className = "" }) => {
  return (
    <button
      type="button"
      className={`add-to-cart ${className}`.trim()}
      onClick={onClick}
    >
      {cartIcon}
      <span>{label}</span>
    </button>
  );
};

export default AddToCart;