import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import Button from "../components/Button";

import { getCategories } from "../api/categoryApi";

import {
  getStorefrontProducts,
  mapBackendProductToCardProduct,
} from "../api/productApi";

import {
  getCustomerCart,
  getCustomerWishlist,
  saveCustomerCart,
  saveCustomerWishlist,
} from "../api/customerDataApi";

import { isUserAuthenticated } from "../utils/authStorage";

import {
  cellPhoneIcon,
  computerIcon,
  smartwatchIcon,
  cameraIcon,
  headphoneIcon,
  gamepadIcon,
} from "../assets/icons";

const getCategoryIcon = (categoryName = "") => {
  const normalizedName = String(categoryName).toLowerCase();

  if (normalizedName.includes("phone")) return cellPhoneIcon;

  if (
    normalizedName.includes("computer") ||
    normalizedName.includes("laptop") ||
    normalizedName.includes("pc")
  ) {
    return computerIcon;
  }

  if (normalizedName.includes("watch")) return smartwatchIcon;
  if (normalizedName.includes("camera")) return cameraIcon;

  if (
    normalizedName.includes("headphone") ||
    normalizedName.includes("audio") ||
    normalizedName.includes("speaker")
  ) {
    return headphoneIcon;
  }

  if (normalizedName.includes("gaming") || normalizedName.includes("game")) {
    return gamepadIcon;
  }

  return gamepadIcon;
};

const mapBackendCategoryToFilterOption = (category) => {
  const categoryName = category?.name || "Category";
  const categorySlug = category?.slug || categoryName.toLowerCase();

  return {
    id: category?.id || categorySlug,
    name: categoryName,
    slug: String(categorySlug).toLowerCase(),
  };
};

const getCategoryQuery = () => {
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get("category") || "";
};

const stockStatusLabelMap = {
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
  limited_stock: "Limited Stock",
  made_to_order: "Made To Order",
  contact_for_availability: "Contact for Availability",
};

const getSearchQuery = () => {
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get("q") || "";
};

const getProductPriceValue = (product) => {
  return Number(product.price || product.originalPrice || 0);
};

const getUniqueOptions = (items, fieldName) => {
  return Array.from(
    new Set(
      items
        .map((item) => String(item[fieldName] || "").trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));
};

const SearchResults = () => {
  const [searchQuery, setSearchQuery] = useState(getSearchQuery);
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState(() => {
    const categoryQuery = getCategoryQuery();
    return categoryQuery || "all";
    });  
  const [brandFilter, setBrandFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("relevance");

  const [isLoading, setIsLoading] = useState(true);
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });

  const loadSearchCategories = async () => {
    try {
        const response = await getCategories({
        status: "active",
        limit: 500,
        });

        const nextCategories = Array.isArray(response?.items)
        ? response.items
            .filter((category) => category.status === "active")
            .sort(
                (firstCategory, secondCategory) =>
                Number(firstCategory.sortOrder || 0) -
                Number(secondCategory.sortOrder || 0)
            )
            .map(mapBackendCategoryToFilterOption)
        : [];

        setCategoryOptions(nextCategories);
    } catch {
        setCategoryOptions([]);
    }
    };

  const loadCustomerData = async () => {
    if (!isUserAuthenticated()) {
      setCartItems([]);
      setWishlistItems([]);
      return;
    }

    try {
      const [cartResponse, wishlistResponse] = await Promise.all([
        getCustomerCart(),
        getCustomerWishlist(),
      ]);

      setCartItems(Array.isArray(cartResponse?.items) ? cartResponse.items : []);
      setWishlistItems(
        Array.isArray(wishlistResponse?.items) ? wishlistResponse.items : []
      );
    } catch (error) {
      setPageMessage({
        type: "error",
        text: error.message || "Unable to load customer data.",
      });
    }
  };

  const loadSearchResults = async () => {
    const nextSearchQuery = getSearchQuery();
    setSearchQuery(nextSearchQuery);

    try {
      setIsLoading(true);
      setPageMessage({
        type: "",
        text: "",
      });

      const response = await getStorefrontProducts({
        search: nextSearchQuery,
        limit: 500,
      });

      const mappedProducts = Array.isArray(response?.items)
        ? response.items.map(mapBackendProductToCardProduct)
        : [];

      setProducts(mappedProducts);
    } catch (error) {
      setProducts([]);
      setPageMessage({
        type: "error",
        text: error.message || "Unable to load search results.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSearchCategories();
    loadSearchResults();
    loadCustomerData();
  }, []);

  const brandOptions = useMemo(() => {
    return getUniqueOptions(products, "brand");
  }, [products]);

  const stockOptions = useMemo(() => {
    return getUniqueOptions(products, "stockStatus");
  }, [products]);

  const filteredProducts = useMemo(() => {
    const minimumPrice = minPrice ? Number(minPrice) : null;
    const maximumPrice = maxPrice ? Number(maxPrice) : null;

    let nextProducts = products.filter((product) => {
      const productPrice = getProductPriceValue(product);

      const selectedCategory = categoryOptions.find(
        (category) => category.slug === categoryFilter
        );

      const selectedCategoryName = selectedCategory?.name || "";
      const productCategory = String(product.category || "").toLowerCase();

      const matchesCategory =
      categoryFilter === "all" ||
      productCategory === String(categoryFilter).toLowerCase() ||
      productCategory === String(selectedCategoryName).toLowerCase() ||
      productCategory.includes(String(categoryFilter).toLowerCase()) ||
      productCategory.includes(String(selectedCategoryName).toLowerCase());

      const matchesBrand =
        brandFilter === "all" || product.brand === brandFilter;

      const matchesStock =
        stockFilter === "all" || product.stockStatus === stockFilter;

      const matchesMinPrice =
        minimumPrice === null || productPrice >= minimumPrice;

      const matchesMaxPrice =
        maximumPrice === null || productPrice <= maximumPrice;

      return (
        matchesCategory &&
        matchesBrand &&
        matchesStock &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });

    if (sortBy === "price-low-high") {
      nextProducts = [...nextProducts].sort(
        (a, b) => getProductPriceValue(a) - getProductPriceValue(b)
      );
    }

    if (sortBy === "price-high-low") {
      nextProducts = [...nextProducts].sort(
        (a, b) => getProductPriceValue(b) - getProductPriceValue(a)
      );
    }

    if (sortBy === "name-a-z") {
      nextProducts = [...nextProducts].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
    }

    if (sortBy === "name-z-a") {
      nextProducts = [...nextProducts].sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || ""))
      );
    }

    return nextProducts;
  }, [
    products,
    categoryOptions,
    categoryFilter,
    brandFilter,
    stockFilter,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const isProductWishlisted = (productId) => {
    return wishlistItems.some((wishlistItem) => wishlistItem.id === productId);
  };

  const handleAddToCart = async (product) => {
    if (!isUserAuthenticated()) {
      setPageMessage({
        type: "error",
        text: "Please login to add products to cart.",
      });

      setTimeout(() => {
        window.location.href = "/login";
      }, 700);

      return;
    }

    const existingItem = cartItems.find((item) => item.id === product.id);

    const updatedCart = existingItem
      ? cartItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + 1,
              }
            : item
        )
      : [
          ...cartItems,
          {
            ...product,
            quantity: 1,
          },
        ];

    setCartItems(updatedCart);
    await saveCustomerCart(updatedCart);

    setPageMessage({
      type: "success",
      text: "Product added to cart.",
    });
  };

  const handleWishlistToggle = async (product) => {
    if (!isUserAuthenticated()) {
      setPageMessage({
        type: "error",
        text: "Please login to use wishlist.",
      });

      setTimeout(() => {
        window.location.href = "/login";
      }, 700);

      return;
    }

    const existingItem = wishlistItems.find((item) => item.id === product.id);

    const updatedWishlist = existingItem
      ? wishlistItems.filter((item) => item.id !== product.id)
      : [...wishlistItems, product];

    setWishlistItems(updatedWishlist);
    await saveCustomerWishlist(updatedWishlist);

    setPageMessage({
      type: "success",
      text: existingItem
        ? "Product removed from wishlist."
        : "Product added to wishlist.",
    });
  };

  const clearFilters = () => {
    setCategoryFilter("all");
    setBrandFilter("all");
    setStockFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("relevance");
  };

  return (
    <main className="search-results-page">
      <TopHeader />

      <Header
        activePath="/search"
        cartCount={cartItems.length}
        wishlistCount={wishlistItems.length}
      />

      <section
        style={{
          maxWidth: "1170px",
          margin: "70px auto",
          padding: "0 16px",
        }}
      >
        <div className="cart-breadcrumb">
          <a href="/" className="cart-breadcrumb__link">
            /
            Home
          </a>
          <span className="cart-breadcrumb__separator">/</span>
          <span className="cart-breadcrumb__current">Search</span>
          </div>

          <div
           style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "24px",
            alignItems: "end",
            marginBottom: "32px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ fontSize: "36px", margin: "0 0 8px" }}>
              Search Results
            </h1>

            <p style={{ margin: 0, color: "#666" }}>
              Showing results for{" "}
              <strong>
                {searchQuery
                  ? `"${searchQuery}"`
                  : categoryFilter !== "all"
                   ? categoryOptions.find((category) => category.slug === categoryFilter)
                    ?.name || categoryFilter
                   : "all products"}
              </strong>
            </p>
          </div>

          <div>
            <label style={{ display: "grid", gap: "8px", fontWeight: 600 }}>
              Sort By
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  padding: "11px 12px",
                  minWidth: "220px",
                }}
              >
                <option value="relevance">Relevance</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="name-a-z">Name: A to Z</option>
                <option value="name-z-a">Name: Z to A</option>
              </select>
            </label>
          </div>
        </div>

        {pageMessage.text && (
          <p className={`auth-form__message auth-form__message--${pageMessage.type}`}>
            {pageMessage.text}
          </p>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "260px 1fr",
            gap: "32px",
            alignItems: "start",
          }}
        >
          <aside
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "20px",
              background: "#fff",
              position: "sticky",
              top: "20px",
            }}
          >
            <h2 style={{ fontSize: "22px", margin: "0 0 20px" }}>
              Filters
            </h2>

            <div style={{ display: "grid", gap: "18px" }}>
              <label style={{ display: "grid", gap: "8px" }}>
                <strong>Category</strong>
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                >
                  <option value="all">All Categories</option>
                  {categoryOptions.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: "grid", gap: "8px" }}>
                <strong>Brand</strong>
                <select
                  value={brandFilter}
                  onChange={(event) => setBrandFilter(event.target.value)}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                >
                  <option value="all">All Brands</option>
                  {brandOptions.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: "grid", gap: "8px" }}>
                <strong>Stock</strong>
                <select
                  value={stockFilter}
                  onChange={(event) => setStockFilter(event.target.value)}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                >
                  <option value="all">All Stock Status</option>
                  {stockOptions.map((stock) => (
                    <option key={stock} value={stock}>
                      {stockStatusLabelMap[stock] || stock}
                    </option>
                  ))}
                </select>
              </label>

              <div style={{ display: "grid", gap: "8px" }}>
                <strong>Price Range</strong>

                <input
                  type="number"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Min price"
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                />

                <input
                  type="number"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Max price"
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </div>
          </aside>

          <section>
            <div
              style={{
                marginBottom: "18px",
                display: "flex",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <p style={{ margin: 0, color: "#666" }}>
                {filteredProducts.length} product
                {filteredProducts.length === 1 ? "" : "s"} found
              </p>
            </div>

            {isLoading ? (
              <p className="home-empty-state">Loading search results...</p>
            ) : filteredProducts.length === 0 ? (
              <div
                style={{
                  border: "1px solid #eee",
                  borderRadius: "8px",
                  padding: "40px",
                  textAlign: "center",
                  background: "#fff",
                }}
              >
                <h2>No products found</h2>
                <p style={{ color: "#666" }}>
                  Try changing your search keyword or filters.
                </p>

                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    window.location.href = "/";
                  }}
                >
                  Back To Home
                </Button>
              </div>
            ) : (
              <div className="home-product-grid home-product-grid--eight">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...product}
                    isWishlisted={isProductWishlisted(product.id)}
                    onAddToCart={handleAddToCart}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default SearchResults;