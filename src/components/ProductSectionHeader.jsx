import Button from "./Button";

const ProductSectionHeader = ({
  title,
  count,
  marker = false,
  actionText,
  onAction,
  className = "",
}) => {
  return (
    <div className={`product-section-header ${className}`}>
      <div className="product-section-header__left">
        {marker && <span className="product-section-header__marker" />}

        <h2 className="product-section-header__title">
          {title}
          {count !== undefined ? ` (${count})` : ""}
        </h2>
      </div>

      {actionText && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="product-section-header__button"
          onClick={onAction}
        >
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default ProductSectionHeader;