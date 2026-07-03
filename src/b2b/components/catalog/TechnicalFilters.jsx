function TechnicalFilters() {
  return (
    <aside className="b2b-filters">
      <h3 className="b2b-filters__title">
        Filters
      </h3>

      <div className="b2b-filter-group">
        <h4>Manufacturer</h4>

        <label>
          <input type="checkbox" />
          Molex
        </label>

        <label>
          <input type="checkbox" />
          Amphenol
        </label>

        <label>
          <input type="checkbox" />
          TE Connectivity
        </label>
      </div>

      <div className="b2b-filter-group">
        <h4>Availability</h4>

        <label>
          <input type="checkbox" />
          In Stock
        </label>

        <label>
          <input type="checkbox" />
          Limited Stock
        </label>
      </div>

      <div className="b2b-filter-group">
        <h4>MOQ</h4>

        <label>
          <input type="checkbox" />
          1+
        </label>

        <label>
          <input type="checkbox" />
          10+
        </label>

        <label>
          <input type="checkbox" />
          100+
        </label>
      </div>
    </aside>
  );
}

export default TechnicalFilters;