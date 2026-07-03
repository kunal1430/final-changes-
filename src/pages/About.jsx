import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";

import teamTomCruiseImage from "../assets/team-tom-cruise.jpg";
import teamEmmaWatsonImage from "../assets/team-emma-watson.jpg";
import teamWillSmithImage from "../assets/team-will-smith.jpg";

import {
  sideImageAboutIcon,
  shopIcon,
  saleIcon,
  shoppingBagIcon,
  moneybagIcon,
  servicesIcon,
  deliveryIcon,
  customerServiceIcon,
  secureIcon,
  twitterIcon,
  instagramIcon,
  linkedinIcon,
} from "../assets/icons";

const stats = [
  {
    id: 1,
    icon: shopIcon,
    value: "10.5k",
    label: "Sellers active our site",
    isActive: false,
    alt: "Shop icon",
  },
  {
    id: 2,
    icon: saleIcon,
    value: "33k",
    label: "Monthly Product Sale",
    isActive: false,
    alt: "Sale icon",
  },
  {
    id: 3,
    icon: shoppingBagIcon,
    value: "45.5k",
    label: "Customer active in our site",
    isActive: false,
    alt: "Shopping bag icon",
  },
  {
    id: 4,
    icon: moneybagIcon,
    value: "25k",
    label: "Annual gross sale in our site",
    isActive: false,
    alt: "Money bag icon",
  },
];

const teamMembers = [
  {
    id: 1,
    name: "Tom Cruise",
    role: "Founder & Chairman",
    image: teamTomCruiseImage,
    alt: "Tom Cruise",
  },
  {
    id: 2,
    name: "Emma Watson",
    role: "Managing Director",
    image: teamEmmaWatsonImage,
    alt: "Emma Watson",
  },
  {
    id: 3,
    name: "Will Smith",
    role: "Product Designer",
    image: teamWillSmithImage,
    alt: "Will Smith",
  },
];

const socialLinks = [
  {
    id: 1,
    label: "Twitter",
    icon: twitterIcon,
    href: "https://twitter.com",
  },
  {
    id: 2,
    label: "Instagram",
    icon: instagramIcon,
    href: "https://instagram.com",
  },
  {
    id: 3,
    label: "LinkedIn",
    icon: linkedinIcon,
    href: "https://linkedin.com",
  },
];

const services = [
  {
    id: 1,
    icon: deliveryIcon,
    title: "FREE AND FAST DELIVERY",
    text: "Free delivery for all orders over $140",
    alt: "Delivery icon",
  },
  {
    id: 2,
    icon: customerServiceIcon,
    title: "24/7 CUSTOMER SERVICE",
    text: "Friendly 24/7 customer support",
    alt: "Customer service icon",
  },
  {
    id: 3,
    icon: secureIcon,
    title: "MONEY BACK GUARANTEE",
    text: "We return money within 30 days",
    alt: "Money back guarantee icon",
  },
];

const About = () => {
  return (
    <main className="about-page">
      <TopHeader />
      <Header activePath="/about" />

      <section className="about-content">
        <div className="about-breadcrumb">
          <a href="/" className="about-breadcrumb__link">
            Home
          </a>
          <span className="about-breadcrumb__separator">/</span>
          <span className="about-breadcrumb__current">About</span>
        </div>

        <section className="about-story">
          <div className="about-story__content">
            <h1 className="about-story__title">Our Story</h1>

            <p className="about-story__text">
              Launched in 2015, Exclusive is South Asia’s premier online shopping
              marketplace with an active presence in Bangladesh. Supported by
              wide range of tailored marketing, data and service solutions,
              Exclusive has 10,500 sellers and 300 brands and serves 3 millions
              customers across the region.
            </p>

            <p className="about-story__text">
              Exclusive has more than 1 Million products to offer, growing at a
              very fast. Exclusive offers a diverse assortment in categories
              ranging from consumer.
            </p>
          </div>

          <div className="about-story__image-wrapper">
            <img
              src={sideImageAboutIcon}
              alt="About Exclusive"
              className="about-story__image"
            />
          </div>
        </section>

        <section className="about-stats" aria-label="About statistics">
          {stats.map((stat) => (
            <article
              key={stat.id}
              className={`about-stat-card ${
                stat.isActive ? "about-stat-card--active" : ""
              }`}
            >
              <div className="about-stat-card__icon-shell">
                <div className="about-stat-card__icon-inner">
                <img
                  src={stat.icon}
                  alt={stat.alt}
                  className="about-stat-card__icon"
                />
              </div>
             </div>
              <h2 className="about-stat-card__value">{stat.value}</h2>
              <p className="about-stat-card__label">{stat.label}</p>
            </article>
          ))}
        </section>

        <section className="about-team" aria-label="Team members">
          {teamMembers.map((member) => (
            <article key={member.id} className="about-team-card">
              <div className="about-team-card__image-box">
                <img
                  src={member.image}
                  alt={member.alt}
                  className="about-team-card__image"
                />
              </div>

              <h3 className="about-team-card__name">{member.name}</h3>
              <p className="about-team-card__role">{member.role}</p>

              <div className="about-team-card__socials">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    className="about-team-card__social-link"
                    aria-label={social.label}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src={social.icon}
                      alt=""
                      className="about-team-card__social-icon"
                    />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </section>

        <div className="about-team-dots" aria-hidden="true">
          <span className="about-team-dots__dot" />
          <span className="about-team-dots__dot" />
          <span className="about-team-dots__dot about-team-dots__dot--active" />
          <span className="about-team-dots__dot" />
          <span className="about-team-dots__dot" />
        </div>

        <section className="about-services" aria-label="Services">
          {services.map((service) => (
            <article key={service.id} className="about-service-card">
              <div className="about-service-card__icon-wrapper">
                <img
                  src={servicesIcon}
                  alt=""
                  className="about-service-card__circle"
                />

                <img
                  src={service.icon}
                  alt={service.alt}
                  className="about-service-card__icon"
                />
              </div>

              <h3 className="about-service-card__title">{service.title}</h3>
              <p className="about-service-card__text">{service.text}</p>
            </article>
          ))}
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default About;