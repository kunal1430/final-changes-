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
  createCompany,
  deleteCompany,
  getCompanies,
  updateCompany,
} from "../../api/companyApi";

const statusOptions = ["active", "inactive"];

const emptyCompanyForm = {
  id: "",
  name: "",
  slug: "",
  domain: "",
  contactEmail: "",
  status: "active",
  sortOrder: 1,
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

const normalizeCompany = (company) => ({
  ...emptyCompanyForm,
  ...(company || {}),
  id: company?.id || "",
  name: company?.name || "",
  slug: company?.slug || "",
  domain: company?.domain || "",
  contactEmail: company?.contactEmail || "",
  status: company?.status || "active",
  sortOrder: Number(company?.sortOrder || 1),
  updatedAt: company?.updatedAt || new Date().toISOString().slice(0, 10),
});

const buildCompanyPayload = (companyForm) => {
  const normalizedCompany = normalizeCompany({
    ...companyForm,
    updatedAt: new Date().toISOString().slice(0, 10),
  });

  return {
    name: normalizedCompany.name.trim(),
    slug: normalizedCompany.slug.trim(),
    domain: normalizedCompany.domain.trim(),
    contactEmail: normalizedCompany.contactEmail.trim(),
    status: normalizedCompany.status,
    sortOrder: Number(normalizedCompany.sortOrder || 1),
    updatedAt: normalizedCompany.updatedAt,
  };
};

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [companyForm, setCompanyForm] = useState(emptyCompanyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadCompanies = async () => {
    try {
      setIsLoading(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getCompanies({
        limit: 500,
      });

      const nextCompanies = Array.isArray(response?.items)
        ? response.items.map(normalizeCompany)
        : [];

      setCompanies(nextCompanies);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load companies.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const filteredCompanies = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return companies.filter((company) => {
      const matchesSearch =
        !searchText ||
        company.name.toLowerCase().includes(searchText) ||
        company.slug.toLowerCase().includes(searchText) ||
        company.domain.toLowerCase().includes(searchText) ||
        company.contactEmail.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || company.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [companies, searchValue, statusFilter]);

  const openCreateModal = () => {
    setEditingCompanyId(null);

    setCompanyForm({
      ...emptyCompanyForm,
      sortOrder: companies.length + 1,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const openEditModal = (companyId) => {
    const selectedCompany = companies.find((company) => company.id === companyId);

    if (!selectedCompany) {
      return;
    }

    setEditingCompanyId(companyId);
    setCompanyForm(normalizeCompany(selectedCompany));

    setMessage({
      type: "",
      text: "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCompanyId(null);
    setCompanyForm(emptyCompanyForm);
  };

  const updateCompanyField = (fieldName, value) => {
    setCompanyForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const handleNameChange = (value) => {
    setCompanyForm((currentForm) => {
      const shouldAutoGenerateSlug = !currentForm.slug || !editingCompanyId;

      return {
        ...currentForm,
        name: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromName(value)
          : currentForm.slug,
      };
    });
  };

  const validateCompany = () => {
    if (!companyForm.name.trim()) {
      return "Company name is required.";
    }

    if (!companyForm.slug.trim()) {
      return "Company slug is required.";
    }

    if (Number(companyForm.sortOrder) < 0) {
      return "Sort order should be a positive number.";
    }

    return "";
  };

  const handleSaveCompany = async (event) => {
    event.preventDefault();

    const validationError = validateCompany();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    const payload = buildCompanyPayload(companyForm);

    try {
      setIsSaving(true);

      if (editingCompanyId) {
        await updateCompany(editingCompanyId, payload);
      } else {
        await createCompany(payload);
      }

      setMessage({
        type: "success",
        text: editingCompanyId
          ? "Company updated successfully."
          : "Company created successfully.",
      });

      closeModal();
      await loadCompanies();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save company.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCompany = async (companyId) => {
    const shouldDelete = window.confirm("Are you sure you want to delete this company?");

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteCompany(companyId);

      setMessage({
        type: "success",
        text: "Company deleted successfully.",
      });

      await loadCompanies();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete company.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Customer Company Management"
        subtitle="Manage B2B customer accounts, domains, and contact information."
        breadcrumbs={[{ label: "Customer Companies" }]}
        actionText="Add Company"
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
          searchPlaceholder="Search companies..."
          onSearchChange={setSearchValue}
        >
          <AdminSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={["all", ...statusOptions]}
          />
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading companies..."
            description="Please wait while companies are loaded from backend."
          />
        ) : filteredCompanies.length === 0 ? (
          <AdminEmptyState
            title="No companies found"
            description="Create a company to get started."
            actionText="Add Company"
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-entity-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Domain</th>
                  <th>Contact Email</th>
                  <th>Status</th>
                  <th>Sort</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanies.map((company) => (
                  <tr key={company.id}>
                    <td>{company.name}</td>
                    <td>{company.domain}</td>
                    <td>{company.contactEmail}</td>
                    <td>
                      <AdminStatusBadge status={company.status} />
                    </td>
                    <td>{company.sortOrder}</td>
                    <td>{company.updatedAt}</td>
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "Edit",
                            onClick: () => openEditModal(company.id),
                          },
                          {
                            label: "Delete",
                            onClick: () => handleDeleteCompany(company.id),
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
          showing={filteredCompanies.length}
          total={companies.length}
          label="companies"
        />
      </section>

      <AdminModal
        isOpen={isModalOpen}
        title={editingCompanyId ? "Edit company" : "Add company"}
        subtitle="Create or update a company record."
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
              form="admin-company-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save company"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-company-form" onSubmit={handleSaveCompany}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Company Name"
              required
              value={companyForm.name}
              onChange={handleNameChange}
            />

            <AdminFormField
              label="Slug"
              required
              value={companyForm.slug}
              onChange={(value) => updateCompanyField("slug", value)}
            />

            <AdminFormField
              label="Company Domain"
              value={companyForm.domain}
              onChange={(value) => updateCompanyField("domain", value)}
              placeholder="company.example.com"
            />

            <AdminFormField
              label="Contact Email"
              value={companyForm.contactEmail}
              onChange={(value) => updateCompanyField("contactEmail", value)}
            />

            <AdminSelect
              label="Status"
              value={companyForm.status}
              onChange={(value) => updateCompanyField("status", value)}
              options={statusOptions}
            />

            <AdminFormField
              label="Sort Order"
              type="number"
              value={companyForm.sortOrder}
              onChange={(value) => updateCompanyField("sortOrder", value)}
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminCompanies;