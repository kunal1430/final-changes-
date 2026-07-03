import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";

import {
  AdminButton,
  AdminFormField,
  AdminModal,
  AdminPagination,
  AdminSelect,
  AdminTableActions,
} from "../components/common";

import {
  createFormSubmission,
  deleteFormSubmission,
  getFormSubmissions,
  updateFormSubmission,
} from "../../api/formSubmissionApi";

const submissionStatusOptions = ["new", "reviewed", "closed"];

const emptySubmissionForm = {
  id: "",
  formName: "Contact Form",
  submittedBy: "",
  email: "",
  phone: "",
  message: "",
  status: "new",
  submittedAt: "",
};

const normalizeSubmission = (submission) => ({
  ...emptySubmissionForm,
  ...(submission || {}),
  id: submission?.id || "",
  formName: submission?.formName || "Contact Form",
  submittedBy: submission?.submittedBy || "",
  email: submission?.email || "",
  phone: submission?.phone || "",
  message: submission?.message || "",
  status: submission?.status || "new",
  submittedAt: submission?.submittedAt || new Date().toISOString().slice(0, 10),
});

const AdminFormSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingSubmissionId, setEditingSubmissionId] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [submissionForm, setSubmissionForm] = useState(emptySubmissionForm);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadSubmissions = async () => {
    try {
      setIsLoading(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getFormSubmissions({
        limit: 500,
      });

      const nextSubmissions = Array.isArray(response?.items)
        ? response.items.map(normalizeSubmission)
        : [];

      setSubmissions(nextSubmissions);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load form submissions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const filteredSubmissions = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();

    return submissions.filter((submission) => {
      const matchesSearch =
        !searchText ||
        submission.formName.toLowerCase().includes(searchText) ||
        submission.submittedBy.toLowerCase().includes(searchText) ||
        submission.email.toLowerCase().includes(searchText) ||
        submission.phone.toLowerCase().includes(searchText) ||
        submission.message.toLowerCase().includes(searchText) ||
        submission.status.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || submission.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [submissions, searchValue, statusFilter]);

  const openCreateModal = () => {
    setEditingSubmissionId(null);
    setSubmissionForm({
      ...emptySubmissionForm,
      submittedAt: new Date().toISOString().slice(0, 10),
    });
    setIsEditModalOpen(true);
  };

  const openEditModal = (submission) => {
    setEditingSubmissionId(submission.id);
    setSubmissionForm(normalizeSubmission(submission));
    setIsEditModalOpen(true);
  };

  const openViewModal = (submission) => {
    setSelectedSubmission(normalizeSubmission(submission));
    setIsViewModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingSubmissionId(null);
    setSubmissionForm(emptySubmissionForm);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedSubmission(null);
  };

  const updateSubmissionField = (fieldName, value) => {
    setSubmissionForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const validateSubmission = () => {
    if (!submissionForm.formName.trim()) {
      return "Form name is required.";
    }

    if (!submissionForm.submittedBy.trim()) {
      return "Submitted by is required.";
    }

    if (!submissionForm.email.trim()) {
      return "Email is required.";
    }

    return "";
  };

  const handleSaveSubmission = async (event) => {
    event.preventDefault();

    const validationError = validateSubmission();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    try {
      setIsSaving(true);

      if (editingSubmissionId) {
        await updateFormSubmission(editingSubmissionId, {status: submissionForm.status,
        });

      } else {
        await createFormSubmission({
          formName: submissionForm.formName,
          submittedBy: submissionForm.submittedBy,
          email: submissionForm.email,
          phone: submissionForm.phone,
          message: submissionForm.message,
          status: submissionForm.status,
          submittedAt:
            submissionForm.submittedAt || new Date().toISOString().slice(0, 10),
        });
      }

      setMessage({
        type: "success",
        text: editingSubmissionId
          ? "Submission updated successfully."
          : "Submission created successfully.",
      });

      closeEditModal();
      await loadSubmissions();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save submission.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSubmission = async (submissionId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this submission?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteFormSubmission(submissionId);

      setMessage({
        type: "success",
        text: "Submission deleted successfully.",
      });

      await loadSubmissions();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete submission.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Form Submissions"
        subtitle="Track inbound form entries and submission statuses."
        breadcrumbs={[{ label: "Form Submissions" }]}
        actionText="Add Submission"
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
          searchPlaceholder="Search submissions..."
          onSearchChange={setSearchValue}
        >
          <AdminSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={["all", ...submissionStatusOptions]}
          />
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading submissions..."
            description="Please wait while form submissions are loaded."
          />
        ) : filteredSubmissions.length === 0 ? (
          <AdminEmptyState
            title="No submissions found"
            description="Form submissions will appear here."
            actionText="Add Submission"
            onAction={openCreateModal}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table admin-entity-table">
              <thead>
                <tr>
                  <th>Form Name</th>
                  <th>Submitted By</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>{submission.formName}</td>
                    <td>{submission.submittedBy}</td>
                    <td>{submission.email}</td>
                    <td>
                      <AdminStatusBadge status={submission.status} />
                    </td>
                    <td>{submission.submittedAt}</td>
                    <td>
                      <AdminTableActions
                        actions={[
                          {
                            label: "View",
                            onClick: () => openViewModal(submission),
                          },
                          {
                            label: "Edit",
                            onClick: () => openEditModal(submission),
                          },
                          {
                            label: "Delete",
                            onClick: () =>
                              handleDeleteSubmission(submission.id),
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
          showing={filteredSubmissions.length}
          total={submissions.length}
          label="submissions"
        />
      </section>

      <AdminModal
        isOpen={isViewModalOpen}
        title="View submission"
        subtitle="Full details submitted by the visitor."
        size="lg"
        onClose={closeViewModal}
        footer={
          <AdminButton variant="secondary" onClick={closeViewModal}>
            Close
          </AdminButton>
        }
      >
        {selectedSubmission && (
          <div className="admin-form-grid">
            <AdminFormField
              label="Form Name"
              required
              value={selectedSubmission.formName}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Submitted By"
              required
              value={selectedSubmission.submittedBy}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Email"
              required
              value={selectedSubmission.email}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Phone"
              value={selectedSubmission.phone}
              onChange={() => {}}
              disabled
            />

            <AdminSelect
              label="Status"
              value={selectedSubmission.status}
              onChange={() => {}}
              options={submissionStatusOptions}
              disabled
            />

            <AdminFormField
              label="Submitted"
              value={selectedSubmission.submittedAt}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Message"
              className="admin-form-field--wide"
              type="textarea"
              value={selectedSubmission.message}
              onChange={() => {}}
              disabled
            />
          </div>
        )}
      </AdminModal>

      <AdminModal
        isOpen={isEditModalOpen}
        title={editingSubmissionId ? "Edit submission" : "Add submission"}
        subtitle="Create or update a submission record."
        size="lg"
        onClose={closeEditModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeEditModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-submission-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save submission"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-submission-form" onSubmit={handleSaveSubmission}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Form Name"
              value={submissionForm.formName}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Submitted By"
              value={submissionForm.submittedBy}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Email"
              value={submissionForm.email}
              onChange={() => {}}
              disabled
            />

            <AdminFormField
              label="Phone"
              value={submissionForm.phone}
              onChange={() => {}}
              disabled
            />

            <AdminSelect
              label="Status"
              value={submissionForm.status}
              onChange={(value) => updateSubmissionField("status", value)}
              options={submissionStatusOptions}
            />

            <AdminFormField
              label="Message"
              className="admin-form-field--wide"
              type="textarea"
              value={submissionForm.message}
              onChange={() => {}}
              disabled
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminFormSubmissions;