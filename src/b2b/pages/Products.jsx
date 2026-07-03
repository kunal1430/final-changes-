import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";
import TechnicalFilters from "../components/catalog/TechnicalFilters";
import ProductTable from "../components/catalog/ProductTable";

function Products() {
  return (
    <B2BLayout>
      <div className="b2b-catalog-page">
        <div className="b2b-breadcrumb">
          Home / Products
        </div>

        <div className="b2b-catalog-header">
          <div>
            <h1>Products</h1>

            <p>
              Browse industrial and technical components.
            </p>
          </div>

          <div className="b2b-catalog-toolbar">
            <input
              type="text"
              placeholder="Search within results..."
              className="b2b-catalog-search"
            />

            <select className="b2b-catalog-sort">
              <option>Sort By</option>
              <option>Part Number</option>
              <option>Manufacturer</option>
              <option>Availability</option>
            </select>
          </div>
        </div>

        <div className="b2b-catalog-results">
          Showing 1-25 of 2,450 products
        </div>

        <div className="b2b-catalog-layout">
          <TechnicalFilters />
          <ProductTable />
        </div>
      </div>
    </B2BLayout>
  );
}

export default Products;