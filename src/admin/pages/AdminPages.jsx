import { useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminEmptyState from "../components/AdminEmptyState";

const ADMIN_PAGES_STORAGE_KEY = "exclusive_admin_pages";

const mockPages = [
  {
    id: "page_001",
    title: "Home",
    slug: "/",
    pageType: "CMS Page",
    status: "published",
    createdBy: "Admin User",
    updatedBy: "Content Editor",
    updatedAt: "2026-06-01",
    publishedAt: "2026-06-02",
    approvalStatus: "approved",
  },
  {
    id: "page_002",
    title: "About Us",
    slug: "/about-us",
    pageType: "CMS Page",
    status: "draft",
    createdBy: "Content Editor",
    updatedBy: "Content Editor",
    updatedAt: "2026-06-03",
    publishedAt: "-",
    approvalStatus: "pending",
  },
  {
    id: "page_003",
    title: "Industrial Connectivity",
    slug: "/solutions/connectivity",
    pageType: "Solution Page",
    status: "in_review",
    createdBy: "Content Editor",
    updatedBy: "Admin User",
    updatedAt: "2026-06-05",
    publishedAt: "-",
    approvalStatus: "pending",
  },
  {
    id: "page_004",
    title: "Contact Us",
    slug: "/contact-us",
    pageType: "CMS Page",
    status: "published",
    createdBy: "Admin User",
    updatedBy: "Admin User",
    updatedAt: "2026-06-06",
    publishedAt: "2026-06-06",
    approvalStatus: "approved",
  },
];

const getStoredPages = () => {
  const storedPages = localStorage.getItem(ADMIN_PAGES_STORAGE_KEY);

  if (!storedPages) {
    localStorage.setItem(ADMIN_PAGES_STORAGE_KEY, JSON.stringify(mockPages));
    return mockPages;
  }

  try {
    return JSON.parse(storedPages);
  } catch {
    return mockPages;
  }
};

const AdminPages = () => {
  const [pages] = useState(getStoredPages);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pageTypeFilter, setPageTypeFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");

  const filteredPages = useMemo(() => {
    return pages.filter((page) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        page.title.toLowerCase().includes(searchText) ||
        page.slug.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || page.status === statusFilter;

      const matchesPageType =
        pageTypeFilter === "all" || page.pageType === pageTypeFilter;

      const matchesApproval =
        approvalFilter === "all" || page.approvalStatus === approvalFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPageType &&
        matchesApproval
      );
    });
  }, [pages, searchValue, statusFilter, pageTypeFilter, approvalFilter]);

  const handleCreatePage = () => {
    window.location.href = "/admin/pages/new";
  };

  const handleAction = (action, pageId) => {
    if (action === "edit") {
      window.location.href = `/admin/pages/${pageId}/edit`;
      return;
    }

    if (action === "preview") {
      alert("Preview will be connected after dynamic renderer is ready.");
      return;
    }

    alert(`${action} action for ${pageId} will be implemented next.`);
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Pages Manager"
        subtitle="Create, edit, preview, submit, approve, publish, and manage CMS-driven website pages."
        breadcrumbs={[{ label: "Pages Manager" }]}
        actionText="Add New Page"
        onAction={handleCreatePage}
      />

      <section className="admin-panel-card">
        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by title or slug..."
          onSearchChange={setSearchValue}
        >
          <select
            className="admin-select"
            value={pageTypeFilter}
            onChange={(event) => setPageTypeFilter(event.target.value)}
          >
            <option value="all">All page types</option>
            <option value="CMS Page">CMS Page</option>
            <option value="Landing Page">Landing Page</option>
            <option value="Industry Page">Industry Page</option>
            <option value="Solution Page">Solution Page</option>
            <option value="Brand Page">Brand Page</option>
            <option value="Category Landing Page">Category Landing Page</option>
            <option value="Custom Page">Custom Page</option>
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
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
            value={approvalFilter}
            onChange={(event) => setApprovalFilter(event.target.value)}
          >
            <option value="all">All approvals</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </AdminToolbar>

        {filteredPages.length === 0 ? (
          <AdminEmptyState
            title="No pages found"
            description="Try adjusting the search or filter criteria."
            actionText="Add New Page"
            onAction={handleCreatePage}
          />
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" aria-label="Select all pages" />
                  </th>
                  <th>Page Title</th>
                  <th>Slug</th>
                  <th>Page Type</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Last Updated By</th>
                  <th>Last Updated</th>
                  <th>Published Date</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPages.map((page) => (
                  <tr key={page.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${page.title}`}
                      />
                    </td>

                    <td>
                      <strong>{page.title}</strong>
                    </td>

                    <td>{page.slug}</td>
                    <td>{page.pageType}</td>

                    <td>
                      <AdminStatusBadge status={page.status} />
                    </td>

                    <td>{page.createdBy}</td>
                    <td>{page.updatedBy}</td>
                    <td>{page.updatedAt}</td>
                    <td>{page.publishedAt}</td>

                    <td>
                      <AdminStatusBadge status={page.approvalStatus} />
                    </td>

                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          onClick={() => handleAction("edit", page.id)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAction("preview", page.id)}
                        >
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAction("duplicate", page.id)}
                        >
                          Duplicate
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAction("submit", page.id)}
                        >
                          Submit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-pagination">
          <span>
            Showing {filteredPages.length} of {pages.length} pages
          </span>

          <div className="admin-pagination__buttons">
            <button type="button" disabled>
              Previous
            </button>

            <button type="button" disabled>
              Next
            </button>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
};  

export default AdminPages;