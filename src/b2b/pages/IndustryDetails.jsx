import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";
import ProductTable from "../components/catalog/ProductTable";

function IndustryDetails() {
  const slug = window.location.pathname.split("/").pop();

  const industries = {
    automotive: {
      name: "Automotive",
      description:
        "Components and connectivity solutions for automotive applications.",
      products: "8,250",
      manufacturers: "42",
      projects: "1,850",
    },

    "industrial-automation": {
      name: "Industrial Automation",
      description:
        "Automation and control solutions for industrial environments.",
      products: "12,450",
      manufacturers: "58",
      projects: "3,200",
    },

    energy: {
      name: "Energy",
      description:
        "Power generation and energy infrastructure products.",
      products: "4,650",
      manufacturers: "25",
      projects: "980",
    },

    medical: {
      name: "Medical",
      description:
        "Medical electronics and connectivity solutions.",
      products: "3,250",
      manufacturers: "19",
      projects: "720",
    },

    telecommunications: {
      name: "Telecommunications",
      description:
        "Networking and communications infrastructure products.",
      products: "5,100",
      manufacturers: "28",
      projects: "1,140",
    },

    "consumer-electronics": {
      name: "Consumer Electronics",
      description:
        "Electronic components for consumer devices.",
      products: "7,800",
      manufacturers: "36",
      projects: "2,100",
    },
  };

  const industry =
    industries[slug] || industries.automotive;

  return (
    <B2BLayout>
      <div className="b2b-category-page">
        <div className="b2b-breadcrumb">
          Home / Industries / {industry.name}
        </div>

        <div className="b2b-page-header">
          <h1>{industry.name}</h1>

          <p>{industry.description}</p>
        </div>

        <div className="b2b-category-summary">
          <div className="b2b-summary-card">
            <h3>Products</h3>
            <span>{industry.products}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Manufacturers</h3>
            <span>{industry.manufacturers}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Projects</h3>
            <span>{industry.projects}</span>
          </div>
        </div>

        <ProductTable />
      </div>
    </B2BLayout>
  );
}

export default IndustryDetails;