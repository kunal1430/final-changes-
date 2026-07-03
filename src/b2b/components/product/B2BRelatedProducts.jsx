const products = [
  "MX-43026",
  "MX-43027",
  "MX-43030",
];

function B2BRelatedProducts() {
  return (
    <section className="b2b-related-products">
      <h2>Alternative Products</h2>

      <div className="b2b-related-grid">
        {products.map((product) => (
          <div
            key={product}
            className="b2b-related-card"
          >
            <h3>{product}</h3>

            <p>
              Compatible Molex Connector
            </p>

            <a href="/b2b/product/mx-43025">
              View Product
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export default B2BRelatedProducts;