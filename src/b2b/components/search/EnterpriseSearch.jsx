import { useState } from "react";

const popularSearches = [
  "Molex Connectors",
  "Industrial Sensors",
  "Phoenix Contact",
  "Board To Board",
  "RF Components",
  "Automation",
];

const searchTypes = [
  "All",
  "Part Number",
  "SKU",
  "Manufacturer",
];

function EnterpriseSearch() {
  const [selectedType, setSelectedType] = useState("All");
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = () => {
    const query = searchValue.trim();

    if (!query) return;

    window.location.href = `/b2b/search?q=${encodeURIComponent(
      query
    )}`;
  };

  const handlePopularSearch = (value) => {
    window.location.href = `/b2b/search?q=${encodeURIComponent(
      value
    )}`;
  };

  return (
    <section className="b2b-search-hero">
      <div className="b2b-search-hero__container">
        <div className="b2b-search-hero__content">
          <span className="b2b-search-hero__eyebrow">
            Enterprise Product Discovery
          </span>

          <h1 className="b2b-search-hero__title">
            Find Technical Components Faster
          </h1>

          <p className="b2b-search-hero__subtitle">
            Search by SKU, Part Number, Manufacturer, Product Name,
            or Technical Specifications.
          </p>

          <div className="b2b-search-box">
            <div className="b2b-search-box__filters">
              {searchTypes.map((type) => (
                <button
                  key={type}
                  className={`b2b-search-box__filter ${
                    selectedType === type
                      ? "b2b-search-box__filter--active"
                      : ""
                  }`}
                  onClick={() => setSelectedType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="b2b-search-box__main">
              <input
                type="text"
                value={searchValue}
                onChange={(event) =>
                  setSearchValue(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Search SKU, Part Number, Manufacturer..."
                className="b2b-search-box__input"
              />

              <button
                className="b2b-search-box__button"
                onClick={handleSearch}
              >
                Search
              </button>
            </div>
          </div>

          <div className="b2b-popular-searches">
            <span className="b2b-popular-searches__label">
              Popular Searches:
            </span>

            {popularSearches.map((item) => (
              <button
                key={item}
                className="b2b-popular-searches__tag"
                onClick={() => handlePopularSearch(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="b2b-search-stats">
          <div className="b2b-search-stat-card">
            <h3>25K+</h3>
            <p>Products</p>
          </div>

          <div className="b2b-search-stat-card">
            <h3>150+</h3>
            <p>Manufacturers</p>
          </div>

          <div className="b2b-search-stat-card">
            <h3>10K+</h3>
            <p>Datasheets</p>
          </div>

          <div className="b2b-search-stat-card">
            <h3>24/7</h3>
            <p>Support</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EnterpriseSearch;