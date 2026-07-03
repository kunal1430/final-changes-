const industries = [
  "Automotive",
  "Industrial Automation",
  "Energy",
  "Medical",
  "Telecommunications",
  "Consumer Electronics",
];

function B2BIndustryGrid() {
  return (
    <section className="b2b-home-section">
      <div className="b2b-section-heading">
        <span className="b2b-section-marker" />
        Industries
      </div>

      <h2 className="b2b-section-title">
        Solutions By Industry
      </h2>

      <div className="b2b-industry-grid">
        {industries.map((industry) => (
          <a
            key={industry}
            href="/b2b/industries"
            className="b2b-industry-card"
          >
            <h3>{industry}</h3>

            <span className="b2b-industry-link">
              Explore →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default B2BIndustryGrid;