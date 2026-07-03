import { useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "./AdminPageHeader";
import AdminToolbar from "./AdminToolbar";
import AdminStatusBadge from "./AdminStatusBadge";
import AdminEmptyState from "./AdminEmptyState";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
  AdminPagination,
} from "./common";

import { readAdminStorage, writeAdminStorage } from "../utils/adminStorage";

const AdminEntityPage = ({
  storageKey,
  pageTitle,
  subtitle,
  breadcrumbs,
  actionText,
  defaultItems,
  recordLabel = "item",
  recordLabelPlural = "items",
  fields = [],
  tableColumns = [],
  filterFields = [],
  searchFields = [],
  validateItem,
  normalizeItem,
  pageSize = 50,
  badgeStatusField = "status",
}) => {
  const [items, setItems] = useState(() => {
    return readAdminStorage(storageKey, defaultItems, normalizeItem);
  });

  const [searchValue, setSearchValue] = useState("");
  const [filterValues, setFilterValues] = useState(
    filterFields.reduce((acc, field) => {
      acc[field.name] = "all";
      return acc;
    }, {})
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [itemForm, setItemForm] = useState(() => normalizeItem({}));
  const [message, setMessage] = useState({ type: "", text: "" });

  const filteredItems = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !searchText ||
        searchFields.some((field) =>
          String(item[field] ?? "").toLowerCase().includes(searchText)
        );

      const matchesFilters = filterFields.every((field) => {
        const value = filterValues[field.name];
        return value === "all" || item[field.name] === value;
      });

      return matchesSearch && matchesFilters;
    });
  }, [items, searchValue, filterValues, searchFields, filterFields]);

  const openCreateModal = () => {
    setEditingId(null);
    setItemForm(normalizeItem({}));
    setMessage({ type: "", text: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (itemId) => {
    const selectedItem = items.find((item) => item.id === itemId);
    if (!selectedItem) {
      return;
    }

    setEditingId(itemId);
    setItemForm(normalizeItem(selectedItem));
    setMessage({ type: "", text: "" });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setItemForm(normalizeItem({}));
  };

  const updateField = (name, value) => {
    setItemForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    const validationError = validateItem
      ? validateItem(itemForm)
      : fields.reduce((error, field) => {
          if (error) {
            return error;
          }

          if (field.required && !String(itemForm[field.name] ?? "").trim()) {
            return `${field.label} is required.`;
          }

          return "";
        }, "");

    if (validationError) {
      setMessage({ type: "error", text: validationError });
      return;
    }

    const normalized = normalizeItem(itemForm);
    const exists = items.some((item) => item.id === normalized.id);
    const updatedItems = exists
      ? items.map((item) => (item.id === normalized.id ? normalized : item))
      : [normalized, ...items];

    setItems(updatedItems);
    writeAdminStorage(storageKey, updatedItems);

    setMessage({
      type: "success",
      text: editingId
        ? `${recordLabel} updated successfully.`
        : `${recordLabel} created successfully.`,
    });

    closeModal();
  };

  const handleDelete = (itemId) => {
    const confirmed = window.confirm(`Delete this ${recordLabel}?`);
    if (!confirmed) {
      return;
    }

    const updatedItems = items.filter((item) => item.id !== itemId);
    setItems(updatedItems);
    writeAdminStorage(storageKey, updatedItems);
    setMessage({ type: "success", text: `${recordLabel} deleted successfully.` });
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title={pageTitle}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
        actionText={actionText}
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
          searchPlaceholder={`Search ${recordLabelPlural}...`}
          onSearchChange={setSearchValue}
        >
          {filterFields.map((filter) => (
            <AdminSelect
              key={filter.name}
              label={filter.label}
              value={filterValues[filter.name]}
              onChange={(value) =>
                setFilterValues((current) => ({ ...current, [filter.name]: value }))
              }
              options={["all", ...(filter.options || [])]}
            />
          ))}
        </AdminToolbar>

        {filteredItems.length === 0 ? (
          <AdminEmptyState
            title={`No ${recordLabelPlural} found`}
            description={`Create a ${recordLabel} to get started.`}
            actionText={actionText}
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-entity-table">
              <thead>
                <tr>
                  {tableColumns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    {tableColumns.map((column) => (
                      <td key={column.key}>
                        {column.render
                          ? column.render(item)
                          : String(item[column.key] ?? "")}
                      </td>
                    ))}
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(item.id),
                          },
                          {
                            label: "Delete",
                            onClick: () => handleDelete(item.id),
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
          showing={filteredItems.length}
          total={items.length}
          label={recordLabelPlural}
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingId ? `Edit ${recordLabel}` : `Add ${recordLabel}`}
        subtitle={`Create or update a ${recordLabel} record.`}
        size="lg"
        onClose={closeModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeModal}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit" form="admin-entity-form">
              Save {recordLabel}
            </AdminButton>
          </>
        }
      >
        <form id="admin-entity-form" onSubmit={handleSave}>
          <div className="admin-form-grid">
            {fields.map((field) => {
              if (field.type === "select") {
                return (
                  <AdminSelect
                    key={field.name}
                    label={field.label}
                    value={itemForm[field.name] ?? field.defaultValue ?? ""}
                    onChange={(value) => updateField(field.name, value)}
                    options={field.options || []}
                    required={field.required}
                  />
                );
              }

              return (
                <AdminFormField
                  key={field.name}
                  label={field.label}
                  type={field.type}
                  value={itemForm[field.name] ?? field.defaultValue ?? ""}
                  onChange={(value) => updateField(field.name, value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  helperText={field.helperText}
                  rows={field.rows}
                />
              );
            })}
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminEntityPage;
