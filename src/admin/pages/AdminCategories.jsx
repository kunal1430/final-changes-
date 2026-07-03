import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";
import AdminMediaSelectorModal from "../components/AdminMediaSelectorModal";
import { getCurrentAdminUser } from "../utils/adminAccess";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
  AdminPagination,
} from "../components/common";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../../api/categoryApi";

const statusOptions = ["active", "inactive"];
const yesNoOptions = ["Yes", "No"];

const emptyCategoryForm = {
  id: "",
  name: "",
  slug: "",
  parentCategory: "",
  image: "",
  icon: "",
  shortDescription: "",
  longDescription: "",
  productCount: 0,
  sortOrder: 1,
  showInMenu: "Yes",
  showOnHomepage: "No",
  status: "active",
  seo: {
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    ogImage: "",
  },
  updatedAt: "",
};

const createSlugFromName = (name) => {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const normalizeCategory = (category) => {
  return {
    ...emptyCategoryForm,
    ...(category || {}),
    id: category?.id || "",
    name: category?.name || "",
    slug: category?.slug || "",
    parentCategory: category?.parentCategory || "",
    image: category?.image || "",
    icon: category?.icon || "",
    shortDescription: category?.shortDescription || "",
    longDescription: category?.longDescription || "",
    productCount: Number(category?.productCount || 0),
    sortOrder: Number(category?.sortOrder || 1),
    showInMenu: category?.showInMenu || "Yes",
    showOnHomepage: category?.showOnHomepage || "No",
    status: category?.status || "active",
    seo: {
      ...emptyCategoryForm.seo,
      ...(category?.seo || {}),
    },
    updatedAt: category?.updatedAt || new Date().toISOString().slice(0, 10),
  };
};

const buildCategoryPayload = (categoryForm) => {
  const normalizedCategory = normalizeCategory({
    ...categoryForm,
    updatedAt: new Date().toISOString().slice(0, 10),
  });

  return {
    name: normalizedCategory.name,
    slug: normalizedCategory.slug,
    parentCategory: normalizedCategory.parentCategory,
    image: normalizedCategory.image,
    icon: normalizedCategory.icon,
    shortDescription: normalizedCategory.shortDescription,
    longDescription: normalizedCategory.longDescription,
    productCount: Number(normalizedCategory.productCount || 0),
    sortOrder: Number(normalizedCategory.sortOrder || 1),
    showInMenu: normalizedCategory.showInMenu,
    showOnHomepage: normalizedCategory.showOnHomepage,
    status: normalizedCategory.status,
    seo: normalizedCategory.seo,
    updatedAt: normalizedCategory.updatedAt,
  };
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const currentAdminUser = getCurrentAdminUser();
  const isCompanyUser = currentAdminUser?.role === "Company User";
  const [searchValue, setSearchValue] = useState("");
  const [parentFilter, setParentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [mediaSelectorTarget, setMediaSelectorTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadCategories = async () => {
    try {
      setIsLoading(true);

      const response = await getCategories({
        limit: 500,
      });

      const nextCategories = Array.isArray(response?.items)
        ? response.items.map(normalizeCategory)
        : [];

      setCategories(nextCategories);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load categories.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const parentCategoryOptions = useMemo(() => {
    return categories.filter((category) => !category.parentCategory);
  }, [categories]);

  const parentCategorySelectOptions = useMemo(() => {
    return [
      {
        value: "",
        label: "No parent category",
      },
      ...categories
        .filter((category) => category.id !== categoryForm.id)
        .map((category) => ({
          value: category.name,
          label: category.name,
        })),
    ];
  }, [categories, categoryForm.id]);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        category.name.toLowerCase().includes(searchText) ||
        category.slug.toLowerCase().includes(searchText);

      const matchesParent =
        parentFilter === "all" || category.parentCategory === parentFilter;

      const matchesStatus =
        statusFilter === "all" || category.status === statusFilter;

      return matchesSearch && matchesParent && matchesStatus;
    });
  }, [categories, searchValue, parentFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingCategoryId(null);
    setCategoryForm({
      ...emptyCategoryForm,
      updatedAt: new Date().toISOString().slice(0, 10),
      sortOrder: categories.length + 1,
    });
    setMessage({
      type: "",
      text: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (categoryId) => {
    const selectedCategory = categories.find(
      (category) => category.id === categoryId
    );

    if (!selectedCategory) {
      return;
    }

    setEditingCategoryId(categoryId);
    setCategoryForm(normalizeCategory(selectedCategory));
    setMessage({
      type: "",
      text: "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm);
    setMediaSelectorTarget(null);
  };

  const updateCategoryField = (fieldName, value) => {
    setCategoryForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const updateSeoField = (fieldName, value) => {
    setCategoryForm((currentForm) => ({
      ...currentForm,
      seo: {
        ...(currentForm.seo || {}),
        [fieldName]: value,
      },
    }));
  };

  const handleNameChange = (value) => {
    setCategoryForm((currentForm) => {
      const shouldAutoGenerateSlug = !currentForm.slug || !editingCategoryId;

      return {
        ...currentForm,
        name: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromName(value)
          : currentForm.slug,
      };
    });
  };

  const validateCategory = () => {
    if (!categoryForm.name.trim()) {
      return "Category name is required.";
    }

    if (!categoryForm.slug.trim()) {
      return "Category slug is required.";
    }

    if (Number(categoryForm.sortOrder) < 0) {
      return "Sort order should be a positive number.";
    }

    if ((categoryForm.seo?.metaTitle || "").length > 60) {
      return "Meta title should not exceed 60 characters.";
    }

    if ((categoryForm.seo?.metaDescription || "").length > 160) {
      return "Meta description should not exceed 160 characters.";
    }

    return "";
  };

  const handleSaveCategory = async (event) => {
    event.preventDefault();

    const validationError = validateCategory();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      return;
    }

    const payload = buildCategoryPayload(categoryForm);

    try {
      setIsSaving(true);

      if (editingCategoryId) {
        await updateCategory(editingCategoryId, payload);
      } else {
        await createCategory(payload);
      }

      setMessage({
        type: "success",
        text: editingCategoryId
          ? "Category updated successfully."
          : "Category created successfully.",
      });

      closeModal();
      await loadCategories();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save category.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteCategory(categoryId);

      setMessage({
        type: "success",
        text: "Category deleted successfully.",
      });

      await loadCategories();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete category.",
      });
    }
  };

  const handleSelectMedia = (mediaFile) => {
    if (!mediaSelectorTarget) {
      return;
    }

    if (mediaSelectorTarget === "image") {
      updateCategoryField("image", mediaFile.fileUrl);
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
          <div className="admin-media-field-preview">
            {value}
          </div>
        )}
      </label>
    );
  };

  return (
    <AdminLayout>
     <AdminPageHeader
      title="Product Categories"
      subtitle="Manage category hierarchy, images, descriptions, SEO, status, homepage/menu visibility, and sort order."
      breadcrumbs={[{ label: "Product Categories" }]}
      actionText={isCompanyUser ? "" : "Add Category"}
      onAction={isCompanyUser ? undefined : openCreateModal}
    />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by category name or slug..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={parentFilter}
            onChange={(event) => setParentFilter(event.target.value)}
          >
            <option value="all">All parent categories</option>
            <option value="">No parent</option>
            {parentCategoryOptions.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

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
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading categories..."
            description="Please wait while categories are loaded from backend."
          />
        ) : filteredCategories.length === 0 ? (
          <AdminEmptyState
            title="No categories found"
            description="Try changing search or filter criteria."
            actionText={isCompanyUser ? "" : "Add Category"}
            onAction={isCompanyUser ? undefined : openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-categories-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Category Name</th>
                  <th>Slug</th>
                  <th>Parent Category</th>
                  <th>Product Count</th>
                  <th>Status</th>
                  <th>Sort Order</th>
                  <th>Show in Menu</th>
                  <th>Homepage</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      {category.image ? (
                        <img
                          src = {category.image}
                          alt={category.image}
                          className="admin-category-thumb"
                        />
                      ) : (
                        <div className="admin-category-thumb admin-category-thumb--empty">
                          —
                        </div>
                      )}
                    </td>

                    <td>
                      <strong>{category.name}</strong>
                    </td>

                    <td>{category.slug}</td>
                    <td>{category.parentCategory || "—"}</td>
                    <td>{category.productCount}</td>

                    <td>
                      <AdminStatusBadge status={category.status} />
                    </td>

                    <td>{category.sortOrder}</td>
                    <td>{category.showInMenu}</td>
                    <td>{category.showOnHomepage}</td>
                    <td>{category.updatedAt}</td>

                    <td>
                      <AdminTableActions
                        actions={
                          isCompanyUser
                            ? []
                            : [
                                {
                                  label: "Edit",
                                  onClick: () => openEditModal(category.id),
                                },
                                {
                                  label: "Delete",
                                  onClick: () => handleDeleteCategory(category.id),
                                },
                                {
                                  label: "Reorder",
                                  onClick: () =>
                                    alert("Reorder will be implemented later."),
                                },
                              ]
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          showing={filteredCategories.length}
          total={categories.length}
          label="categories"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingCategoryId ? "Edit Category" : "Add Category"}
        subtitle="Configure category details, hierarchy, visibility, media, and SEO."
        size="lg"
        onClose={closeModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-category-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Category"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-category-form" onSubmit={handleSaveCategory}>
          <div className="admin-form-section">
            <h2>Basic Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Category Name"
                required
                value={categoryForm.name}
                onChange={handleNameChange}
                placeholder="Example: Connectors"
              />

              <AdminFormField
                label="Slug"
                required
                value={categoryForm.slug}
                onChange={(value) => updateCategoryField("slug", value)}
                placeholder="connectors"
              />

              <AdminSelect
                label="Parent Category"
                value={categoryForm.parentCategory}
                onChange={(value) =>
                  updateCategoryField("parentCategory", value)
                }
                options={parentCategorySelectOptions}
              />

              <AdminSelect
                label="Status"
                value={categoryForm.status}
                onChange={(value) => updateCategoryField("status", value)}
                options={statusOptions}
              />

              {renderMediaField({
                label: "Category Image",
                value: categoryForm.image,
                target: "image",
                placeholder: "Select or paste image URL",
                onChange: (value) => updateCategoryField("image", value),
              })}

              <AdminFormField
                label="Category Icon"
                value={categoryForm.icon}
                onChange={(value) => updateCategoryField("icon", value)}
                placeholder="Optional icon URL or class"
              />

              <AdminFormField
                label="Sort Order"
                type="number"
                value={categoryForm.sortOrder}
                onChange={(value) => updateCategoryField("sortOrder", value)}
              />

              <AdminSelect
                label="Show in Menu"
                value={categoryForm.showInMenu}
                onChange={(value) => updateCategoryField("showInMenu", value)}
                options={yesNoOptions}
              />

              <AdminSelect
                label="Show on Homepage"
                value={categoryForm.showOnHomepage}
                onChange={(value) =>
                  updateCategoryField("showOnHomepage", value)
                }
                options={yesNoOptions}
              />

              <AdminFormField
                label="Short Description"
                type="textarea"
                className="admin-form-field--wide"
                value={categoryForm.shortDescription}
                onChange={(value) =>
                  updateCategoryField("shortDescription", value)
                }
                placeholder="Short category description"
              />

              <AdminFormField
                label="Long Description"
                type="textarea"
                className="admin-form-field--wide"
                value={categoryForm.longDescription}
                onChange={(value) =>
                  updateCategoryField("longDescription", value)
                }
                placeholder="Long category description"
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>SEO Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Meta Title"
                value={categoryForm.seo?.metaTitle || ""}
                onChange={(value) => updateSeoField("metaTitle", value)}
                helperText={`${
                  (categoryForm.seo?.metaTitle || "").length
                }/60 recommended`}
                placeholder="Recommended max 60 characters"
              />

              <AdminFormField
                label="Meta Description"
                type="textarea"
                className="admin-form-field--wide"
                value={categoryForm.seo?.metaDescription || ""}
                onChange={(value) => updateSeoField("metaDescription", value)}
                helperText={`${
                  (categoryForm.seo?.metaDescription || "").length
                }/160 recommended`}
                placeholder="Recommended max 160 characters"
              />

              <AdminFormField
                label="Canonical URL"
                value={categoryForm.seo?.canonicalUrl || ""}
                onChange={(value) => updateSeoField("canonicalUrl", value)}
                placeholder="/categories/connectors"
              />

              {renderMediaField({
                label: "Open Graph Image",
                value: categoryForm.seo?.ogImage || "",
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
          mediaSelectorTarget === "image"
            ? categoryForm.image
            : categoryForm.seo?.ogImage || ""
        }
        onSelect={handleSelectMedia}
        onClose={() => setMediaSelectorTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminCategories;