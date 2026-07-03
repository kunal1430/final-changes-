const products = [
  {
    sku: "MX-43025",
    manufacturer: "Molex",
    description: "Wire-to-Board Connector",
    availability: "1,250 In Stock",
    moq: "10",
    leadTime: "2 Weeks",
  },
  {
    sku: "AMP-9912",
    manufacturer: "Amphenol",
    description: "Industrial Circular Connector",
    availability: "850 In Stock",
    moq: "5",
    leadTime: "1 Week",
  },
  {
    sku: "TE-8811",
    manufacturer: "TE Connectivity",
    description: "Board-to-Board Connector",
    availability: "3,200 In Stock",
    moq: "20",
    leadTime: "3 Weeks",
  },
];

function B2BFeaturedProductsTable() {
  return (
    <section className="b2b-home-section">
      <div className="b2b-section-heading">
        <span className="b2b-section-marker" />
        Featured Products
      </div>

      <h2 className="b2b-section-title">
        Popular Industrial Components
      </h2>

      <div className="b2b-table-wrapper">
        <table className="b2b-products-table">
          <thead>
            <tr>
              <th>Part Number</th>
              <th>Manufacturer</th>
              <th>Description</th>
              <th>Availability</th>
              <th>MOQ</th>
              <th>Lead Time</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.sku}>
                <td>{product.sku}</td>
                <td>{product.manufacturer}</td>
                <td>{product.description}</td>
                <td>{product.availability}</td>
                <td>{product.moq}</td>
                <td>{product.leadTime}</td>
                <td>
                  <button className="b2b-rfq-button">
                    Request Quote
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default B2BFeaturedProductsTable;