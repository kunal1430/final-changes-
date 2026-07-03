import { useEffect, useRef, useState } from "react";

import AccountDropdown from "./AccountDropdown";
import ThemeToggle from "./ThemeToggle";

import {
  searchIcon,
  heartSmallIcon,
  cartIcon,
  userIcon,
} from "../assets/icons";

import { getCurrentUserFromStorage } from "../utils/authStorage";

const getNavLinks = () => {
  const currentUser = getCurrentUserFromStorage();

  const firstName = String(currentUser?.name || "")
    .trim()
    .split(" ")[0];

  return [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Contact",
      href: "/contact",
    },
    {
      label: "About",
      href: "/about",
    },
    currentUser
      ? {
          label: `Hi ${firstName || "User"} !`,
          href: "/account",
        }
      : {
          label: "Sign Up",
          href: "/signup",
        },
  ];
};

const Header = ({
  activePath = "",
  cartCount = 0,
  wishlistCount = 0,
  onSearch,
  className = "",
}) => {
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const accountWrapperRef = useRef(null);

  const navLinks = getNavLinks();

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const searchValue = String(formData.get("search") || "").trim();

    if (!searchValue) {
      return;
    }

    onSearch?.(searchValue);

    window.location.href = `/search?q=${encodeURIComponent(searchValue)}`;
  };

  const toggleAccountDropdown = () => {
    setIsAccountDropdownOpen((currentValue) => !currentValue);
  };

  const closeAccountDropdown = () => {
    setIsAccountDropdownOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accountWrapperRef.current &&
        !accountWrapperRef.current.contains(event.target)
      ) {
        closeAccountDropdown();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <header className={`site-header ${className}`}>
      <div className="site-header__inner">
        <a href="/" className="site-header__logo">
          Exclusive
        </a>

        <nav className="site-header__nav">
          {navLinks.map((link) => {
            const isActive = activePath === link.href;

            return (
              <a
                key={link.href}
                href={link.href}
                className={`site-header__nav-link ${
                  isActive ? "site-header__nav-link--active" : ""
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="site-header__actions">
          <form className="site-header__search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              name="search"
              placeholder="What are you looking for?"
              className="site-header__search-input"
            />

            <button
              type="submit"
              className="site-header__search-button"
              aria-label="Search"
            >
              <img
                src={searchIcon}
                alt=""
                className="site-header__action-icon"
              />
            </button>
          </form>

          <ThemeToggle />

          <a
            href="/wishlist"
            className="site-header__icon-link"
            aria-label="Wishlist"
          >
            <img
              src={heartSmallIcon}
              alt=""
              className="site-header__action-icon"
            />

            {wishlistCount > 0 && (
              <span className="site-header__badge">{wishlistCount}</span>
            )}
          </a>

          <a href="/cart" className="site-header__icon-link" aria-label="Cart">
            <img src={cartIcon} alt="" className="site-header__action-icon" />

            {cartCount > 0 && (
              <span className="site-header__badge">{cartCount}</span>
            )}
          </a>

          <div className="site-header__account" ref={accountWrapperRef}>
            <button
              type="button"
              className="site-header__account-button"
              onClick={toggleAccountDropdown}
              aria-label="Open account menu"
            >
              <img src={userIcon} alt="" className="site-header__action-icon" />
            </button>

            {isAccountDropdownOpen && (
              <AccountDropdown
                className="site-header__account-dropdown"
                onClose={closeAccountDropdown}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;