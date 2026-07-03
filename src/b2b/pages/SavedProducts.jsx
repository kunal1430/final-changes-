import "../styles/b2b.css";
import B2BLayout from "../layouts/B2BLayout";

const savedProducts = [
  {
    id: 1,
    partNumber: "MX-43025",
    manufacturer: "Molex",
    description: "Wire To Board Connector",
    stock: "1250",
  },
  {
    id: 2,
    partNumber: "AMP-9912",
    manufacturer: "Amphenol",
    description: "Industrial Circular Connector",
    stock: "850",
  },
  {
    id: 3,
    partNumber: "TE-8811",
    manufacturer: "TE Connectivity",
    description: "Board To Board Connector",
    stock: "3200",
  },
];

function SavedProducts() {
  return (
    <B2BLayout>
      <div className="b2b-saved-products-page">
        <div className="b2b-page-header">
          <h1>Saved Products</h1>

          <p>
            Quickly access frequently purchased and
            bookmarked products.
          </p>
        </div>

        <div className="b2b-orders-card">
          <table className="b2b-products-table">
            <thead>
              <tr>
                <th>Part Number</th>
                <th>Manufacturer</th>
                <th>Description</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {savedProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.partNumber}</td>

                  <td>{product.manufacturer}</td>

                  <td>{product.description}</td>

                  <td>{product.stock}</td>

                  <td>
                    <div className="b2b-table-actions">
                      <a
                        href="/b2b/product/mx-43025"
                        className="b2b-view-product"
                      >
                        View
                      </a>

                      <a
                        href="/b2b/cart"
                        className="b2b-rfq-button"
                      >
                        Add To Cart
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </B2BLayout>
  );
}

export default SavedProducts;