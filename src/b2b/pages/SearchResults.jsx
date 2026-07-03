import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";
import ProductTable from "../components/catalog/ProductTable";

function SearchResults() {
  const query =
    new URLSearchParams(window.location.search).get("q") ||
    "connector";

  return (
    <B2BLayout>
      <div className="b2b-search-results-page">
        <div className="b2b-breadcrumb">
          Home / Search
        </div>

        <div className="b2b-page-header">
          <h1>Search Results</h1>

          <p>
            Results for "<strong>{query}</strong>"
          </p>
        </div>

        <div className="b2b-search-summary">
          <div className="b2b-summary-card">
            <h3>Products Found</h3>
            <span>2,450</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Manufacturers</h3>
            <span>58</span>
          </div>

          <div className="b2b-summary-card">
            <h3>Categories</h3>
            <span>12</span>
          </div>
        </div>

        <ProductTable />
      </div>
    </B2BLayout>
  );
}

export default SearchResults;