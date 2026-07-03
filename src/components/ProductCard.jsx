import { useState } from "react";

import Button from "./Button";

import {
  quickViewIcon,
  heartSmallIcon,
  fiveStarIcon,
} from "../assets/icons";
import { speakersImage } from "../assets/homeImages";
import { getProductPrice } from "../data/productCatalog";

const stockStatusLabelMap = {
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
  limited_stock: "Limited Stock",
  made_to_order: "Made To Order",
  contact_for_availability: "Contact for Availability",
};

const ProductCard = ({
  id,
  name,
  image,
  originalPrice = 0,
  discountPercent,
  badgeType,
  ratingIcon,
  reviewCount,
  sku,
  brand,
  category,
  stockStatus,
  shortDescription,
  isWishlisted = false,
  onAddToCart,
  onWishlistToggle,
  className = "",
}) => {
  const [hasImageError, setHasImageError] = useState(false);

  const hasDiscount = Boolean(discountPercent);

  const finalPrice = getProductPrice({
    originalPrice,
    discountPercent,
  });

  const displayImage =
    !image || hasImageError || String(image).includes("via.placeholder.com")
      ? speakersImage
      : image;

  const displayRatingIcon = ratingIcon || fiveStarIcon;

  const productData = {
    id,
    name,
    image: displayImage,
    originalPrice,
    discountPercent,
    price: finalPrice,
    badgeType,
    ratingIcon: displayRatingIcon,
    reviewCount,
    sku,
    brand,
    category,
    stockStatus,
    shortDescription,
    quantity: 1,
  };

  const openProductDetails = () => {
    window.location.href = `/product-details?id=${id}`;
  };

  const handleWishlistClick = (event) => {
    event.stopPropagation();
    onWishlistToggle?.(productData);
  };

  const handleQuickViewClick = (event) => {
    event.stopPropagation();
    openProductDetails();
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();
    onAddToCart?.(productData);
  };

  const handleImageKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProductDetails();
    }
  };

  return (
    <article className={`product-card ${className}`.trim()}>
      <div
        className="product-card__image-box"
        role="button"
        tabIndex={0}
        onClick={openProductDetails}
        onKeyDown={handleImageKeyDown}
      >
        {hasDiscount && (
          <span className="product-card__discount">
            -{discountPercent}%
          </span>
        )}

        {badgeType === "new" && (
          <span className="product-card__new">New</span>
        )}

        <div className="product-card__actions">
          <Button
            type="button"
            variant="icon"
            size="sm"
            className={`product-card__action-button ${
              isWishlisted ? "product-card__action-button--active" : ""
            }`}
            onClick={handleWishlistClick}
            ariaLabel="Toggle wishlist"
          >
            <img
              src={heartSmallIcon}
              alt=""
              className="product-card__action-icon"
            />
          </Button>

          <Button
            type="button"
            variant="icon"
            size="sm"
            className="product-card__action-button"
            onClick={handleQuickViewClick}
            ariaLabel="Quick view"
          >
            <img
              src={quickViewIcon}
              alt=""
              className="product-card__action-icon"
            />
          </Button>
        </div>

        <img
          src={displayImage}
          alt={name}
          className="product-card__image"
          onError={() => setHasImageError(true)}
        />
      </div>

      <h3 className="product-card__title">{name}</h3>

      <div className="product-card__price-row">
        <span className="product-card__price">
          ${Number(finalPrice).toFixed(2)}
        </span>

        {hasDiscount && (
          <span className="product-card__old-price">
            ${Number(originalPrice).toFixed(2)}
          </span>
        )}
      </div>

      <div className="product-card__rating-row">
        <img src={displayRatingIcon} alt="Rating" className="product-card__rating-icon" />
        {reviewCount !== undefined && (
          <span className="product-card__reviews">
            ({reviewCount})
          </span>
        )}
      </div>

      {(brand || category || sku || stockStatus || shortDescription) && (
        <div className="product-card__meta">
          {brand && <span>Brand: {brand}</span>}
          {category && <span>Category: {category}</span>}
          {sku && <span>SKU: {sku}</span>}

          {stockStatus && (
            <span>
              Stock:{" "}
              {stockStatusLabelMap[stockStatus] || stockStatus}
            </span>
          )}

          {shortDescription && (
            <p className="product-card__short-description">
              {shortDescription}
            </p>
          )}
        </div>
      )}

      {onAddToCart && (
        <Button
          type="button"
          className="product-card__cart-button"
          onClick={handleAddToCart}
        >
          Add to Cart
        </Button>
      )}
    </article>
  );
};

export default ProductCard;