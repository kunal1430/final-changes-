import { useEffect, useMemo, useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import ProductCard from "../components/ProductCard";
import QuantityStepper from "../components/QuantityStepper";

import {
  deliveryIcon,
  returnIcon,
  heartSmallIcon,
} from "../assets/icons";


import {
  getProductById,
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

const sizes = ["XS", "S", "M", "L", "XL"];

const stockStatusLabelMap = {
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
  limited_stock: "Limited Stock",
  made_to_order: "Made To Order",
  contact_for_availability: "Contact for Availability",
};

const currencySymbolMap = {
  USD: "$",
  INR: "₹",
  EUR: "€",
};

const getCurrencySymbol = (currency = "USD") => {
  return currencySymbolMap[currency] || currency || "$";
};

const getGalleryImages = (product) => {
  if (!product) {
    return [];
  }

  const media = product.media || {};
  const mainImage = product.image || media.mainImage || "";

  const galleryImages = String(media.galleryImages || "")
    .split(",")
    .map((imageUrl) => imageUrl.trim())
    .filter(Boolean);

  return Array.from(new Set([mainImage, ...galleryImages].filter(Boolean)));
};

const getBasePrice = (product) => {
  const commerce = product?.commerce || {};
  return Number(commerce.basePrice || 0);
};

const getProductCartPayload = ({
  product,
  productPrice,
  selectedColor,
  selectedSize,
  quantity,
}) => {
  const media = product?.media || {};
  const commerce = product?.commerce || {};
  const categories = product?.categories || {};

  return {
    id: product.id,
    name: product.name,
    image: product.image || media.mainImage || "",
    price: productPrice,
    originalPrice: productPrice,
    discountPercent: product.discountPercent,
    category: product.category || categories.primaryCategory || "",
    brand: product.brand || "",
    sku: product.sku || "",
    manufacturerPartNumber: product.manufacturerPartNumber || "",
    stockStatus: product.stockStatus || commerce.stockStatus || "in_stock",
    selectedColor,
    selectedSize,
    quantity,
  };
};

const DetailRow = ({ label, value }) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return (
    <div className="product-details-meta-row">
      <strong>{label}</strong>
      <span>{value}</span>
    </div>
  );
};

const ProductDetails = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const productId = searchParams.get("id");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("blue");
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pageMessage, setPageMessage] = useState({
    type: "",
    text: "",
  });

  useEffect(() => {
    const loadProductDetails = async () => {
      if (!productId) {
        setPageMessage({
          type: "error",
          text: "Product ID is missing.",
        });
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setPageMessage({
          type: "",
          text: "",
        });

        const product = await getProductById(productId);
        const galleryImages = getGalleryImages(product);

        setSelectedProduct(product);
        setSelectedImage(galleryImages[0] || "");

        if (isUserAuthenticated()) {
          const [cartResponse, wishlistResponse] = await Promise.all([
            getCustomerCart(),
            getCustomerWishlist(),
          ]);

          const nextCartItems = Array.isArray(cartResponse?.items)
            ? cartResponse.items
            : [];

          const nextWishlistItems = Array.isArray(wishlistResponse?.items)
            ? wishlistResponse.items
            : [];

          setCartItems(nextCartItems);
          setWishlistItems(nextWishlistItems);

          const existingWishlistItem = nextWishlistItems.find(
            (wishlistItem) => wishlistItem.id === product.id
          );

          setIsWishlisted(Boolean(existingWishlistItem));

          const existingCartItem = nextCartItems.find(
            (cartItem) => cartItem.id === product.id
          );

          setQuantity(existingCartItem?.quantity || 1);
        } else {
          setCartItems([]);
          setWishlistItems([]);
          setIsWishlisted(false);
          setQuantity(1);
        }

        const productCategory =
          product.category || product.categories?.primaryCategory || "";

        const relatedResponse = await getStorefrontProducts({
          category: productCategory,
          limit: 8,
        });

        const nextRelatedProducts = Array.isArray(relatedResponse?.items)
          ? relatedResponse.items
              .filter((item) => item.id !== product.id)
              .slice(0, 4)
              .map(mapBackendProductToCardProduct)
          : [];

        setRelatedProducts(nextRelatedProducts);
      } catch (error) {
        setPageMessage({
          type: "error",
          text: error.message || "Unable to load product details.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadProductDetails();
  }, [productId]);

  const commerce = selectedProduct?.commerce || {};
  const categories = selectedProduct?.categories || {};
  const media = selectedProduct?.media || {};
  const seo = selectedProduct?.seo || {};
  const related = selectedProduct?.related || {};

  const productPrice = getBasePrice(selectedProduct);
  const currency = commerce.currency || "USD";
  const currencySymbol = getCurrencySymbol(currency);

  const galleryImages = useMemo(() => {
    return getGalleryImages(selectedProduct);
  }, [selectedProduct]);

  const stockStatus =
    selectedProduct?.stockStatus || commerce.stockStatus || "in_stock";

  const stockLabel = stockStatusLabelMap[stockStatus] || stockStatus;

  const canAddToCart =
    String(commerce.allowAddToCart || "Yes").toLowerCase() === "yes" &&
    stockStatus !== "out_of_stock";

  const canWishlist =
    String(commerce.allowWishlist || "Yes").toLowerCase() === "yes";

  const isQuoteRequired =
    String(commerce.quoteRequired || "No").toLowerCase() === "yes";

  const priceVisibility = commerce.priceVisibility || "Show Price";
  const shouldShowPrice = priceVisibility === "Show Price";

  const visibleSpecifications = Array.isArray(selectedProduct?.specifications)
    ? selectedProduct.specifications.filter(
        (specification) => specification.displayOnProductPage !== "No"
      )
    : [];

  const activeDocuments = Array.isArray(selectedProduct?.documents)
    ? selectedProduct.documents
        .filter((document) => document.status !== "inactive")
        .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0))
    : [];

  const handleIncreaseQuantity = () => {
    setQuantity((currentQuantity) => Math.min(currentQuantity + 1, 99));
  };

  const handleDecreaseQuantity = () => {
    setQuantity((currentQuantity) => Math.max(currentQuantity - 1, 1));
  };

  const handleWishlistToggle = async () => {
    if (!selectedProduct || !canWishlist) {
      return;
    }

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

    const wishlistProduct = getProductCartPayload({
      product: selectedProduct,
      productPrice,
      selectedColor,
      selectedSize,
      quantity: 1,
    });

    const existingItem = wishlistItems.find(
      (item) => item.id === wishlistProduct.id
    );

    const updatedWishlist = existingItem
      ? wishlistItems.filter((item) => item.id !== wishlistProduct.id)
      : [...wishlistItems, wishlistProduct];

    setWishlistItems(updatedWishlist);
    setIsWishlisted(!existingItem);

    await saveCustomerWishlist(updatedWishlist);
  };

  const handleRelatedAddToCart = async (product) => {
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

  const handleRelatedWishlistToggle = async (product) => {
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
  };

  const handleAddToCartOnly = async () => {
    if (!selectedProduct || !canAddToCart) {
      return;
    }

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

    const productToAdd = getProductCartPayload({
      product: selectedProduct,
      productPrice,
      selectedColor,
      selectedSize,
      quantity,
    });

    const existingItem = cartItems.find((item) => item.id === productToAdd.id);

    const updatedCart = existingItem
      ? cartItems.map((item) =>
          item.id === productToAdd.id
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + quantity,
              }
            : item
        )
      : [...cartItems, productToAdd];

    setCartItems(updatedCart);
    await saveCustomerCart(updatedCart);

    setPageMessage({
      type: "success",
      text: "Product added to cart.",
    });
  };

  const handleBuyNow = async () => {
    if (!selectedProduct) {
      return;
    }

    if (!isUserAuthenticated()) {
      setPageMessage({
        type: "error",
        text: "Please login before checkout.",
      });

      setTimeout(() => {
        window.location.href = "/login";
      }, 700);

      return;
    }

    if (isQuoteRequired) {
      setPageMessage({
        type: "info",
        text: "Quote request flow is not connected yet.",
      });
      return;
    }

    if (!canAddToCart) {
      return;
    }

    const productToBuy = getProductCartPayload({
      product: selectedProduct,
      productPrice,
      selectedColor,
      selectedSize,
      quantity,
    });

    const existingItem = cartItems.find((item) => item.id === productToBuy.id);

    const updatedCart = existingItem
      ? cartItems.map((item) =>
          item.id === productToBuy.id
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + quantity,
              }
            : item
        )
      : [...cartItems, productToBuy];

    setCartItems(updatedCart);
    await saveCustomerCart(updatedCart);

    window.location.href = "/checkout";
  };

  if (isLoading) {
    return (
      <main className="product-details-page">
        <TopHeader />
        <Header activePath="/product-details" />

        <section className="product-details-content">
          <p className="product-details-description">Loading product details...</p>
        </section>

        <Footer />
      </main>
    );
  }

  if (!selectedProduct) {
    return (
      <main className="product-details-page">
        <TopHeader />
        <Header activePath="/product-details" />

        <section className="product-details-content">
          <p className="product-details-description">
            {pageMessage.text || "Product not found."}
          </p>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => {
              window.location.href = "/";
            }}
          >
            Back to Home
          </Button>
        </section>

        <Footer />
      </main>
    );
  }

  return (
    <main className="product-details-page">
      <TopHeader />

      <Header
        activePath="/product-details"
        cartCount={cartItems.length}
        wishlistCount={wishlistItems.length}
      />

      <section className="product-details-content">
        <div className="product-details-breadcrumb">
          <a href="/" className="product-details-breadcrumb__link">
            Home
          </a>
          <span className="product-details-breadcrumb__separator">/</span>
          <span className="product-details-breadcrumb__link">
            {selectedProduct.category || categories.primaryCategory || "Product"}
          </span>
          <span className="product-details-breadcrumb__separator">/</span>
          <span className="product-details-breadcrumb__current">
            {selectedProduct.name}
          </span>
        </div>

        {pageMessage.text && (
          <p className={`auth-form__message auth-form__message--${pageMessage.type}`}>
            {pageMessage.text}
          </p>
        )}

        <section className="product-details-main">
          <div className="product-details-gallery">
            <div className="product-details-thumbs">
              {galleryImages.length === 0 && (
                <div className="product-details-thumb">No Image</div>
              )}

              {galleryImages.map((thumbnail, index) => (
                <button
                  key={`${selectedProduct.id}-${index}`}
                  type="button"
                  className={`product-details-thumb ${
                    selectedImage === thumbnail
                      ? "product-details-thumb--active"
                      : ""
                  }`}
                  onClick={() => setSelectedImage(thumbnail)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={thumbnail}
                    alt={`${selectedProduct.name} thumbnail ${index + 1}`}
                    className="product-details-thumb__image"
                  />
                </button>
              ))}
            </div>

            <div className="product-details-main-image">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={selectedProduct.name}
                  className="product-details-main-image__img"
                />
              ) : (
                <div className="product-details-main-image__img product-details-main-image__img--empty">
                  No Image
                </div>
              )}
            </div>
          </div>

          <div className="product-details-info">
            <h1 className="product-details-title">{selectedProduct.name}</h1>

            <div className="product-details-rating-row">
              <span className="product-details-review">
                SKU: {selectedProduct.sku || "—"}
              </span>
              <span className="product-details-divider">|</span>
              <span className="product-details-stock">{stockLabel}</span>
            </div>

            {shouldShowPrice ? (
              <p className="product-details-price">
                {currencySymbol}
                {Number(productPrice || 0).toFixed(2)}
              </p>
            ) : (
              <p className="product-details-price">{priceVisibility}</p>
            )}

            {selectedProduct.shortDescription && (
              <p className="product-details-description">
                {selectedProduct.shortDescription} 
              </p>
            )}
              <div className="product-details-meta">
                <DetailRow label="Brand" value={selectedProduct.brand} />
                <DetailRow
                  label="Manufacturer Part Number"
                  value={selectedProduct.manufacturerPartNumber}
                />
                <DetailRow label="Vendor" value={selectedProduct.vendor} />
                <DetailRow label="Product Type" value={selectedProduct.productType} />
                <DetailRow
                  label="Category"
                  value={selectedProduct.category || categories.primaryCategory}
                />
                <DetailRow
                  label="Additional Categories"
                  value={
                    Array.isArray(categories.additionalCategories)
                      ? categories.additionalCategories.join(", ")
                      : categories.additionalCategories
                  }
                />
                <DetailRow label="Tags" value={categories.tags} />
                <DetailRow label="MOQ" value={commerce.moq} />
                <DetailRow label="Lead Time" value={commerce.leadTime} />
                <DetailRow
                  label="Inventory Quantity"
                  value={commerce.inventoryQuantity}
                />
                <DetailRow
                  label="Price Visibility"
                  value={commerce.priceVisibility}
                />
                <DetailRow
                  label="Quote Required"
                  value={commerce.quoteRequired}
                />
                <DetailRow
                  label="Allow Request Quote"
                  value={commerce.allowRequestQuote}
                />
              </div>

            {media.productVideoUrl && (
              <div className="product-details-video">
                <h3>Product Video</h3>
                <a
                  href={media.productVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  >
                    Watch Product Video
                   </a>
              </div>
            )}

            <div className="product-details-option-row">
              <span className="product-details-option-label">Colours:</span>

              <button
                type="button"
                className={`product-details-color ${
                  selectedColor === "blue" ? "product-details-color--active" : ""
                }`}
                onClick={() => setSelectedColor("blue")}
                aria-label="Select blue colour"
              />

              <button
                type="button"
                className={`product-details-color ${
                  selectedColor === "red" ? "product-details-color--active" : ""
                }`}
                onClick={() => setSelectedColor("red")}
                aria-label="Select red colour"
              />
            </div>

            <div className="product-details-option-row product-details-size-row">
              <span className="product-details-option-label">Size:</span>

              <div className="product-details-sizes">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`product-details-size ${
                      selectedSize === size ? "product-details-size--active" : ""
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-details-actions">
              <QuantityStepper
                value={quantity}
                onIncrease={handleIncreaseQuantity}
                onDecrease={handleDecreaseQuantity}
              />

              <Button
                type="button"
                variant="primary"
                size="md"
                className="product-details-buy-button"
                onClick={handleBuyNow}
                disabled={!canAddToCart && !isQuoteRequired}
              >
                {isQuoteRequired ? "Request Quote" : "Buy Now"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleAddToCartOnly}
                disabled={!canAddToCart}
              >
                Add To Cart
              </Button>

              <button
                type="button"
                className={`product-details-wishlist ${
                  isWishlisted ? "product-details-wishlist--active" : ""
                }`}
                onClick={handleWishlistToggle}
                disabled={!canWishlist}
                aria-label="Toggle wishlist"
              >
                <img
                src={heartSmallIcon}
                alt=""
                className="product-details-wishlist__icon"
                />
              </button>
            </div>

            {!canAddToCart && !isQuoteRequired && (
              <p className="product-details-description">
                This product is currently not available for cart purchase.
              </p>
            )}

            <div className="product-details-delivery-card">
              <div className="product-details-delivery-item">
                <img
                 src={deliveryIcon}
                 alt=""
                 className="product-details-delivery-icon"
                />

                <div>
                  <h3 className="product-details-delivery-title">
                    Free Delivery
                  </h3>
                  <p className="product-details-delivery-text">
                    Enter your postal code for Delivery Availability
                  </p>
                </div>
              </div>

              <div className="product-details-delivery-divider" />

              <div className="product-details-delivery-item">
                <img
                 src={returnIcon}
                 alt=""
                 className="product-details-delivery-icon"
                />

                <div>
                  <h3 className="product-details-delivery-title">
                    Return Delivery
                  </h3>
                  <p className="product-details-delivery-text">
                    Free 30 Days Delivery Returns. Details
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {visibleSpecifications.length > 0 && (
          <section className="product-details-extra-section">
            <h2>Technical Specifications</h2>

            <div className="product-details-spec-table">
              {visibleSpecifications.map((specification) => (
                <div
                  key={
                    specification.id ||
                    `${specification.attributeName}-${specification.attributeValue}`
                  }
                  className="product-details-spec-row"
                >
                  <strong>
                    {specification.attributeGroup
                      ? `${specification.attributeGroup} - `
                      : ""}
                    {specification.attributeName}
                  </strong>

                  <span>
                    {specification.attributeValue}
                    {specification.unit ? ` ${specification.unit}` : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeDocuments.length > 0 && (
          <section className="product-details-extra-section">
            <h2>Product Documents</h2>

            <div className="product-details-document-list">
              {activeDocuments.map((document) => (
                <a
                key={document.id || document.fileUrl}
                href={document.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="product-details-document-link"
                >
                  <strong>
                    {document.documentTitle || document.documentType}
                  </strong>
                  
                  <span>{document.documentType}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {(related.relatedProducts ||
          related.similarProducts ||
          related.accessories ||
          related.replacementProducts) && (
          <section className="product-details-extra-section">
            <h2>Related Product References</h2>

            <div className="product-details-meta">
              <DetailRow label="Related Products" value={related.relatedProducts} />
              <DetailRow label="Similar Products" value={related.similarProducts} />
              <DetailRow label="Accessories" value={related.accessories} />
              <DetailRow
                label="Replacement Products"
                value={related.replacementProducts}
              />
            </div>
          </section>
        )}

        {(seo.metaTitle ||
          seo.metaDescription ||
          seo.canonicalUrl ||
          seo.ogImage ||
          seo.robots) && (
          <section className="product-details-extra-section">
            <h2>SEO Information</h2>

            <div className="product-details-meta">
              <DetailRow label="Meta Title" value={seo.metaTitle} />
              <DetailRow
                label="Meta Description"
                value={seo.metaDescription}
              />
              <DetailRow label="Canonical URL" value={seo.canonicalUrl} />
              <DetailRow label="Open Graph Image" value={seo.ogImage} />
              <DetailRow label="Robots" value={seo.robots} />
            </div>
          </section>
        )}

        <section className="product-details-related">
          <div className="product-details-related-header">
            <span className="product-details-related-marker" />
            <h2 className="product-details-related-title">Related Item</h2>
          </div>

          {relatedProducts.length === 0 ? (
            <p className="product-details-description">
              No related published products found.
            </p>
          ) : (
            <div className="product-details-related-grid">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  {...relatedProduct}
                  isWishlisted={wishlistItems.some(
                    (wishlistItem) => wishlistItem.id === relatedProduct.id
                  )}
                  onAddToCart={handleRelatedAddToCart}
                  onWishlistToggle={handleRelatedWishlistToggle}
                />
              ))}
            </div>
          )}
        </section>
      </section>

      <Footer />
    </main>
  );
};

export default ProductDetails;