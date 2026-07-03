import { searchIcon } from "../../../assets/icons";

const navLinks = [
  {
    label: "Products",
    href: "/b2b/products",
  },
  {
    label: "Manufacturers",
    href: "/b2b/manufacturers",
  },
  {
    label: "Industries",
    href: "/b2b/industries",
  },
  {
    label: "Solutions",
    href: "/b2b/solutions",
  },
  {
    label: "Resources",
    href: "/b2b/resources",
  },
];

function B2BHeader() {
  return (
    <header className="main-header b2b-header">
      <div className="main-header__inner">
        <a
          href="/b2b"
          className="main-header__logo"
        >
          B2B Portal
        </a>

        <nav className="main-header__nav">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="main-header__nav-link"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="main-header__actions">
          <form className="main-header__search">
            <input
              type="search"
              placeholder="Search Products..."
              className="main-header__search-input"
            />

            <button
              type="submit"
              className="main-header__search-button"
            >
              <img
                src={searchIcon}
                alt=""
                className="main-header__search-icon"
              />
            </button>
          </form>

          <a
            href="/b2b/quick-order"
            className="b2b-header__action-link"
          >
            Quick Order
          </a>

          <a
            href="/b2b/rfq"
            className="b2b-header__action-link"
          >
            RFQ
          </a>

          <a
            href="/b2b/orders"
            className="b2b-header__action-link"
          >
            Orders
          </a>

          <a
            href="/b2b/cart"
            className="b2b-header__action-link"
          >
            Cart
          </a>

          <a
            href="/b2b/account"
            className="b2b-header__action-link"
          >
            Account
          </a>
        </div>
      </div>
    </header>
  );
}

export default B2BHeader;