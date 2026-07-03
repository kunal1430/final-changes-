import Button from "./Button";

import {
  cartCancelIcon,
  monitorCartSmallIcon,
  quantityIcon,
} from "../assets/icons";

const CartSection = ({
  id,
  productName = "LCD Monitor",
  productImage = monitorCartSmallIcon,
  price = 650,
  quantity = 1,
  onIncrease,
  onDecrease,
  onRemove,
  className = "",
}) => {
  const subtotal = price * quantity;
  const formattedQuantity = String(quantity).padStart(2, "0");

  const openProductDetails = () => {
    window.location.href = `/product-details?id=${id}`;
  };

  return (
    <article className={`cart-section ${className}`}>
      <div className="cart-section__product">
        <div className="cart-section__image-wrapper">
          <Button
            type="button"
            variant="icon"
            className="cart-section__remove-button"
            ariaLabel={`Remove ${productName}`}
            onClick={() => onRemove?.(id)}
          >
            <img
              src={cartCancelIcon}
              alt=""
              className="cart-section__remove-icon"
            />
          </Button>

          <button
            type="button"
            className="cart-section__image-button"
            onClick={openProductDetails}
            aria-label={`Open ${productName}`}
          >
            <img
              src={productImage}
              alt={productName}
              className="cart-section__product-image"
            />
          </button>
        </div>

        <button
          type="button"
          className="cart-section__product-name-button"
          onClick={openProductDetails}
        >
          {productName}
        </button>
      </div>

      <div className="cart-section__price">${price}</div>

      <div className="cart-section__quantity">
        <img
          src={quantityIcon}
          alt=""
          className="cart-section__quantity-bg"
        />

        <span className="cart-section__quantity-value">
          {formattedQuantity}
        </span>

        <button
          type="button"
          className="cart-section__quantity-click cart-section__quantity-click--up"
          aria-label="Increase quantity"
          onClick={() => onIncrease?.(id)}
        />

        <button
          type="button"
          className="cart-section__quantity-click cart-section__quantity-click--down"
          aria-label="Decrease quantity"
          onClick={() => onDecrease?.(id)}
        />
      </div>

      <div className="cart-section__subtotal">${subtotal}</div>
    </article>
  );
};

export default CartSection;