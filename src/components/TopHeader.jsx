import { useEffect, useRef, useState } from "react";
import { dropDownSmallIcon } from "../assets/icons";

const languageOptions = ["English", "Hindi"];

const TopHeader = ({
  message = "Summer Sale For All Swim Suits And Free Express Delivery - OFF 50%!",
  linkText = "ShopNow",
  defaultLanguage = "English",
  onShopNowClick,
  onLanguageChange,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState(defaultLanguage);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLanguageSelect = (language) => {
    setSelectedLanguage(language);
    setIsOpen(false);
    onLanguageChange?.(language);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="top-header">
      <div className="top-header__inner">
        <div className="top-header__content">
          <p className="top-header__message">{message}</p>

          <button
            type="button"
            className="top-header__link"
            onClick={onShopNowClick}
          >
            {linkText}
          </button>
        </div>

        <div className="top-header__language-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="top-header__language-button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span>{selectedLanguage}</span>

            <img
              src={dropDownSmallIcon}
              alt=""
              aria-hidden="true"
              className={`top-header__dropdown-icon ${
                isOpen ? "top-header__dropdown-icon--open" : ""
              }`}
            />
          </button>

          {isOpen && (
            <ul className="top-header__dropdown" role="listbox">
              {languageOptions.map((language) => (
                <li key={language}>
                  <button
                    type="button"
                    className={`top-header__dropdown-option ${
                      selectedLanguage === language
                        ? "top-header__dropdown-option--active"
                        : ""
                    }`}
                    onClick={() => handleLanguageSelect(language)}
                    role="option"
                    aria-selected={selectedLanguage === language}
                  >
                    {language}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;