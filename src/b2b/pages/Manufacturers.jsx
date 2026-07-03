import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const manufacturers = [
  {
    name: "Molex",
    slug: "molex",
    products: "4,250 Products",
  },
  {
    name: "Amphenol",
    slug: "amphenol",
    products: "3,120 Products",
  },
  {
    name: "TE Connectivity",
    slug: "te-connectivity",
    products: "5,430 Products",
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

function Manufacturers() {
  return (
    <B2BLayout>
      <div className="b2b-manufacturers-page">
        <div className="b2b-page-header">
          <h1>Manufacturers</h1>

          <p>
            Browse products by manufacturer.
          </p>
        </div>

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
      </div>
    </B2BLayout>
  );
}

export default Manufacturers;