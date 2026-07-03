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
  readAdminStorage,
  writeAdminStorage,
} from "../utils/adminStorage";

import {
  approveApprovalRequest,
  getApprovalRequests,
  rejectApprovalRequest,
  requestChangesApprovalRequest,
} from "../../api/approvalApi";

const ADMIN_APPROVAL_WORKFLOWS_KEY = "exclusive_admin_approval_workflows";
const ADMIN_APPROVAL_REQUESTS_KEY = "exclusive_admin_approval_requests";

const workflowModuleOptions = [
  "page",
  "product",
  "rfq",
  "order",
  "vendor_product",
  "price_change",
];

const workflowStatusOptions = ["active", "inactive"];

const requestStatusOptions = [
  "pending",
  "approved",
  "rejected",
  "changes_requested",
  "cancelled",
];

const roleOptions = [
  "Super Admin",
  "Admin",
  "Content Editor",
  "Content Reviewer",
  "Product Manager",
  "Sales Manager",
];

const mockWorkflows = [
  {
    id: "workflow_001",
    name: "Page Publishing Workflow",
    module: "page",
    description: "Content review and publishing approval for CMS pages.",
    numberOfStages: 2,
    status: "active",
    lastUpdated: "2026-06-03",
    stages: [
      {
        id: "stage_001",
        stageName: "Content Review",
        stageOrder: 1,
        approverRole: "Content Reviewer",
        required: "Yes",
      },
      {
        id: "stage_002",
        stageName: "Final Publish Approval",
        stageOrder: 2,
        approverRole: "Super Admin",
        required: "Yes",
      },
    ],
  },
  {
    id: "workflow_002",
    name: "Product Publishing Workflow",
    module: "product",
    description: "Product data review before product publishing.",
    numberOfStages: 2,
    status: "active",
    lastUpdated: "2026-06-04",
    stages: [
      {
        id: "stage_003",
        stageName: "Product Review",
        stageOrder: 1,
        approverRole: "Product Manager",
        required: "Yes",
      },
      {
        id: "stage_004",
        stageName: "Business Approval",
        stageOrder: 2,
        approverRole: "Admin",
        required: "Yes",
      },
    ],
  },
];

const mockRequests = [
  {
    id: "request_001",
    module: "page",
    entityName: "About Us",
    entityId: "page_002",
    submittedBy: "Content Editor",
    submittedDate: "2026-06-05",
    currentStage: "Content Review",
    assignedApprover: "Content Reviewer",
    status: "pending",
    comments: [
      {
        id: "comment_001",
        by: "Content Editor",
        text: "Page is ready for review.",
        date: "2026-06-05",
      },
    ],
  },
  {
    id: "request_002",
    module: "product",
    entityName: "IPS LCD Gaming Monitor",
    entityId: "product_003",
    submittedBy: "Product Manager",
    submittedDate: "2026-06-06",
    currentStage: "Product Review",
    assignedApprover: "Admin",
    status: "pending",
    comments: [
      {
        id: "comment_002",
        by: "Product Manager",
        text: "Product specifications have been added.",
        date: "2026-06-06",
      },
    ],
  },
  {
    id: "request_003",
    module: "page",
    entityName: "Contact Us",
    entityId: "page_004",
    submittedBy: "Admin User",
    submittedDate: "2026-06-04",
    currentStage: "Completed",
    assignedApprover: "Super Admin",
    status: "approved",
    comments: [
      {
        id: "comment_003",
        by: "Super Admin",
        text: "Approved and ready to publish.",
        date: "2026-06-04",
      },
    ],
  },
];

const emptyWorkflowForm = {
  id: "",
  name: "",
  module: "page",
  description: "",
  status: "active",
  lastUpdated: "",
  stages: [
    {
      id: "stage_001",
      stageName: "",
      stageOrder: 1,
      approverRole: "Admin",
      required: "Yes",
    },
  ],
};

const formatModuleLabel = (module = "") => {
  return module
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const toOptionList = (items) => {
  return items.map((item) => ({
    value: item,
    label: formatModuleLabel(item),
  }));
};

const normalizeWorkflow = (workflow) => {
  const stages = Array.isArray(workflow?.stages)
    ? workflow.stages.map((stage, index) => ({
        id: stage.id || `stage_${Date.now()}_${index}`,
        stageName: stage.stageName || "",
        stageOrder: Number(stage.stageOrder || index + 1),
        approverRole: stage.approverRole || "Admin",
        required: stage.required || "Yes",
      }))
    : [];

  return {
    ...emptyWorkflowForm,
    ...(workflow || {}),
    id: workflow?.id || `workflow_${Date.now()}`,
    name: workflow?.name || "",
    module: workflow?.module || "page",
    description: workflow?.description || "",
    status: workflow?.status || "active",
    lastUpdated: workflow?.lastUpdated || new Date().toISOString().slice(0, 10),
    stages,
    numberOfStages: stages.length,
  };
};

const normalizeRequest = (request) => {
  return {
    id: request?.requestId || request?.id || `request_${Date.now()}`,
    backendId: request?.id || null,
    module: request?.module || "product",
    entityName: request?.entityName || "",
    entityId: request?.entityId || "",
    companyName: request?.companyName || "",
    submittedBy: request?.submittedBy || "Admin User",
    submittedDate:
      request?.submittedDate || new Date().toISOString().slice(0, 10),
    currentStage: request?.currentStage || "Product Review",
    assignedApprover: request?.assignedApprover || "Admin",
    status: request?.status || "pending",
    comments: Array.isArray(request?.comments) ? request.comments : [],
  };
};

const getStoredWorkflows = () => {
  return readAdminStorage(
    ADMIN_APPROVAL_WORKFLOWS_KEY,
    mockWorkflows,
    normalizeWorkflow
  );
};

const getStoredRequests = () => {
  return readAdminStorage(
    ADMIN_APPROVAL_REQUESTS_KEY,
    mockRequests,
    normalizeRequest
  );
};

const saveStoredWorkflows = (workflows) => {
  writeAdminStorage(ADMIN_APPROVAL_WORKFLOWS_KEY, workflows);
};

const saveStoredRequests = (requests) => {
  writeAdminStorage(ADMIN_APPROVAL_REQUESTS_KEY, requests);
};

const AdminApprovals = () => {
  const [activeView, setActiveView] = useState("requests");

  const loadApprovalRequests = async () => {
    try {
      setIsLoadingRequests(true);
      setMessage({
        type: "",
        text: "",
      });

      const response = await getApprovalRequests({
        limit: 500,
      });

      const nextRequests = Array.isArray(response?.items)
        ? response.items.map(normalizeRequest)
        : [];

      setRequests(nextRequests);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load approval requests.",
      });
    } finally {
      setIsLoadingRequests(false);
    }
  };

  useEffect(() => {
    loadApprovalRequests();
  }, []);

  const [workflows, setWorkflows] = useState(getStoredWorkflows);
  const [requests, setRequests] = useState([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);
  const [editingWorkflowId, setEditingWorkflowId] = useState(null);
  const [workflowForm, setWorkflowForm] = useState(emptyWorkflowForm);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [approvalComment, setApprovalComment] = useState("");

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        request.entityName.toLowerCase().includes(searchText) ||
        request.entityId.toLowerCase().includes(searchText) ||
        request.submittedBy.toLowerCase().includes(searchText);

      const matchesModule =
        moduleFilter === "all" || request.module === moduleFilter;

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      return matchesSearch && matchesModule && matchesStatus;
    });
  }, [requests, searchValue, moduleFilter, statusFilter]);

  const filteredWorkflows = useMemo(() => {
    return workflows.filter((workflow) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        workflow.name.toLowerCase().includes(searchText) ||
        workflow.description.toLowerCase().includes(searchText);

      const matchesModule =
        moduleFilter === "all" || workflow.module === moduleFilter;

      const matchesStatus =
        statusFilter === "all" || workflow.status === statusFilter;

      return matchesSearch && matchesModule && matchesStatus;
    });
  }, [workflows, searchValue, moduleFilter, statusFilter]);

  const openCreateWorkflowModal = () => {
    setEditingWorkflowId(null);

    setWorkflowForm({
      ...emptyWorkflowForm,
      id: `workflow_${Date.now()}`,
      lastUpdated: new Date().toISOString().slice(0, 10),
      stages: [
        {
          id: `stage_${Date.now()}`,
          stageName: "",
          stageOrder: 1,
          approverRole: "Admin",
          required: "Yes",
        },
      ],
    });

    setMessage({
      type: "",
      text: "",
    });

    setIsWorkflowModalOpen(true);
  };

  const openEditWorkflowModal = (workflowId) => {
    const selectedWorkflow = workflows.find(
      (workflow) => workflow.id === workflowId
    );

    if (!selectedWorkflow) {
      return;
    }

    setEditingWorkflowId(workflowId);
    setWorkflowForm(normalizeWorkflow(selectedWorkflow));

    setMessage({
      type: "",
      text: "",
    });

    setIsWorkflowModalOpen(true);
  };

  const closeWorkflowModal = () => {
    setIsWorkflowModalOpen(false);
    setEditingWorkflowId(null);
    setWorkflowForm(emptyWorkflowForm);
  };

  const updateWorkflowField = (fieldName, value) => {
    setWorkflowForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const handleStageChange = (stageId, fieldName, value) => {
    setWorkflowForm((currentForm) => ({
      ...currentForm,
      stages: currentForm.stages.map((stage) =>
        stage.id === stageId
          ? {
              ...stage,
              [fieldName]: value,
            }
          : stage
      ),
    }));
  };

  const handleAddStage = () => {
    setWorkflowForm((currentForm) => ({
      ...currentForm,
      stages: [
        ...currentForm.stages,
        {
          id: `stage_${Date.now()}`,
          stageName: "",
          stageOrder: currentForm.stages.length + 1,
          approverRole: "Admin",
          required: "Yes",
        },
      ],
    }));
  };

  const handleRemoveStage = (stageId) => {
    setWorkflowForm((currentForm) => ({
      ...currentForm,
      stages: currentForm.stages.filter((stage) => stage.id !== stageId),
    }));
  };

  const validateWorkflow = () => {
    if (!workflowForm.name.trim()) {
      return "Workflow name is required.";
    }

    if (!workflowForm.module) {
      return "Workflow module is required.";
    }

    if (workflowForm.stages.length === 0) {
      return "Approval workflow must have at least one stage.";
    }

    for (const stage of workflowForm.stages) {
      if (!stage.stageName.trim()) {
        return "Each stage must have a stage name.";
      }

      if (!stage.approverRole) {
        return "Each stage must have an approver role.";
      }
    }

    return "";
  };

  const handleSaveWorkflow = (event) => {
    event.preventDefault();

    const validationError = validateWorkflow();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    const normalizedWorkflow = normalizeWorkflow({
      ...workflowForm,
      numberOfStages: workflowForm.stages.length,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });

    const workflowExists = workflows.some(
      (workflow) => workflow.id === normalizedWorkflow.id
    );

    const updatedWorkflows = workflowExists
      ? workflows.map((workflow) =>
          workflow.id === normalizedWorkflow.id ? normalizedWorkflow : workflow
        )
      : [normalizedWorkflow, ...workflows];

    setWorkflows(updatedWorkflows);
    saveStoredWorkflows(updatedWorkflows);

    setMessage({
      type: "success",
      text: editingWorkflowId
        ? "Workflow updated successfully."
        : "Workflow created successfully.",
    });

    closeWorkflowModal();
  };

  const handleDeleteWorkflow = (workflowId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this workflow?"
    );

    if (!shouldDelete) {
      return;
    }

    const updatedWorkflows = workflows.filter(
      (workflow) => workflow.id !== workflowId
    );

    setWorkflows(updatedWorkflows);
    saveStoredWorkflows(updatedWorkflows);

    setMessage({
      type: "success",
      text: "Workflow deleted successfully.",
    });
  };

  const handleToggleWorkflowStatus = (workflowId) => {
    const updatedWorkflows = workflows.map((workflow) => {
      if (workflow.id !== workflowId) {
        return workflow;
      }

      return {
        ...workflow,
        status: workflow.status === "active" ? "inactive" : "active",
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
    });

    setWorkflows(updatedWorkflows);
    saveStoredWorkflows(updatedWorkflows);

    setMessage({
      type: "success",
      text: "Workflow status updated successfully.",
    });
  };

  const openRequestDetails = (request) => {
    setSelectedRequest(request);
    setApprovalComment("");
  };

  const closeRequestDetails = () => {
    setSelectedRequest(null);
    setApprovalComment("");
  };

  const handleRequestAction = async (requestId, action) => {
    if (!requestId) {
      return;
    }

    const selectedBackendRequest = requests.find(
      (request) => request.id === requestId
    );

    if (!selectedBackendRequest?.backendId) {
      setMessage({
        type: "error",
        text: "Approval request backend ID is missing.",
      });
      return;
    }

    const commentRequired =
      action === "rejected" || action === "changes_requested";

    if (commentRequired && !approvalComment.trim()) {
      setMessage({
        type: "error",
        text: "Comment is required for reject or request changes action.",
      });
      return;
    }

    try {
      if (action === "approved") {
        await approveApprovalRequest(
          selectedBackendRequest.backendId,
          approvalComment.trim()
        );
      }

      if (action === "rejected") {
        await rejectApprovalRequest(
          selectedBackendRequest.backendId,
          approvalComment.trim()
        );
      }

      if (action === "changes_requested") {
        await requestChangesApprovalRequest(
          selectedBackendRequest.backendId,
          approvalComment.trim()
        );
      }

      setMessage({
        type: "success",
        text: `Approval request marked as ${formatModuleLabel(action)}.`,
      });

      closeRequestDetails();
      await loadApprovalRequests();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to update approval request.",
      });
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Approval Workflow Management"
        subtitle="Manage approval requests, workflow stages, approvers, comments, and approval history."
        breadcrumbs={[{ label: "Approval Workflows" }]}
        actionText="Add Workflow"
        onAction={openCreateWorkflowModal}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <div className="admin-view-toggle">
          <button
            type="button"
            className={activeView === "requests" ? "active" : ""}
            onClick={() => setActiveView("requests")}
          >
            Approval Requests
          </button>

          <button
            type="button"
            className={activeView === "workflows" ? "active" : ""}
            onClick={() => setActiveView("workflows")}
          >
            Workflows
          </button>
        </div>

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder={
            activeView === "requests"
              ? "Search by entity, submitter, or ID..."
              : "Search workflows..."
          }
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={moduleFilter}
            onChange={(event) => setModuleFilter(event.target.value)}
          >
            <option value="all">All modules</option>

            {workflowModuleOptions.map((module) => (
              <option key={module} value={module}>
                {formatModuleLabel(module)}
              </option>
            ))}
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>

            {(activeView === "requests"
              ? requestStatusOptions
              : workflowStatusOptions
            ).map((status) => (
              <option key={status} value={status}>
                {formatModuleLabel(status)}
              </option>
            ))}
          </select>
        </AdminToolbar>

        {activeView === "requests" && (
          <>
            {isLoadingRequests ? (
              <AdminEmptyState
                title="Loading approval requests..."
                description="Please wait while approval requests are loaded from backend."
              />
            ) : filteredRequests.length === 0 ? (
              <AdminEmptyState
                title="No approval requests found"
                description="Try changing search or filter criteria."
              />
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table admin-approval-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Module</th>
                      <th>Entity Name</th>
                      <th>Submitted By</th>
                      <th>Current Stage</th>
                      <th>Assigned Approver</th>
                      <th>Status</th>
                      <th>Submitted Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequests.map((request) => (
                      <tr key={request.id}>
                        <td>{request.id}</td>
                        <td>{formatModuleLabel(request.module)}</td>

                        <td>
                          <strong>{request.entityName}</strong>
                        </td>

                        <td>{request.submittedBy}</td>
                        <td>{request.currentStage}</td>
                        <td>{request.assignedApprover}</td>

                        <td>
                          <AdminStatusBadge status={request.status} />
                        </td>

                        <td>{request.submittedDate}</td>

                        <td>
                          <AdminTableActions
                            actions={[
                              {
                                label: "View",
                                onClick: () => openRequestDetails(request),
                              },
                              {
                                label: "Action",
                                onClick: () => openRequestDetails(request),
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
          </>
        )}

        {activeView === "workflows" && (
          <>
            {filteredWorkflows.length === 0 ? (
              <AdminEmptyState
                title="No workflows found"
                description="Try changing search or filter criteria."
                actionText="Add Workflow"
                onAction={openCreateWorkflowModal}
              />
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table admin-approval-table">
                  <thead>
                    <tr>
                      <th>Workflow Name</th>
                      <th>Module</th>
                      <th>Stages</th>
                      <th>Status</th>
                      <th>Last Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredWorkflows.map((workflow) => (
                      <tr key={workflow.id}>
                        <td>
                          <strong>{workflow.name}</strong>
                          <p className="admin-table-subtext">
                            {workflow.description}
                          </p>
                        </td>

                        <td>{formatModuleLabel(workflow.module)}</td>
                        <td>{workflow.stages.length}</td>

                        <td>
                          <AdminStatusBadge status={workflow.status} />
                        </td>

                        <td>{workflow.lastUpdated}</td>

                        <td>
                          <AdminTableActions
                            actions={[
                              {
                                label: "Edit",
                                onClick: () =>
                                  openEditWorkflowModal(workflow.id),
                              },
                              {
                                label:
                                  workflow.status === "active"
                                    ? "Deactivate"
                                    : "Activate",
                                onClick: () =>
                                  handleToggleWorkflowStatus(workflow.id),
                              },
                              {
                                label: "Delete",
                                onClick: () =>
                                  handleDeleteWorkflow(workflow.id),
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
          </>
        )}

        <AdminPagination
          showing={
            activeView === "requests"
              ? filteredRequests.length
              : filteredWorkflows.length
          }
          total={activeView === "requests" ? requests.length : workflows.length}
          label="records"
        />
      </section>

      <AdminModal
        isOpen={isWorkflowModalOpen}
        title={editingWorkflowId ? "Edit Workflow" : "Add Workflow"}
        subtitle="Configure workflow module, status, stages, approver roles, and required approval steps."
        size="lg"
        onClose={closeWorkflowModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeWorkflowModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-workflow-form"
            >
              Save Workflow
            </AdminButton>
          </>
        }
      >
        <form id="admin-workflow-form" onSubmit={handleSaveWorkflow}>
          <div className="admin-form-grid">
            <AdminFormField
              label="Workflow Name"
              required
              value={workflowForm.name}
              onChange={(value) => updateWorkflowField("name", value)}
              placeholder="Example: Page Publishing Workflow"
            />

            <AdminSelect
              label="Module"
              required
              value={workflowForm.module}
              onChange={(value) => updateWorkflowField("module", value)}
              options={toOptionList(workflowModuleOptions)}
            />

            <AdminSelect
              label="Status"
              value={workflowForm.status}
              onChange={(value) => updateWorkflowField("status", value)}
              options={toOptionList(workflowStatusOptions)}
            />

            <AdminFormField
              label="Description"
              type="textarea"
              className="admin-form-field--wide"
              value={workflowForm.description}
              onChange={(value) => updateWorkflowField("description", value)}
              placeholder="Describe this approval workflow"
            />
          </div>

          <div className="admin-form-section">
            <div className="admin-form-section__header">
              <div>
                <h2>Workflow Stages</h2>
                <p>Each workflow must have at least one approval stage.</p>
              </div>

              <AdminButton variant="primary" onClick={handleAddStage}>
                Add Stage
              </AdminButton>
            </div>

            <div className="admin-dynamic-list">
              {workflowForm.stages.map((stage) => (
                <article key={stage.id} className="admin-dynamic-row">
                  <input
                    type="text"
                    value={stage.stageName}
                    onChange={(event) =>
                      handleStageChange(
                        stage.id,
                        "stageName",
                        event.target.value
                      )
                    }
                    placeholder="Stage name"
                  />

                  <input
                    type="number"
                    value={stage.stageOrder}
                    onChange={(event) =>
                      handleStageChange(
                        stage.id,
                        "stageOrder",
                        event.target.value
                      )
                    }
                    placeholder="Order"
                  />

                  <select
                    value={stage.approverRole}
                    onChange={(event) =>
                      handleStageChange(
                        stage.id,
                        "approverRole",
                        event.target.value
                      )
                    }
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>

                  <select
                    value={stage.required}
                    onChange={(event) =>
                      handleStageChange(
                        stage.id,
                        "required",
                        event.target.value
                      )
                    }
                  >
                    <option>Yes</option>
                    <option>No</option>
                  </select>

                  <AdminButton
                    variant="danger"
                    onClick={() => handleRemoveStage(stage.id)}
                  >
                    Remove
                  </AdminButton>
                </article>
              ))}
            </div>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        isOpen={Boolean(selectedRequest)}
        title="Approval Request Details"
        subtitle="Review request details, comments, and take approval action."
        size="lg"
        onClose={closeRequestDetails}
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeRequestDetails}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="danger"
              onClick={() =>
                handleRequestAction(selectedRequest?.id, "rejected")
              }
            >
              Reject
            </AdminButton>

            <AdminButton
              variant="secondary"
              onClick={() =>
                handleRequestAction(selectedRequest?.id, "changes_requested")
              }
            >
              Request Changes
            </AdminButton>

            <AdminButton
              variant="primary"
              onClick={() =>
                handleRequestAction(selectedRequest?.id, "approved")
              }
            >
              Approve
            </AdminButton>
          </>
        }
      >
        {selectedRequest && (
          <div className="admin-approval-details">
            <div className="admin-approval-details-grid">
              <div>
                <span>Request ID</span>
                <strong>{selectedRequest.id}</strong>
              </div>

              <div>
                <span>Module</span>
                <strong>{formatModuleLabel(selectedRequest.module)}</strong>
              </div>

              <div>
                <span>Entity Name</span>
                <strong>{selectedRequest.entityName}</strong>
              </div>

              <div>
                <span>Submitted By</span>
                <strong>{selectedRequest.submittedBy}</strong>
              </div>

              <div>
                <span>Current Stage</span>
                <strong>{selectedRequest.currentStage}</strong>
              </div>

              <div>
                <span>Status</span>
                <AdminStatusBadge status={selectedRequest.status} />
              </div>
            </div>

            <div className="admin-form-section">
              <h2>Comments</h2>

              {selectedRequest.comments.length === 0 ? (
                <div className="admin-section-empty">No comments yet.</div>
              ) : (
                <ul className="admin-approval-comments">
                  {selectedRequest.comments.map((comment) => (
                    <li key={comment.id}>
                      <strong>{comment.by}</strong>
                      <span>{comment.date}</span>
                      <p>{comment.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <AdminFormField
              label="Approval Comment"
              type="textarea"
              className="admin-form-field--wide"
              value={approvalComment}
              onChange={setApprovalComment}
              placeholder="Add comment for approve/reject/request changes"
            />
          </div>
        )}
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminApprovals;