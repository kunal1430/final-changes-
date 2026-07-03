const manufacturers = [
  {
    name: "Molex",
    slug: "molex",
    products: "4,250 Products",
  },
  {
    name: "TE Connectivity",
    slug: "te-connectivity",
    products: "5,430 Products",
  },
  {
    name: "Amphenol",
    slug: "amphenol",
    products: "3,120 Products",
  },
  {
    name: "Phoenix Contact",
    slug: "phoenix-contact",
    products: "2,850 Products",
  },
  {
    name: "ABB",
    slug: "abb",
    products: "1,950 Products",
  },
  {
    name: "Siemens",
    slug: "siemens",
    products: "3,400 Products",
  },
];

function B2BManufacturerGrid() {
  return (
    <section className="b2b-manufacturer-section">
      <div className="b2b-section-header">
        <div className="b2b-section-header__marker" />
        <span>Manufacturers</span>
      </div>

      <h2 className="b2b-section-title">
        Featured Manufacturers
      </h2>

      <div className="b2b-manufacturer-grid">
        {manufacturers.map((manufacturer) => (
          <a
            key={manufacturer.slug}
            href={`/b2b/manufacturer/${manufacturer.slug}`}
            className="b2b-manufacturer-card"
          >
            <h3>{manufacturer.name}</h3>

            <p>{manufacturer.products}</p>

            <span className="b2b-manufacturer-link">
              View Products →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default B2BManufacturerGrid;