import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";

import B2BSpecificationTable from "../components/product/B2BSpecificationTable";
import B2BDocumentsSection from "../components/product/B2BDocumentsSection";
import B2BRelatedProducts from "../components/product/B2BRelatedProducts";

function ProductDetails() {
  return (
    <B2BLayout>
      <div className="b2b-product-details">
        <div className="b2b-breadcrumb">
          Home / Products / MX-43025
        </div>

        <div className="b2b-product-hero">
          <div className="b2b-product-image">
            <div className="b2b-product-image-placeholder">
              Product Image
            </div>
          </div>

          <div className="b2b-product-info">
            <div className="b2b-product-badges">
              <span className="b2b-product-badge">
                In Stock
              </span>

              <span className="b2b-product-badge">
                Active
              </span>
            </div>

            <span className="b2b-product-manufacturer">
              Molex
            </span>

            <h1>
              MX-43025 Wire To Board Connector
            </h1>

            <div className="b2b-product-attributes">
              <div>
                <strong>SKU:</strong> MX-43025
              </div>

              <div>
                <strong>Category:</strong> Connectors
              </div>

              <div>
                <strong>Manufacturer:</strong> Molex
              </div>
            </div>

            <p className="b2b-product-description">
              High performance industrial connector
              suitable for electronics, automation
              and industrial control systems.
            </p>

            <div className="b2b-product-meta">
              <div>
                <strong>Availability</strong>
                <span>1,250 In Stock</span>
              </div>

              <div>
                <strong>MOQ</strong>
                <span>10 Units</span>
              </div>

              <div>
                <strong>Lead Time</strong>
                <span>2 Weeks</span>
              </div>
            </div>

            <div className="b2b-price-section">
              <h3>$1.20 / Unit</h3>

              <div className="b2b-volume-pricing">
                <div>
                  <span>10+</span>
                  <strong>$1.20</strong>
                </div>

                <div>
                  <span>100+</span>
                  <strong>$1.05</strong>
                </div>

                <div>
                  <span>500+</span>
                  <strong>$0.95</strong>
                </div>
              </div>
            </div>

            <div className="b2b-product-actions">
              <input
                type="number"
                min="1"
                defaultValue="10"
              />

              <a
                href="/b2b/cart"
                className="b2b-primary-btn"
              >
                Add To Cart
              </a>

              <a
                href="/b2b/rfq"
                className="b2b-secondary-btn"
              >
                Request Quote
              </a>
            </div>
          </div>
        </div>

        <B2BSpecificationTable />

        <B2BDocumentsSection />

        <B2BRelatedProducts />
      </div>
    </B2BLayout>
  );
}

export default ProductDetails;