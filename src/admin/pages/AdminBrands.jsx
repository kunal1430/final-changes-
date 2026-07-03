import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";
import AdminMediaSelectorModal from "../components/AdminMediaSelectorModal";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
  AdminPagination,
} from "../components/common";

import {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} from "../../api/brandApi";



const statusOptions = ["active", "inactive"];
const yesNoOptions = ["Yes", "No"];



const emptyBrandForm = {
  id: "",
  brandName: "",
  slug: "",
  brandLogo: "",
  brandDescription: "",
  websiteUrl: "",
  contactEmail: "",
  productCount: 0,
  status: "active",
  showOnHomepage: "No",
  sortOrder: 1,
  seo: {
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    ogImage: "",
  },
  updatedAt: "",
};

const createSlugFromName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const isValidEmail = (email) => {
  if (!email) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidUrl = (url) => {
  if (!url) {
    return true;
  }

  return /^https?:\/\/.+\..+/.test(url);
};

const normalizeBrand = (brand) => {
  return {
    ...emptyBrandForm,
    ...(brand || {}),
    id: brand?.id || `brand_${Date.now()}`,
    brandName: brand?.brandName || "",
    slug: brand?.slug || "",
    brandLogo: brand?.brandLogo || "",
    brandDescription: brand?.brandDescription || "",
    websiteUrl: brand?.websiteUrl || "",
    contactEmail: brand?.contactEmail || "",
    productCount: Number(brand?.productCount || 0),
    status: brand?.status || "active",
    showOnHomepage: brand?.showOnHomepage || "No",
    sortOrder: Number(brand?.sortOrder || 1),
    seo: {
      ...emptyBrandForm.seo,
      ...(brand?.seo || {}),
    },
    updatedAt: brand?.updatedAt || new Date().toISOString().slice(0, 10),
  };
};

const AdminBrands = () => {
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [homepageFilter, setHomepageFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState(null);
  const [brandForm, setBrandForm] = useState(emptyBrandForm);

  const [mediaSelectorTarget, setMediaSelectorTarget] = useState(null);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadBrands = async () => {
  try {
    setIsLoading(true);

    const response = await getBrands({
      limit: 500,
    });

    const nextBrands = Array.isArray(response?.items)
      ? response.items.map(normalizeBrand)
      : [];

    setBrands(nextBrands);
  } catch (error) {
    setMessage({
      type: "error",
      text: error.message || "Unable to load brands from backend.",
    });
  } finally {
    setIsLoading(false);
  }
};

useEffect(() => {
  loadBrands();
}, []);

  const filteredBrands = useMemo(() => {
    return brands.filter((brand) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        brand.brandName.toLowerCase().includes(searchText) ||
        brand.slug.toLowerCase().includes(searchText) ||
        brand.contactEmail.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || brand.status === statusFilter;

      const matchesHomepage =
        homepageFilter === "all" || brand.showOnHomepage === homepageFilter;

      return matchesSearch && matchesStatus && matchesHomepage;
    });
  }, [brands, searchValue, statusFilter, homepageFilter]);

  const openCreateModal = () => {
    setEditingBrandId(null);

    setBrandForm({
      ...emptyBrandForm,
      sortOrder: brands.length + 1,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const openEditModal = (brandId) => {
    const selectedBrand = brands.find((brand) => brand.id === brandId);

    if (!selectedBrand) {
      return;
    }

    setEditingBrandId(brandId);
    setBrandForm(normalizeBrand(selectedBrand));

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBrandId(null);
    setBrandForm(emptyBrandForm);
    setMediaSelectorTarget(null);
  };

  const updateBrandField = (fieldName, value) => {
    setBrandForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const updateSeoField = (fieldName, value) => {
    setBrandForm((currentForm) => ({
      ...currentForm,
      seo: {
        ...(currentForm.seo || {}),
        [fieldName]: value,
      },
    }));
  };

  const handleBrandNameChange = (value) => {
    setBrandForm((currentForm) => {
      const shouldAutoGenerateSlug = !currentForm.slug || !editingBrandId;

      return {
        ...currentForm,
        brandName: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromName(value)
          : currentForm.slug,
      };
    });
  };

  const validateBrand = () => {
    if (!brandForm.brandName.trim()) {
      return "Brand name is required.";
    }

    if (!brandForm.slug.trim()) {
      return "Brand slug is required.";
    }

    if (!isValidEmail(brandForm.contactEmail)) {
      return "Contact email is invalid.";
    }

    if (!isValidUrl(brandForm.websiteUrl)) {
      return "Website URL should start with http:// or https://.";
    }

    if (Number(brandForm.sortOrder) < 0) {
      return "Sort order should be a positive number.";
    }

    if ((brandForm.seo?.metaTitle || "").length > 60) {
      return "Meta title should not exceed 60 characters.";
    }

    if ((brandForm.seo?.metaDescription || "").length > 160) {
      return "Meta description should not exceed 160 characters.";
    }

    return "";
  };

const handleSaveBrand = async (event) => {
  event.preventDefault();

  const validationError = validateBrand();

  if (validationError) {
    setMessage({
      type: "error",
      text: validationError,
    });
    return;
  }

  const brandPayload = {
    brandName: brandForm.brandName,
    slug: brandForm.slug,
    brandLogo: brandForm.brandLogo,
    brandDescription: brandForm.brandDescription,
    websiteUrl: brandForm.websiteUrl,
    contactEmail: brandForm.contactEmail,
    status: brandForm.status,
    showOnHomepage: brandForm.showOnHomepage,
    sortOrder: Number(brandForm.sortOrder || 1),
    seo: brandForm.seo || emptyBrandForm.seo,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  try {
    if (editingBrandId) {
      await updateBrand(editingBrandId, brandPayload);
    } else {
      await createBrand(brandPayload);
    }

    await loadBrands();

    setMessage({
      type: "success",
      text: editingBrandId
        ? "Brand updated successfully."
        : "Brand created successfully.",
    });

    closeModal();
  } catch (error) {
    setMessage({
      type: "error",
      text: error.message || "Unable to save brand.",
    });
  }
};

const handleDeleteBrand = async (brandId) => {
  const shouldDelete = window.confirm(
    "Are you sure you want to delete this brand?"
  );

  if (!shouldDelete) {
    return;
  }

  try {
    await deleteBrand(brandId);
    await loadBrands();

    setMessage({
      type: "success",
      text: "Brand deleted successfully.",
    });
  } catch (error) {
    setMessage({
      type: "error",
      text: error.message || "Unable to delete brand.",
    });
  }
};

  const handleViewProducts = (brandName) => {
    alert(`Product filtering by brand "${brandName}" will be connected later.`);
  };

  const handleSelectMedia = (mediaFile) => {
    if (mediaSelectorTarget === "brandLogo") {
      updateBrandField("brandLogo", mediaFile.fileUrl);
    }

    if (mediaSelectorTarget === "ogImage") {
      updateSeoField("ogImage", mediaFile.fileUrl);
    }

    setMediaSelectorTarget(null);
  };

  const renderMediaField = ({ label, value, target, onChange, placeholder }) => {
    return (
      <label className="admin-form-field admin-form-field--wide">
        <span>{label}</span>

        <div className="admin-media-field">
          <input
            type="text"
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
          />

          <AdminButton
            variant="secondary"
            onClick={() => setMediaSelectorTarget(target)}
          >
            Select
          </AdminButton>
        </div>

        {value && (
          <div className="admin-brand-logo-preview">
            <img src={value} alt={label} />
          </div>
        )}
      </label>
    );
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Brand / Manufacturer Manager"
        subtitle="Manage brand profiles, logos, homepage visibility, product counts, status, sort order, and SEO."
        breadcrumbs={[{ label: "Brands" }]}
        actionText="Add Brand"
        onAction={openCreateModal}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by brand name, slug, or contact email..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={homepageFilter}
            onChange={(event) => setHomepageFilter(event.target.value)}
          >
            <option value="all">All homepage visibility</option>
            <option value="Yes">Show on Homepage</option>
            <option value="No">Hidden from Homepage</option>
          </select>
        </AdminToolbar>

        {isLoading ? (
  <AdminEmptyState
    title="Loading brands..."
    description="Please wait while brands are loaded from the backend."
  />
) : filteredBrands.length === 0 ? (
          <AdminEmptyState
            title="No brands found"
            description="Try changing search or filter criteria."
            actionText="Add Brand"
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-brands-table">
              <thead>
                <tr>
                  <th>Brand Logo</th>
                  <th>Brand Name</th>
                  <th>Slug</th>
                  <th>Website URL</th>
                  <th>Product Count</th>
                  <th>Status</th>
                  <th>Homepage</th>
                  <th>Sort Order</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBrands.map((brand) => (
                  <tr key={brand.id}>
                    <td>
                      {brand.brandLogo ? (
                        <img
                          src={brand.brandLogo}
                          alt={brand.brandName}
                          className="admin-brand-thumb"
                        />
                      ) : (
                        <div className="admin-brand-thumb admin-brand-thumb--empty">
                          —
                        </div>
                      )}
                    </td>

                    <td>
                      <strong>{brand.brandName}</strong>
                    </td>

                    <td>{brand.slug}</td>

                    <td>
                      {brand.websiteUrl ? (
                        <a
                          href={brand.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Visit
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>{brand.productCount}</td>

                    <td>
                      <AdminStatusBadge status={brand.status} />
                    </td>

                    <td>{brand.showOnHomepage}</td>
                    <td>{brand.sortOrder}</td>
                    <td>{brand.updatedAt}</td>

                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(brand.id),
                          },
                          {
                            label: "View Products",
                            onClick: () => handleViewProducts(brand.brandName),
                          },
                          {
                            label: "Delete",
                            onClick: () => handleDeleteBrand(brand.id),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          showing={filteredBrands.length}
          total={brands.length}
          label="brands"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingBrandId ? "Edit Brand" : "Add Brand"}
        subtitle="Configure brand profile, logo, visibility, contact details, sorting, and SEO."
        size="lg"
        onClose={closeModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeModal}>
              Cancel
            </AdminButton>

            <AdminButton variant="primary" type="submit" form="admin-brand-form">
              Save Brand
            </AdminButton>
          </>
        }
      >
        <form id="admin-brand-form" onSubmit={handleSaveBrand}>
          <div className="admin-form-section">
            <h2>Brand Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Brand Name"
                required
                value={brandForm.brandName}
                onChange={handleBrandNameChange}
                placeholder="Example: Molex"
              />

              <AdminFormField
                label="Slug"
                required
                value={brandForm.slug}
                onChange={(value) => updateBrandField("slug", value)}
                placeholder="molex"
              />

              {renderMediaField({
                label: "Brand Logo",
                value: brandForm.brandLogo,
                target: "brandLogo",
                placeholder: "Select or paste brand logo URL",
                onChange: (value) => updateBrandField("brandLogo", value),
              })}

              <AdminFormField
                label="Brand Description"
                type="textarea"
                className="admin-form-field--wide"
                value={brandForm.brandDescription}
                onChange={(value) =>
                  updateBrandField("brandDescription", value)
                }
                placeholder="Short description about this brand"
              />

              <AdminFormField
                label="Website URL"
                value={brandForm.websiteUrl}
                onChange={(value) => updateBrandField("websiteUrl", value)}
                placeholder="https://example.com"
              />

              <AdminFormField
                label="Contact Email"
                type="email"
                value={brandForm.contactEmail}
                onChange={(value) => updateBrandField("contactEmail", value)}
                placeholder="contact@example.com"
              />

              <AdminFormField
                label="Show on Homepage"
                type="select"
                value={brandForm.showOnHomepage}
                onChange={(value) => updateBrandField("showOnHomepage", value)}
                options={yesNoOptions}
              />

              <AdminFormField
                label="Sort Order"
                type="number"
                value={brandForm.sortOrder}
                onChange={(value) => updateBrandField("sortOrder", value)}
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>SEO Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Meta Title"
                value={brandForm.seo?.metaTitle || ""}
                onChange={(value) => updateSeoField("metaTitle", value)}
                helperText={`${
                  (brandForm.seo?.metaTitle || "").length
                }/60 recommended`}
                placeholder="Recommended max 60 characters"
              />

              <AdminFormField
                label="Meta Description"
                type="textarea"
                className="admin-form-field--wide"
                value={brandForm.seo?.metaDescription || ""}
                onChange={(value) => updateSeoField("metaDescription", value)}
                helperText={`${
                  (brandForm.seo?.metaDescription || "").length
                }/160 recommended`}
                placeholder="Recommended max 160 characters"
              />

              <AdminFormField
                label="Canonical URL"
                value={brandForm.seo?.canonicalUrl || ""}
                onChange={(value) => updateSeoField("canonicalUrl", value)}
                placeholder="/brands/molex"
              />

              {renderMediaField({
                label: "Open Graph Image",
                value: brandForm.seo?.ogImage || "",
                target: "ogImage",
                placeholder: "Select or paste image URL",
                onChange: (value) => updateSeoField("ogImage", value),
              })}
            </div>
          </div>
        </form>
      </AdminModal>

      <AdminMediaSelectorModal
        isOpen={Boolean(mediaSelectorTarget)}
        selectedUrl={
          mediaSelectorTarget === "brandLogo"
            ? brandForm.brandLogo
            : brandForm.seo?.ogImage || ""
        }
        onSelect={handleSelectMedia}
        onClose={() => setMediaSelectorTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminBrands;