import { useState } from "react";
import products from "../../data/products";

function ProductTable() {
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((product) => {
    const value = search.toLowerCase();

    return (
      product.partNumber.toLowerCase().includes(value) ||
      product.manufacturer.toLowerCase().includes(value) ||
      product.description.toLowerCase().includes(value)
    );
  });

  return (
    <div className="b2b-product-table-wrapper">
      <div className="b2b-table-toolbar">
        <div className="b2b-table-results">
          {filteredProducts.length} Products Found
        </div>

        <div className="b2b-table-controls">
          <input
            type="text"
            placeholder="Search within results..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="b2b-table-search"
          />

          <select className="b2b-table-sort">
            <option>Sort By</option>
            <option>Part Number</option>
            <option>Manufacturer</option>
            <option>Availability</option>
            <option>Price</option>
          </select>
        </div>
      </div>

      <table className="b2b-products-table">
        <thead>
          <tr>
            <th>Part Number</th>
            <th>Manufacturer</th>
            <th>Description</th>
            <th>Stock</th>
            <th>MOQ</th>
            <th>Lead Time</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredProducts.map((product) => (
            <tr key={product.id}>
              <td>{product.partNumber}</td>

              <td>{product.manufacturer}</td>

              <td>{product.description}</td>

              <td>{product.stock}</td>

              <td>{product.moq}</td>

              <td>{product.leadTime}</td>

              <td>{product.price}</td>

              <td>
                <div className="b2b-table-actions">
                  <a
                    href={`/b2b/product/${product.partNumber.toLowerCase()}`}
                    className="b2b-view-product"
                  >
                    View
                  </a>

                  <a
                    href="/b2b/cart"
                    className="b2b-view-product"
                  >
                    Cart
                  </a>

                  <a
                    href="/b2b/rfq"
                    className="b2b-rfq-button"
                  >
                    RFQ
                  </a>
                </div>
              </td>
            </tr>
          ))}

          {filteredProducts.length === 0 && (
            <tr>
              <td colSpan="8">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;