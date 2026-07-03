import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const industries = [
  {
    name: "Automotive",
    slug: "automotive",
    projects: "1,850 Projects",
  },
  {
    name: "Industrial Automation",
    slug: "industrial-automation",
    projects: "3,200 Projects",
  },
  {
    name: "Energy",
    slug: "energy",
    projects: "980 Projects",
  },
  {
    name: "Medical",
    slug: "medical",
    projects: "720 Projects",
  },
  {
    name: "Telecommunications",
    slug: "telecommunications",
    projects: "1,140 Projects",
  },
  {
    name: "Consumer Electronics",
    slug: "consumer-electronics",
    projects: "2,100 Projects",
  },
];

function Industries() {
  return (
    <B2BLayout>
      <div className="b2b-industries-page">
        <div className="b2b-page-header">
          <h1>Industries</h1>

          <p>
            Explore products and solutions by industry.
          </p>
        </div>

        <div className="b2b-industry-grid">
          {industries.map((industry) => (
            <a
              key={industry.slug}
              href={`/b2b/industry/${industry.slug}`}
              className="b2b-industry-card"
            >
              <h3>{industry.name}</h3>

              <p>{industry.projects}</p>

              <span className="b2b-industry-link">
                View Solutions →
              </span>
            </a>
          ))}
        </div>
      </div>
    </B2BLayout>
  );
}

export default Industries;