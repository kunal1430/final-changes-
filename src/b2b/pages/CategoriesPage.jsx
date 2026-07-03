import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";
import ProductTable from "../components/catalog/ProductTable";

function CategoryPage() {
  const slug = window.location.pathname.split("/").pop();

  const categoryData = {
    connectors: {
      title: "Connectors",
      description:
        "Industrial and electronic connector solutions.",
      products: "12,450",
      manufacturers: "58",
      stock: "9,200",
    },

    sensors: {
      title: "Sensors",
      description:
        "Industrial sensors and monitoring devices.",
      products: "8,320",
      manufacturers: "41",
      stock: "6,500",
    },

    "industrial-automation": {
      title: "Industrial Automation",
      description:
        "Automation and control products for manufacturing.",
      products: "5,840",
      manufacturers: "29",
      stock: "4,200",
    },

    "power-supplies": {
      title: "Power Supplies",
      description:
        "Industrial power supply systems and accessories.",
      products: "4,210",
      manufacturers: "33",
      stock: "3,800",
    },

    relays: {
      title: "Relays",
      description:
        "Industrial relay and switching solutions.",
      products: "2,890",
      manufacturers: "18",
      stock: "2,100",
    },

    "fiber-optics": {
      title: "Fiber Optics",
      description:
        "Fiber optic connectivity and communication products.",
      products: "1,650",
      manufacturers: "12",
      stock: "1,300",
    },
  };

  const category =
    categoryData[slug] || categoryData.connectors;

  return (
    <B2BLayout>
      <div className="b2b-category-page">
        <div className="b2b-breadcrumb">
          Home / Categories / {category.title}
        </div>

        <div className="b2b-page-header">
          <h1>{category.title}</h1>

          <p>{category.description}</p>
        </div>

        <div className="b2b-category-summary">
          <div className="b2b-summary-card">
            <h3>Products</h3>
            <span>{category.products}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Manufacturers</h3>
            <span>{category.manufacturers}</span>
          </div>

          <div className="b2b-summary-card">
            <h3>In Stock</h3>
            <span>{category.stock}</span>
          </div>
        </div>

        <ProductTable />
      </div>
    </B2BLayout>
  );
}

export default CategoryPage;