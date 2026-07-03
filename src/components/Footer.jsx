import {
  sendIcon,
  googlePlayIcon,
  appleStoreIcon,
  qrCodeIcon,
  copyrightIcon,
  facebookIcon,
  instagramIcon,
  linkedinIcon,
  twitterIcon,
} from "../assets/icons";

const accountLinks = [
  { label: "My Account", href: "/account" },
  { label: "Login / Register", href: "/login" },
  { label: "Cart", href: "/cart" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Shop", href: "/shop" },
];

const quickLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms Of Use", href: "/terms-of-use" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com",
    icon: facebookIcon,
  },
  {
    label: "Twitter",
    href: "https://www.twitter.com",
    icon: twitterIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: instagramIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: linkedinIcon,
  },
];

const Footer = ({ onSubscribe, className = "" }) => {
  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");

    onSubscribe?.(email);
    event.currentTarget.reset();
  };

  return (
    <footer className={`footer ${className}`}>
      <div className="footer__main">
        <div className="footer__column footer__column--exclusive">
          <a href="/" className="footer__brand">
            Exclusive
          </a>

          <h3 className="footer__subtitle">Subscribe</h3>

          <p className="footer__text">Get 10% off your first order</p>

          <form className="footer__subscribe-form" onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              className="footer__email-input"
              placeholder="Enter your email"
              aria-label="Enter your email"
              required
            />

            <button
              type="submit"
              className="footer__send-button"
              aria-label="Subscribe"
            >
              <img
                src={sendIcon}
                alt=""
                className="footer__send-icon"
                aria-hidden="true"
              />
            </button>
          </form>
        </div>

        <div className="footer__column footer__column--support">
          <h3 className="footer__heading">Support</h3>

          <address className="footer__address">
            <a href="/" className="footer__link footer__address-link">
              Unidel&nbsp;Innovation&nbsp;Centre, 
              <br />
              Pune, Maharashtra-India.
            </a>

            <a href="mailto:exclusive@gmail.com" className="footer__link">
              exclusive@gmail.com
            </a>

            <a href="tel:+8801588889999" className="footer__link">
              +88015-88888-9999
            </a>
          </address>
        </div>

        <div className="footer__column footer__column--account">
          <h3 className="footer__heading">Account</h3>

          <nav className="footer__nav" aria-label="Account links">
            {accountLinks.map((link) => (
              <a key={link.label} href={link.href} className="footer__link">
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer__column footer__column--quick-link">
          <h3 className="footer__heading">Quick Link</h3>

          <nav className="footer__nav" aria-label="Quick links">
            {quickLinks.map((link) => (
              <a key={link.label} href={link.href} className="footer__link">
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer__column footer__column--download">
          <h3 className="footer__heading">Download App</h3>

          <p className="footer__app-note">Save $3 with App New User Only</p>

          <div className="footer__app-content">
            <a href="/" className="footer__qr-link" aria-label="QR code">
              <img src={qrCodeIcon} alt="" className="footer__qr" />
            </a>

            <div className="footer__store-links">
              <a
                href="/"
                className="footer__store-link"
                aria-label="Get it on Google Play"
              >
                <img
                  src={googlePlayIcon}
                  alt=""
                  className="footer__store-badge"
                />
              </a>

              <a
                href="/"
                className="footer__store-link"
                aria-label="Download on the App Store"
              >
                <img
                  src={appleStoreIcon}
                  alt=""
                  className="footer__store-badge"
                />
              </a>
            </div>
          </div>

          <nav className="footer__socials" aria-label="Social media links">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="footer__social-link"
                target="_blank"
                rel="noreferrer"
                aria-label={link.label}
              >
                <img src={link.icon} alt="" className="footer__social-icon" />
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="footer__bottom">
        <p className="footer__copyright">
          <img
            src={copyrightIcon}
            alt=""
            className="footer__copyright-icon"
            aria-hidden="true"
          />
          <span>Copyright Rimel 2022. All right reserved</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;