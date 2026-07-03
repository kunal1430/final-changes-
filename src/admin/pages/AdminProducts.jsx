import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";
import { AdminTableActions, AdminPagination } from "../components/common";

import {
  createProduct,
  deleteProduct,
  duplicateProductPayload,
  getAdminProducts,
  submitProductForApproval,
  updateProduct,
} from "../../api/productApi";

import { getCurrentAdminUser } from "../utils/adminAccess";

const stockStatusLabelMap = {
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
  limited_stock: "Limited Stock",
  made_to_order: "Made To Order",
  contact_for_availability: "Contact for Availability",
};

const normalizeProductForTable = (product) => {
  const media = product?.media || {};
  const categories = product?.categories || {};
  const commerce = product?.commerce || {};

  return {
    id: product?.id,
    image: product?.image || media.mainImage || "",
    name: product?.name || "",
    slug: product?.slug || "",
    sku: product?.sku || "",
    manufacturerPartNumber: product?.manufacturerPartNumber || "",
    brand: product?.brand || "",
    category: product?.category || categories.primaryCategory || "",
    vendor: product?.vendor || "Internal",
    stockStatus:
      product?.stockStatus || commerce.stockStatus || "in_stock",
    productStatus: product?.productStatus || "draft",
    approvalStatus: product?.approvalStatus || "pending",
    lastUpdated:
      product?.lastUpdated ||
      (product?.updatedAt ? product.updatedAt.slice(0, 10) : ""),
    rawProduct: product,
  };
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const currentAdminUser = getCurrentAdminUser();
  const isCompanyUser = currentAdminUser?.role === "Company User";
  const [searchValue, setSearchValue] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getAdminProducts({
        limit: 500,
      });

      const nextProducts = Array.isArray(response?.items)
        ? response.items.map(normalizeProductForTable)
        : [];

      setProducts(nextProducts);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.message ||
          "Unable to load products. Please check backend API.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categoryOptions = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.category).filter(Boolean))
    );
  }, [products]);

  const brandOptions = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.brand).filter(Boolean))
    );
  }, [products]);

  const vendorOptions = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.vendor).filter(Boolean))
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = searchValue.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        product.name.toLowerCase().includes(searchText) ||
        product.sku.toLowerCase().includes(searchText) ||
        product.manufacturerPartNumber.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;

      const matchesBrand =
        brandFilter === "all" || product.brand === brandFilter;

      const matchesVendor =
        vendorFilter === "all" || product.vendor === vendorFilter;

      const matchesProductStatus =
        productStatusFilter === "all" ||
        product.productStatus === productStatusFilter;

      const matchesStockStatus =
        stockStatusFilter === "all" ||
        product.stockStatus === stockStatusFilter;

      const matchesApproval =
        approvalFilter === "all" || product.approvalStatus === approvalFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesVendor &&
        matchesProductStatus &&
        matchesStockStatus &&
        matchesApproval
      );
    });
  }, [
    products,
    searchValue,
    categoryFilter,
    brandFilter,
    vendorFilter,
    productStatusFilter,
    stockStatusFilter,
    approvalFilter,
  ]);

  const handleAddProduct = () => {
    window.location.href = "/admin/products/new";
  };

  const handleEditProduct = (productId) => {
    window.location.href = `/admin/products/${productId}/edit`;
  };

  const handlePreviewProduct = (product) => {
    if (!product?.id) {
      return;
    }

    window.open(`/product-details?id=${product.id}`, "_blank", "noopener");
  };

  const handleDuplicateProduct = async (productId) => {
    const selectedProduct = products.find((product) => product.id === productId);

    if (!selectedProduct?.rawProduct) {
      return;
    }

    try {
      const duplicatedPayload = duplicateProductPayload(selectedProduct.rawProduct);
      await createProduct(duplicatedPayload);

      setMessage({
        type: "success",
        text: "Product duplicated successfully.",
      });

      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to duplicate product.",
      });
    }
  };

  const handleSubmitProduct = async (productId) => {
    try {
      await submitProductForApproval(productId);

      setMessage({
        type: "success",
        text: "Product submitted for approval.",
      });

      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to submit product.",
      });
    }
  };

  const handleDeleteProduct = async (productId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteProduct(productId);

      setMessage({
        type: "success",
        text: "Product deleted successfully.",
      });

      await loadProducts();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete product.",
      });
    }
  };

  const getProductActions = (product) => {
    const actions = [
      {
        label: "Edit",
        onClick: () => handleEditProduct(product.id),
      },
      {
        label: "Preview",
        onClick: () => handlePreviewProduct(product),
      },
      {
        label: "Submit",
        onClick: () => handleSubmitProduct(product.id),
      },
    ];

    if (!isCompanyUser) {
      actions.splice(2, 0, {
        label: "Duplicate",
        onClick: () => handleDuplicateProduct(product.id),
      });

      actions.push({
        label: "Delete",
        onClick: () => handleDeleteProduct(product.id),
      });
    }

    return actions;
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Product Catalog"
        subtitle="Manage products, SKUs, brands, categories, vendors, stock status, approval status, and publishing workflow."
        breadcrumbs={[{ label: "Product Catalog" }]}
        actionText="Add Product"
        onAction={handleAddProduct}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by product name, SKU, or MPN..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={brandFilter}
            onChange={(event) => setBrandFilter(event.target.value)}
          >
            <option value="all">All brands</option>
            {brandOptions.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={vendorFilter}
            onChange={(event) => setVendorFilter(event.target.value)}
          >
            <option value="all">All vendors</option>
            {vendorOptions.map((vendor) => (
              <option key={vendor} value={vendor}>
                {vendor}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={productStatusFilter}
            onChange={(event) => setProductStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="in_review">In Review</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>

          <select
            className="admin-select"
            value={stockStatusFilter}
            onChange={(event) => setStockStatusFilter(event.target.value)}
          >
            <option value="all">All stock</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="limited_stock">Limited Stock</option>
            <option value="made_to_order">Made To Order</option>
            <option value="contact_for_availability">
              Contact for Availability
            </option>
          </select>

          <select
            className="admin-select"
            value={approvalFilter}
            onChange={(event) => setApprovalFilter(event.target.value)}
          >
            <option value="all">All approvals</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading products..."
            description="Please wait while products are loaded from the backend."
          />
        ) : filteredProducts.length === 0 ? (
          <AdminEmptyState
            title="No products found"
            description="Try changing search or filter criteria."
            actionText="Add Product"
            onAction={handleAddProduct}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-products-table">
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" aria-label="Select all products" />
                  </th>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>MPN</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Vendor</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Approval</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${product.name}`}
                      />
                    </td>

                    <td>
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <div className="admin-product-thumb admin-product-thumb--empty">
                          —
                        </div>
                      )}
                    </td>

                    <td>
                      <strong>{product.name}</strong>
                    </td>

                    <td>{product.sku || "—"}</td>
                    <td>{product.manufacturerPartNumber || "—"}</td>
                    <td>{product.brand || "—"}</td>
                    <td>{product.category || "—"}</td>
                    <td>{product.vendor || "—"}</td>

                    <td>
                      <span className="admin-stock-pill">
                        {stockStatusLabelMap[product.stockStatus] ||
                          product.stockStatus ||
                          "—"}
                      </span>
                    </td>

                    <td>
                      <AdminStatusBadge status={product.productStatus} />
                    </td>

                    <td>
                      <AdminStatusBadge status={product.approvalStatus} />
                    </td>

                    <td>{product.lastUpdated || "—"}</td>

                    <td>
                      <AdminTableActions actions={getProductActions(product)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          showing={filteredProducts.length}
          total={products.length}
          label="products"
        />
      </section>
    </AdminLayout>
  );
};

export default AdminProducts;