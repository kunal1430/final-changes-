import { useState } from "react";
import Button from "./Button";

const CouponCode = ({ onApply, className = "" }) => {
  const [couponCode, setCouponCode] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onApply?.(couponCode.trim());
  };

  return (
    <form className={`coupon-code ${className}`} onSubmit={handleSubmit}>
      <input
        type="text"
        value={couponCode}
        onChange={(event) => setCouponCode(event.target.value)}
        className="coupon-code__input"
        placeholder="Coupon Code"
      />

      <Button
        type="submit"
        variant="primary"
        size="md"
        className="coupon-code__button"
      >
        Apply Coupon
      </Button>
    </form>
  );
};

export default CouponCode;