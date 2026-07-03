import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";
import ProductTable from "../components/catalog/ProductTable";

function CategoryDetails() {
  return (
    <B2BLayout>
      <div className="b2b-category-details-page">

        <div className="b2b-breadcrumb">
          Home / Categories / Connectors
        </div>

        <div className="b2b-page-header">
          <h1>Connectors</h1>

          <p>
            Industrial and electronic connectors
            for automation and control systems.
          </p>
        </div>

        <div className="b2b-category-stats">
          <div className="b2b-summary-card">
            <h3>Products</h3>
            <span>12,450</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Manufacturers</h3>
            <span>58</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Datasheets</h3>
            <span>11,820</span>
          </div>
        </div>

        <ProductTable />

      </div>
    </B2BLayout>
  );
}

export default CategoryDetails;