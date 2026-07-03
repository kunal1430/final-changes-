import { clearAuthSession } from "../utils/authStorage";

import {
  userIcon,
  mallbagIcon,
  cancelIcon,
  starIcon,
  logoutIcon,
} from "../assets/icons";

const AccountDropdown = ({ onClose, className = "" }) => {
  const handleNavigate = (path) => {
    onClose?.();
    window.location.href = path;
  };

  const handleLogout = () => {
    onClose?.();
    clearAuthSession();
    window.location.href = "/login";
  };

  return (
    <div className={`account-dropdown ${className}`}>
      <button
        type="button"
        className="account-dropdown__item"
        onClick={() => handleNavigate("/account")}
      >
        <img src={userIcon} alt="" className="account-dropdown__icon" />
        <span>Manage My Account</span>
      </button>

      <button
        type="button"
        className="account-dropdown__item"
        onClick={() => handleNavigate("/my-orders")}
      >
        <img src={mallbagIcon} alt="" className="account-dropdown__icon" />
        <span>My Order</span>
      </button>

      <button
        type="button"
        className="account-dropdown__item"
        onClick={() => handleNavigate("/my-cancellations")}
      >
        <img src={cancelIcon} alt="" className="account-dropdown__icon" />
        <span>My Cancellations</span>
      </button>

      <button
        type="button"
        className="account-dropdown__item"
        onClick={() => handleNavigate("/my-reviews")}
      >
        <img src={starIcon} alt="" className="account-dropdown__icon" />
        <span>My Reviews</span>
      </button>

      <button
        type="button"
        className="account-dropdown__item"
        onClick={handleLogout}
      >
        <img src={logoutIcon} alt="" className="account-dropdown__icon" />
        <span>Logout</span>
      </button>
    </div>
  );
};

export default AccountDropdown;
