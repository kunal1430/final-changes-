import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
  AdminPagination,
} from "../components/common";

import {
  createMenuItem,
  deleteMenuItem,
  getMenuItems,
  updateMenuItem,
} from "../../api/menuApi";

const menuLocations = ["Header", "Footer", "Sidebar"];
const menuTypes = ["Internal", "External"];
const statusOptions = ["active", "inactive"];

const emptyMenuItemForm = {
  id: "",
  title: "",
  slug: "",
  location: "Header",
  type: "Internal",
  linkUrl: "",
  status: "active",
  sortOrder: 1,
  updatedAt: "",
};

const createSlugFromTitle = (title) => {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const isValidUrl = (url) => {
  if (!url) {
    return true;
  }

  return /^https?:\/\/.+\..+/.test(url);
};

const normalizeMenuItem = (menuItem) => {
  return {
    ...emptyMenuItemForm,
    ...(menuItem || {}),
    id: menuItem?.id || "",
    title: menuItem?.title || "",
    slug: menuItem?.slug || "",
    location: menuItem?.location || "Header",
    type: menuItem?.type || "Internal",
    linkUrl: menuItem?.linkUrl || "",
    status: menuItem?.status || "active",
    sortOrder: Number(menuItem?.sortOrder || 1),
    updatedAt: menuItem?.updatedAt || new Date().toISOString().slice(0, 10),
  };
};

const AdminMenuManager = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState(null);
  const [menuForm, setMenuForm] = useState(emptyMenuItemForm);

  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const loadMenuItems = async () => {
    try {
      setIsLoading(true);

      const response = await getMenuItems({
        limit: 500,
      });

      const nextItems = Array.isArray(response?.items)
        ? response.items.map(normalizeMenuItem)
        : [];

      setMenuItems(nextItems);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load menu items from backend.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMenuItems();
  }, []);

  const filteredMenuItems = useMemo(() => {
    const normalizedSearch = searchValue.toLowerCase();

    return menuItems.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.slug.toLowerCase().includes(normalizedSearch) ||
        item.linkUrl.toLowerCase().includes(normalizedSearch);

      const matchesLocation =
        locationFilter === "all" || item.location === locationFilter;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesLocation && matchesStatus;
    });
  }, [menuItems, searchValue, locationFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingMenuId(null);

    setMenuForm({
      ...emptyMenuItemForm,
      sortOrder: menuItems.length + 1,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    setMessage({ type: "", text: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (menuId) => {
    const selectedItem = menuItems.find((item) => item.id === menuId);

    if (!selectedItem) {
      return;
    }

    setEditingMenuId(menuId);
    setMenuForm(normalizeMenuItem(selectedItem));
    setMessage({ type: "", text: "" });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMenuId(null);
    setMenuForm(emptyMenuItemForm);
  };

const updateMenuField = (fieldName, value) => {
  setMenuForm((currentForm) => ({
    ...currentForm,
    [fieldName]: value,
  }));
};

  const handleTitleChange = (value) => {
    setMenuForm((currentForm) => {
      const shouldAutoGenerateSlug = !currentForm.slug || !editingMenuId;

      return {
        ...currentForm,
        title: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromTitle(value)
          : currentForm.slug,
      };
    });
  };

  const validateMenuItem = () => {
    if (!menuForm.title.trim()) {
      return "Menu title is required.";
    }

    if (!menuForm.slug.trim()) {
      return "Menu slug is required.";
    }

    if (menuForm.type === "External" && !menuForm.linkUrl.trim()) {
      return "External menu items require a URL.";
    }

    if (
      menuForm.type === "External" &&
      menuForm.linkUrl &&
      !isValidUrl(menuForm.linkUrl)
    ) {
      return "External Link URL is invalid. Use http:// or https://.";
    }

    if (Number(menuForm.sortOrder) < 0) {
      return "Sort order must be a non-negative number.";
    }

    return "";
  };

  const buildMenuPayload = () => {
    return {
      title: menuForm.title.trim(),
      slug: menuForm.slug.trim(),
      location: menuForm.location,
      type: menuForm.type,
      linkUrl: menuForm.linkUrl.trim(),
      status: menuForm.status,
      sortOrder: Number(menuForm.sortOrder || 1),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  };

  const handleSaveMenuItem = async (event) => {
    event.preventDefault();

    const validationError = validateMenuItem();

    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    try {
      const payload = buildMenuPayload();

      if (editingMenuId) {
        await updateMenuItem(editingMenuId, payload);
      } else {
        await createMenuItem(payload);
      }

      await loadMenuItems();

      setMessage({
        type: "success",
        text: editingMenuId
          ? "Menu item updated successfully."
          : "Menu item created successfully.",
      });

      closeModal();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save menu item.",
      });
    }
  };

  const handleDeleteMenuItem = async (menuId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this menu item?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteMenuItem(menuId);
      await loadMenuItems();

      setMessage({
        type: "success",
        text: "Menu item deleted successfully.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete menu item.",
      });
    }
  };

  return (
<AdminLayout>
      <AdminPageHeader
        title="Menu Manager"
        subtitle="Build and manage website navigation items with location, status, and ordering."
        breadcrumbs={[{ label: "Menu Manager" }]}
        actionText="Add Menu Item"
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
          searchPlaceholder="Search menu title, slug, or link..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={locationFilter}
            onChange={(event) => setLocationFilter(event.target.value)}
          >
            <option value="all">All locations</option>
            {menuLocations.map((location) => (
              <option key={location} value={location}>
                {location}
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
            title="Loading menu items..."
            description="Please wait while menu items are loaded from backend."
          />
        ) : filteredMenuItems.length === 0 ? (
          <AdminEmptyState
            title="No menu items found"
            description="Use the button below to add your first navigation item."
            actionText="Add Menu Item"
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-menu-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Link</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Sort</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMenuItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.location}</td>
                    <td>
  {item.linkUrl ? (
    <a
      href={item.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {item.linkUrl}
    </a>
  ) : (
    "—"
  )}
</td>
                    <td>{item.type}</td>
                    <td>
                      <AdminStatusBadge status={item.status} />
                    </td>
                    <td>{item.sortOrder}</td>
                    <td>{item.updatedAt}</td>
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(item.id),
                          },
                          {
                            label: "Delete",
                            onClick: () => handleDeleteMenuItem(item.id),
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
          showing={filteredMenuItems.length}
          total={menuItems.length}
          label="menu items"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingMenuId ? "Edit Menu Item" : "Add Menu Item"}
        subtitle="Configure a navigation item, link type, location, and ordering."
        size="md"
        onClose={closeModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeModal}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit" form="admin-menu-form">
              Save Menu Item
            </AdminButton>
          </>
        }
      >
        <form id="admin-menu-form" onSubmit={handleSaveMenuItem}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Title"
              required
              value={menuForm.title}
              onChange={handleTitleChange}
              placeholder="Example: Products"
            />

            <AdminFormField
              label="Slug"
              required
              value={menuForm.slug}
              onChange={(value) => updateMenuField("slug", value)}
              placeholder="products"
            />

            <AdminSelect
              label="Location"
              value={menuForm.location}
              onChange={(value) => updateMenuField("location", value)}
              options={menuLocations}
            />

            <AdminSelect
              label="Link Type"
              value={menuForm.type}
              onChange={(value) => updateMenuField("type", value)}
              options={menuTypes}
            />

            <AdminFormField
              label="Link URL"
              value={menuForm.linkUrl}
              onChange={(value) => updateMenuField("linkUrl", value)}
              placeholder="/products or https://example.com"
            />

            <AdminSelect
              label="Status"
              value={menuForm.status}
              onChange={(value) => updateMenuField("status", value)}
              options={statusOptions}
            />

            <AdminFormField
              label="Sort Order"
              type="number"
              value={menuForm.sortOrder}
              onChange={(value) => updateMenuField("sortOrder", value)}
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminMenuManager;