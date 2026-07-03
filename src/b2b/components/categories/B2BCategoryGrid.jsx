function B2BCategoryGrid() {
  const categories = [
  {
    name: "Connectors",
    products: "12,450 Products",
    slug: "connectors",
  },
  {
    name: "Sensors",
    products: "8,320 Products",
    slug: "sensors",
  },
  {
    name: "Industrial Automation",
    products: "5,840 Products",
    slug: "industrial-automation",
  },
  {
    name: "Power Supplies",
    products: "4,210 Products",
    slug: "power-supplies",
  },
  {
    name: "Relays",
    products: "2,890 Products",
    slug: "relays",
  },
  {
    name: "Fiber Optics",
    products: "1,650 Products",
    slug: "fiber-optics",
  },
];

  return (
    <section className="b2b-home-section">
      <div className="b2b-section-header">
        <h2>Browse Categories</h2>
      </div>

      <div className="b2b-category-grid">
        {categories.map((category) => (
          <a
            key={category.name}
            href={`/b2b/category/${category.slug}`}
            className="b2b-category-card"
          >
            <h3>{category.name}</h3>

            <p>{category.products}</p>

            <span className="b2b-category-link">
              Browse Products →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default B2BCategoryGrid;