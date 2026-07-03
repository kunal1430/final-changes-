import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

function ManufacturerDetails() {
  const slug = window.location.pathname.split("/").pop();

  const manufacturers = {
    molex: {
      name: "Molex",
      description:
        "Global manufacturer of electronic, electrical and fiber optic connectivity systems.",
      products: "4,250",
      categories: "42",
      datasheets: "3,850",
    },

    amphenol: {
      name: "Amphenol",
      description:
        "Electronic and fiber optic interconnect solutions for industrial applications.",
      products: "3,120",
      categories: "31",
      datasheets: "2,750",
    },

    "te-connectivity": {
      name: "TE Connectivity",
      description:
        "Industrial connectivity, sensor and networking solutions.",
      products: "5,430",
      categories: "55",
      datasheets: "4,900",
    },

    "phoenix-contact": {
      name: "Phoenix Contact",
      description:
        "Industrial automation and connectivity technologies.",
      products: "2,850",
      categories: "24",
      datasheets: "2,400",
    },

    abb: {
      name: "ABB",
      description:
        "Electrification and industrial automation solutions.",
      products: "1,950",
      categories: "18",
      datasheets: "1,650",
    },

    siemens: {
      name: "Siemens",
      description:
        "Industrial control systems and automation technologies.",
      products: "3,400",
      categories: "37",
      datasheets: "3,050",
    },
  };

  const manufacturer =
    manufacturers[slug] || manufacturers.molex;

  return (
    <B2BLayout>
      <div className="b2b-manufacturer-details-page">
        <div className="b2b-breadcrumb">
          Home / Manufacturers / {manufacturer.name}
        </div>

        <div className="b2b-page-header">
          <h1>{manufacturer.name}</h1>

          <p>{manufacturer.description}</p>
        </div>

        <div className="b2b-manufacturer-stats">
          <div className="b2b-summary-card">
            <h3>Products</h3>
            <span>{manufacturer.products}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Categories</h3>
            <span>{manufacturer.categories}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Datasheets</h3>
            <span>{manufacturer.datasheets}</span>
          </div>
        </div>

        <div className="b2b-orders-card">
          <h2>Popular Product Categories</h2>

          <div className="b2b-manufacturer-category-grid">
            <div className="b2b-manufacturer-category-card">
              Connectors
            </div>

            <div className="b2b-manufacturer-category-card">
              Cable Assemblies
            </div>

            <div className="b2b-manufacturer-category-card">
              Antennas
            </div>

            <div className="b2b-manufacturer-category-card">
              Fiber Optics
            </div>
          </div>
        </div>
      </div>
    </B2BLayout>
  );
}

export default ManufacturerDetails;