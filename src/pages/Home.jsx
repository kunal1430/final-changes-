import { useState, useEffect, useMemo } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import ProductCard from "../components/ProductCard";
import SideNavigation from "../components/SideNavigation";

import {
  getStorefrontProducts,
  getBestSellingProducts,
  mapBackendProductToCardProduct,
} from "../api/productApi";
import { getCategories } from "../api/categoryApi";

import {
  arrowLeftIcon,
  arrowRightIcon,
  cellPhoneIcon,
  computerIcon,
  smartwatchIcon,
  cameraIcon,
  headphoneIcon,
  gamepadIcon,
  deliveryIcon,
  customerServiceIcon,
  secureIcon,
  fiveStarIcon,
  fourStarIcon,
} from "../assets/icons";

import {
  jblImage,
  speakersImage,
  iphoneImage,
  ps5Image,
  womanHatImage,
  appleLogoImage,
  gucciPerfumeImage,
} from "../assets/homeImages";

import {
  gamepadCartSmallIcon,
  monitorCartSmallIcon,
} from "../assets/icons";

import {
  getCustomerCart,
  getCustomerWishlist,
  saveCustomerCart,
  saveCustomerWishlist,
} from "../api/customerDataApi";

import { isUserAuthenticated } from "../utils/authStorage";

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

const mapBackendCategoryToHomeCard = (category) => {
  const categoryName = category?.name || "Category";
  const categorySlug = category?.slug || categoryName.toLowerCase();

  return {
    id: category?.id || categorySlug,
    title: categoryName,
    icon: category?.icon || getCategoryIcon(categoryName),
    fallbackIcon: getCategoryIcon(categoryName),
    filterValue: String(categorySlug).toLowerCase(),
  };
};

const flashProducts = [
  
];






const HOME_CATEGORY_VISIBLE_COUNT = 6;


const bestSellingProducts = [
  
];

const exploreProducts = [
  {
    id: "dog-food",
    name: "Breed Dry Dog Food",
    originalPrice: 100,
    image: gucciPerfumeImage,
    ratingIcon: fourStarIcon,
    reviewCount: 35,
  },
  {
    id: "canon-camera",
    name: "CANON EOS DSLR Camera",
    originalPrice: 360,
    image: iphoneImage,
    ratingIcon: fiveStarIcon,
    reviewCount: 95,
  },
  {
    id: "asus-laptop",
    name: "ASUS FHD Gaming Laptop",
    originalPrice: 700,
    image: appleLogoImage,
    ratingIcon: fiveStarIcon,
    reviewCount: 325,
  },
  {
    id: "curology-set",
    name: "Curology Product Set",
    originalPrice: 500,
    image: gucciPerfumeImage,
    ratingIcon: fourStarIcon,
    reviewCount: 145,
  },
  {
    id: "kids-car",
    name: "Kids Electric Car",
    originalPrice: 960,
    badgeType: "new",
    image: ps5Image,
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "soccer-cleats",
    name: "Jr. Zoom Soccer Cleats",
    originalPrice: 1160,
    image: womanHatImage,
    ratingIcon: fiveStarIcon,
    reviewCount: 35,
  },
  {
    id: "gp11-gamepad",
    name: "GP11 Shooter USB Gamepad",
    originalPrice: 660,
    badgeType: "new",
    image: gamepadCartSmallIcon,
    ratingIcon: fourStarIcon,
    reviewCount: 55,
  },
  {
    id: "quilted-jacket",
    name: "Quilted Satin Jacket",
    originalPrice: 660,
    image: womanHatImage,
    ratingIcon: fiveStarIcon,
    reviewCount: 55,
  },
];

const SectionTitle = ({
  label,
  title,
  action,
  showArrows = false,
  onPrevious,
  onNext,
}) => {  
  return (
    <div className="home-section-title">
      <div>
        <div className="home-section-title__label-row">
          <span className="home-section-title__marker" />
          <span className="home-section-title__label">{label}</span>
        </div>

        <h2 className="home-section-title__heading">{title}</h2>
      </div>

      <div className="home-section-title__right">
        {action}

        {showArrows && (
          <div className="home-section-title__arrows">
            <button
              type="button"
              className="home-arrow-button"
              aria-label="Previous"
              onClick={onPrevious}
            >
              <img
                src={arrowLeftIcon}
                alt=""
                className="home-arrow-button__icon"
              />
            </button>

            <button
              type="button"
              className="home-arrow-button"
              aria-label="Next"
              onClick={onNext}
            >
              <img
                src={arrowRightIcon}
                alt=""
                className="home-arrow-button__icon"
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const FLASH_SALE_STORAGE_KEY = "exclusive_flash_sale_ends_at";
const FLASH_SALE_DEFAULT_DURATION_MS =
  ((3 * 24 * 60 * 60) + (23 * 60 * 60) + (59 * 60) + 59) * 1000;

const getFlashSaleEndTime = () => {
  const storedEndTime = localStorage.getItem(FLASH_SALE_STORAGE_KEY);
  const parsedEndTime = Number(storedEndTime);

  if (parsedEndTime && parsedEndTime > Date.now()) {
    return parsedEndTime;
  }

  const nextEndTime = Date.now() + FLASH_SALE_DEFAULT_DURATION_MS;
  localStorage.setItem(FLASH_SALE_STORAGE_KEY, String(nextEndTime));

  return nextEndTime;
};

const getCountdownParts = (endTime) => {
  const remainingTime = Math.max(endTime - Date.now(), 0);

  const totalSeconds = Math.floor(remainingTime / 1000);
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isFinished: remainingTime <= 0,
  };
};

const formatTimerValue = (value) => {
  return String(value).padStart(2, "0");
};

const FlashSaleCountdown = () => {
  const [endTime] = useState(getFlashSaleEndTime);
  const [countdown, setCountdown] = useState(() =>
    getCountdownParts(endTime)
  );

  useEffect(() => {
    const timerId = window.setInterval(() => {
      const nextCountdown = getCountdownParts(endTime);

      setCountdown(nextCountdown);

      if (nextCountdown.isFinished) {
        window.clearInterval(timerId);
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [endTime]);

  return (
    <div className="home-flash-countdown" aria-label="Flash sale countdown">
      <div className="home-flash-countdown__item">
        <span>Days</span>
        <strong>{formatTimerValue(countdown.days)}</strong>
      </div>

      <span className="home-flash-countdown__separator">:</span>

      <div className="home-flash-countdown__item">
        <span>Hours</span>
        <strong>{formatTimerValue(countdown.hours)}</strong>
      </div>

      <span className="home-flash-countdown__separator">:</span>

      <div className="home-flash-countdown__item">
        <span>Minutes</span>
        <strong>{formatTimerValue(countdown.minutes)}</strong>
      </div>

      <span className="home-flash-countdown__separator">:</span>

      <div className="home-flash-countdown__item">
        <span>Seconds</span>
        <strong>{formatTimerValue(countdown.seconds)}</strong>
      </div>
    </div>
  );
};


const Home = () => {
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [homeMessage, setHomeMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categoryCards, setCategoryCards] = useState([]);  const [categoryStartIndex, setCategoryStartIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");
  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [isLoadingBestSelling, setIsLoadingBestSelling] = useState(true);
  const [bestSellingError, setBestSellingError] = useState("");

  useEffect(() => {
    const loadBestSellingProducts = async () => {
      try {
        setIsLoadingBestSelling(true);
        setBestSellingError("");

        const response = await getBestSellingProducts({
          limit: 15,
          days: 30,
        });

        const mappedProducts = Array.isArray(response?.items)
          ? response.items.map(mapBackendProductToCardProduct)
          : [];

        setBestSellingProducts(mappedProducts);
      } catch (error) {
        setBestSellingProducts([]);
        setBestSellingError(
          error.message || "Unable to load best selling products."
        );
      } finally {
        setIsLoadingBestSelling(false);
      }
    };

    loadBestSellingProducts();
  }, []);

  useEffect(() => {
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
        setHomeMessage(error.message || "Unable to load customer data.");
      }
    };

    loadCustomerData();
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getCategories({
          status: "active",
          limit: 500,
        });

        const backendCategories = Array.isArray(response?.items)
          ? response.items
              .filter((category) => category.status === "active")
              .sort(
                (firstCategory, secondCategory) =>
                  Number(firstCategory.sortOrder || 0) -
                  Number(secondCategory.sortOrder || 0)
              )
              .map(mapBackendCategoryToHomeCard)
          : [];

        setCategoryCards(backendCategories);
        setCategoryStartIndex(0);
      } catch {
        setCategoryCards([]);
        setCategoryStartIndex(0);
      }
    };

    loadCategories();
  }, []);

    useEffect(() => {
      const loadProducts = async () => {
        try {
          setIsLoadingProducts(true);
          setProductError("");

          const response = await getStorefrontProducts({
            limit: 500,
          });

          const mappedProducts = Array.isArray(response?.items)
            ? response.items.map(mapBackendProductToCardProduct)
            : [];

          setProducts(mappedProducts);
        } catch (error) {
          setProductError(
            error.message ||
              "Unable to load products. Please check backend connection."
          );
          setProducts([]);
        } finally {
          setIsLoadingProducts(false);
        }
      };

      loadProducts();
    }, []);

  const handleAddToCart = async (product) => {
    if (!isUserAuthenticated()) {
      setHomeMessage("Please login to add products to cart.");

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

    setHomeMessage("Product added to cart.");
  };

  const handleWishlistToggle = async (product) => {
    if (!isUserAuthenticated()) {
      setHomeMessage("Please login to use wishlist.");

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

    setHomeMessage(
      existingItem ? "Product removed from wishlist." : "Product added to wishlist."
    );
  };
  
  const maxCategoryStartIndex = Math.max(
  categoryCards.length - HOME_CATEGORY_VISIBLE_COUNT,
  0
);

const visibleCategoryCards = useMemo(() => {
  return categoryCards.slice(
    categoryStartIndex,
    categoryStartIndex + HOME_CATEGORY_VISIBLE_COUNT
  );
}, [categoryCards, categoryStartIndex]);

const handlePreviousCategories = () => {
  setCategoryStartIndex((currentIndex) => {
    if (categoryCards.length <= HOME_CATEGORY_VISIBLE_COUNT) {
      return 0;
    }

    return currentIndex === 0
      ? maxCategoryStartIndex
      : Math.max(currentIndex - 1, 0);
  });
};

const handleNextCategories = () => {
  setCategoryStartIndex((currentIndex) => {
    if (categoryCards.length <= HOME_CATEGORY_VISIBLE_COUNT) {
      return 0;
    }

    return currentIndex >= maxCategoryStartIndex
      ? 0
      : Math.min(currentIndex + 1, maxCategoryStartIndex);
  });
};

const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const productName = String(product.name || "").toLowerCase();
      const productSku = String(product.sku || "").toLowerCase();
      const productBrand = String(product.brand || "").toLowerCase();
      const productCategory = String(product.category || "").toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        productName.includes(normalizedSearch) ||
        productSku.includes(normalizedSearch) ||
        productBrand.includes(normalizedSearch) ||
        productCategory.includes(normalizedSearch);

      const matchesCategory =
        !selectedCategory || productCategory.includes(selectedCategory);

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const flashProducts = useMemo(() => {
    return filteredProducts.slice(0, 4);
  }, [filteredProducts]);


  const exploreProducts = useMemo(() => {
    return filteredProducts;
  }, [filteredProducts]);

  const isProductWishlisted = (productId) => {
    return wishlistItems.some((wishlistItem) => wishlistItem.id === productId);
  };

  const goToNotFound = () => {
    window.location.href = "/404";
  };

  const goToProductDetails = (productId) => {
    window.location.href = `/product-details?id=${productId}`;
  };

const handleViewAllProducts = () => {
    const exploreSection = document.getElementById("home-explore-products");

    if (exploreSection) {
      exploreSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleHeaderSearch = (value) => {
    const searchValue = String(value || "").trim();

    if (!searchValue) {
      return;
    }

    window.location.href = `/search?q=${encodeURIComponent(searchValue)}`;
  };

  const handleShopNow = () => {
    handleViewAllProducts();
  };

  return (
    <main className="home-page">
      <TopHeader />

      <Header
        activePath="/"
        cartCount={cartItems.length}
        wishlistCount={wishlistItems.length}
        onSearch={handleHeaderSearch}
      />

      <section className="home-content">
        {homeMessage && (
          <p className="cart-page-message" style={{ marginBottom: "16px" }}>
            {homeMessage}
          </p>
        )}
        <section className="home-hero">
          <SideNavigation className="home-sidebar" />

          <div className="home-hero-banner">
            <div className="home-hero-banner__text">
              <div className="home-hero-banner__brand">
                <img
                  src={appleLogoImage}
                  alt=""
                  className="home-hero-banner__apple-logo"
                />
                <span>iPhone 14 Series</span>
              </div>

              <h1>Up to 10% off Voucher</h1>

              <button
                type="button"
                onClick={handleShopNow}
                className="home-shop-link"
              >
                Shop Now <span>→</span>
              </button>
            </div>

            <div className="home-hero-banner__image-wrap">
              <div className="home-hero-banner__image-glow" />
              <img
                src={iphoneImage}
                alt="iPhone"
                className="home-hero-banner__image"
              />
            </div>

            <div className="home-hero-dots">
              <span />
              <span />
              <span className="home-hero-dots__active" />
              <span />
              <span />
            </div>
          </div>
        </section>

        <section className="home-section home-flash-sales">
          <SectionTitle
            label="Today’s"
            title="Flash Sales"
            showArrows
            action={<FlashSaleCountdown/>}
          />

          {isLoadingProducts ? (
            <p className="home-empty-state">Loading products...</p>
          ) : (
            <div className="home-product-grid">
              {flashProducts.length === 0 ? (
                <p className="home-empty-state">
                  No published products are available for flash sales.
                </p>
              ) : (
                flashProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...product}
                    isWishlisted={isProductWishlisted(product.id)}
                    onAddToCart={handleAddToCart}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))
              )}
            </div>
          )}

          <div className="home-center-action">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleViewAllProducts}
            >
              View All Products
            </Button>
          </div>
        </section>

        <section className="home-section home-category-section">
          <SectionTitle
            label="Categories"
            title="Browse By Category"
            showArrows
            onPrevious={handlePreviousCategories}
            onNext={handleNextCategories}
          />

          <div className="home-category-grid">
            {visibleCategoryCards.map((category) => {
              const isActive = selectedCategory === category.filterValue;

              return (
                <button
                  key={category.id}
                  type="button"
                  className={`home-category-card ${
                    isActive ? "home-category-card--active" : ""
                  }`}
                  onClick={() => {
                    window.location.href = `/search?category=${encodeURIComponent(
                      category.filterValue
                    )}`;
                  }}
                >
                  <span className="home-category-card__icon-shell">
                    <img
                      src={category.icon}
                      alt=""
                      className="home-category-card__icon"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = category.fallbackIcon || gamepadIcon;
                      }}
                    />
                  </span>

                  <span>{category.title}</span>
                </button>
              );
            })}
          </div>
            </section>

        <section className="home-section">
          <SectionTitle
            label="This Month"
            title="Best Selling Products"
            action={
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleViewAllProducts}
              >
                View All
              </Button>
            }
          />

          {bestSellingError &&  (
            <p className="home-empty-state">{bestSellingError}</p>
          )}
          {isLoadingBestSelling ? (
            <p className="home-empty-state">Loading best selling products...</p>
          ):(
            <div className="home-product-grid">
              {bestSellingProducts.length === 0 ? (
                <p className="home-empty-state">
                  No products have been ordered in the last 30 days.
                  </p>
              ) : (
                bestSellingProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...product}
                    isWishlisted={isProductWishlisted(product.id)}
                    onAddToCart={handleAddToCart}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))
              )}
            </div>
          )}
        </section>

        <section className="home-jbl-banner">
          <div className="home-jbl-banner__text">
            <p className="home-jbl-banner__label">Categories</p>

            <h2>Enhance Your Music Experience</h2>

            <div className="home-jbl-timer">
              <span>
                <strong>23</strong>
                Hours
              </span>

              <span>
                <strong>05</strong>
                Days
              </span>

              <span>
                <strong>59</strong>
                Minutes
              </span>

              <span>
                <strong>35</strong>
                Seconds
              </span>
            </div>

            <button
              type="button"
              className="home-jbl-button"
              onClick={() => goToProductDetails("jbl-speaker")}
            >
              Buy Now!
            </button>
          </div>

          <div className="home-jbl-banner__image-area">
            <div className="home-jbl-banner__glow" />
            <img
              src={jblImage}
              alt="JBL speaker"
              className="home-jbl-banner__image"
            />
          </div>
        </section>

        <section id="home-explore-products" className="home-section">
          <SectionTitle
            label="Our Products"
            title="Explore Our Products"
            showArrows
          />

          {productError && <p className="home-empty-state">{productError}</p>}
          {isLoadingProducts ? (
            <p className="home-empty-state">Loading products...</p>
          ) : (
            <div className="home-product-grid home-product-grid--eight">
              {exploreProducts.length === 0 ? (
                <p className="home-empty-state">
                  No published products are available.
                </p>
              ) : (
                exploreProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...product}
                    isWishlisted={isProductWishlisted(product.id)}
                    onAddToCart={handleAddToCart}
                    onWishlistToggle={handleWishlistToggle}
                  />
                ))
              )}
            </div>
          )}

          <div className="home-center-action">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleViewAllProducts}
            >
              View All Products
            </Button>
          </div>
        </section>

        <section className="home-section home-featured-section">
          <SectionTitle label="Featured" title="New Arrival" />

          <div className="home-featured-grid">
            <article className="home-featured-card home-featured-card--large">
              <div className="home-featured-card__image-wrap home-featured-card__image-wrap--ps5">
                <img
                  src={ps5Image}
                  alt="PlayStation 5"
                  className="home-featured-card__image"
                />
              </div>

              <div className="home-featured-card__content">
                <h3>PlayStation 5</h3>
                <p>Black and White version of the PS5 coming out on sale.</p>
                <button type="button" onClick={() => goToProductDetails("ps5")}>
                  Shop Now
                </button>
              </div>
            </article>

            <article className="home-featured-card home-featured-card--wide">
              <div className="home-featured-card__image-wrap home-featured-card__image-wrap--woman">
                <img
                  src={womanHatImage}
                  alt="Women collection"
                  className="home-featured-card__image"
                />
              </div>

              <div className="home-featured-card__content">
                <h3>Women’s Collections</h3>
                <p>Featured woman collections that give you another vibe.</p>
                <button type="button" onClick={goToNotFound}>
                  Shop Now
                </button>
              </div>
            </article>

            <article className="home-featured-card">
              <div className="home-featured-card__image-wrap home-featured-card__image-wrap--speakers">
                <img
                  src={speakersImage}
                  alt="Speakers"
                  className="home-featured-card__image"
                />
              </div>

              <div className="home-featured-card__content">
                <h3>Speakers</h3>
                <p>Amazon wireless speakers</p>
                <button
                  type="button"
                  onClick={() => goToProductDetails("rgb-cooler")}
                >
                  Shop Now
                </button>
              </div>
            </article>

            <article className="home-featured-card">
              <div className="home-featured-card__image-wrap home-featured-card__image-wrap--perfume">
                <img
                  src={gucciPerfumeImage}
                  alt="Perfume"
                  className="home-featured-card__image"
                />
              </div>

              <div className="home-featured-card__content">
                <h3>Perfume</h3>
                <p>GUCCI INTENSE OUD EDP</p>
                <button
                  type="button"
                  onClick={() => goToProductDetails("gucci-perfume")}
                >
                  Shop Now
                </button>
              </div>
            </article>
          </div>
        </section>

        <section className="home-services">
          <article className="home-service-card">
            <div className="home-service-card__icon-shell">
              <div className="home-service-card__icon-inner">
                <img
                  src={deliveryIcon}
                  alt=""
                  className="home-service-card__icon"
                />
              </div>
            </div>
            <h3>FREE AND FAST DELIVERY</h3>
            <p>Free delivery for all orders over $140</p>
          </article>

          <article className="home-service-card">
            <div className="home-service-card__icon-shell">
              <div className="home-service-card__icon-inner">
                <img
                  src={customerServiceIcon}
                  alt=""
                  className="home-service-card__icon"
                />
              </div>
            </div>
            <h3>24/7 CUSTOMER SERVICE</h3>
            <p>Friendly 24/7 customer support</p>
          </article>

          <article className="home-service-card">
            <div className="home-service-card__icon-shell">
              <div className="home-service-card__icon-inner">
                <img
                  src={secureIcon}
                  alt=""
                  className="home-service-card__icon"
                />
              </div>
            </div>
            <h3>MONEY BACK GUARANTEE</h3>
            <p>We return money within 30 days</p>
          </article>
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default Home;