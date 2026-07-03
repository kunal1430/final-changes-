import { useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminStatusBadge from "../components/AdminStatusBadge";
import AdminSectionEditor from "../components/AdminSectionEditor";
import AdminPagePreview from "../components/AdminPagePreview";
import AdminSectionPickerModal from "../components/AdminSectionPickerModal";

import {
  AdminButton,
  AdminFormField,
  AdminSelect,
} from "../components/common";

import {
  readAdminStorage,
  writeAdminStorage,
} from "../utils/adminStorage";

const ADMIN_PAGES_STORAGE_KEY = "exclusive_admin_pages";

const pageTypeOptions = [
  "CMS Page",
  "Landing Page",
  "Industry Page",
  "Solution Page",
  "Brand Page",
  "Category Landing Page",
  "Custom Page",
];

const pageStatusOptions = [
  "draft",
  "in_review",
  "approved",
  "published",
  "rejected",
  "archived",
];

const visibilityOptions = [
  "Public",
  "Logged-in Users Only",
  "Specific Company Users",
  "Hidden",
];

const robotsOptions = [
  "index, follow",
  "noindex, follow",
  "index, nofollow",
  "noindex, nofollow",
];

const sectionTypeOptions = [
  "hero_banner",
  "text_with_image",
  "rich_text",
  "product_grid",
  "category_grid",
  "cta",
  "faq",
];

const defaultSeo = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  robots: "index, follow",
};

const defaultPublishing = {
  publishDate: "",
  expiryDate: "",
  approvalComments: "",
};

const mockPages = [
  {
    id: "page_001",
    title: "Home",
    slug: "/",
    pageType: "CMS Page",
    status: "published",
    visibility: "Public",
    createdBy: "Admin User",
    updatedBy: "Content Editor",
    updatedAt: "2026-06-01",
    publishedAt: "2026-06-02",
    approvalStatus: "approved",
    seo: {
      metaTitle: "Exclusive Home",
      metaDescription: "Exclusive ecommerce homepage",
      canonicalUrl: "/",
      ogTitle: "Exclusive Home",
      ogDescription: "Shop exclusive products",
      robots: "index, follow",
    },
    publishing: {
      publishDate: "",
      expiryDate: "",
      approvalComments: "",
    },
    sections: [
      {
        id: "section_001",
        type: "hero_banner",
        title: "Homepage Hero Banner",
        status: "active",
        isCollapsed: false,
        data: {
          heading: "Welcome to Exclusive",
          subheading: "Shop premium products",
          description: "",
          backgroundImage: "",
          mobileBackgroundImage: "",
          buttonText: "Shop Now",
          buttonUrl: "/products",
          secondaryButtonText: "",
          secondaryButtonUrl: "",
          textAlignment: "Left",
          bannerHeight: "Medium",
          overlayEnabled: "No",
          overlayOpacity: "0.4",
        },
      },
    ],
  },
  {
    id: "page_002",
    title: "About Us",
    slug: "/about-us",
    pageType: "CMS Page",
    status: "draft",
    visibility: "Public",
    createdBy: "Content Editor",
    updatedBy: "Content Editor",
    updatedAt: "2026-06-03",
    publishedAt: "-",
    approvalStatus: "pending",
    seo: {
      metaTitle: "About Us",
      metaDescription: "Learn more about Exclusive",
      canonicalUrl: "/about-us",
      ogTitle: "",
      ogDescription: "",
      robots: "index, follow",
    },
    publishing: {
      publishDate: "",
      expiryDate: "",
      approvalComments: "",
    },
    sections: [],
  },
];

const createSlugFromTitle = (title) => {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return slug ? `/${slug}` : "";
};

const formatSectionType = (sectionType = "") => {
  return sectionType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const createDefaultSectionData = (sectionType) => {
  if (sectionType === "hero_banner") {
    return {
      heading: "",
      subheading: "",
      description: "",
      backgroundImage: "",
      mobileBackgroundImage: "",
      buttonText: "",
      buttonUrl: "",
      secondaryButtonText: "",
      secondaryButtonUrl: "",
      textAlignment: "Left",
      bannerHeight: "Medium",
      overlayEnabled: "No",
      overlayOpacity: "0.4",
    };
  }

  if (sectionType === "text_with_image") {
    return {
      heading: "",
      subheading: "",
      description: "",
      image: "",
      imagePosition: "Right",
      buttonText: "",
      buttonUrl: "",
      backgroundColor: "#ffffff",
    };
  }

  if (sectionType === "rich_text") {
    return {
      content: "",
      backgroundColor: "#ffffff",
      containerWidth: "Boxed",
    };
  }

  return {};
};

const normalizeSection = (section) => {
  const sectionType = section?.type || "hero_banner";

  return {
    id: section?.id || `section_${Date.now()}`,
    type: sectionType,
    title: section?.title || `New ${formatSectionType(sectionType)}`,
    status: section?.status || "active",
    isCollapsed: Boolean(section?.isCollapsed),
    data: {
      ...createDefaultSectionData(sectionType),
      ...(section?.data || {}),
    },
  };
};

const normalizePage = (page) => {
  return {
    id: page?.id || `page_${Date.now()}`,
    title: page?.title || "",
    slug: page?.slug || "",
    pageType: page?.pageType || "CMS Page",
    status: page?.status || "draft",
    visibility: page?.visibility || "Public",
    createdBy: page?.createdBy || "Admin User",
    updatedBy: page?.updatedBy || "Admin User",
    updatedAt: page?.updatedAt || new Date().toISOString().slice(0, 10),
    publishedAt: page?.publishedAt || "-",
    approvalStatus: page?.approvalStatus || "pending",
    seo: {
      ...defaultSeo,
      ...(page?.seo || {}),
    },
    publishing: {
      ...defaultPublishing,
      ...(page?.publishing || {}),
    },
    sections: Array.isArray(page?.sections)
      ? page.sections.map(normalizeSection)
      : [],
  };
};

const getStoredPages = () => {
  return readAdminStorage(ADMIN_PAGES_STORAGE_KEY, mockPages, normalizePage);
};

const saveStoredPages = (pages) => {
  writeAdminStorage(ADMIN_PAGES_STORAGE_KEY, pages);
};

const createDefaultPage = () => {
  return normalizePage({
    id: `page_${Date.now()}`,
    title: "",
    slug: "",
    pageType: "CMS Page",
    status: "draft",
    visibility: "Public",
    createdBy: "Admin User",
    updatedBy: "Admin User",
    updatedAt: new Date().toISOString().slice(0, 10),
    publishedAt: "-",
    approvalStatus: "pending",
    seo: { ...defaultSeo },
    publishing: { ...defaultPublishing },
    sections: [],
  });
};

const AdminPageForm = ({ mode = "create", pageId }) => {
  const isEditMode = mode === "edit";

  const initialPage = useMemo(() => {
    if (!isEditMode) {
      return createDefaultPage();
    }

    const pages = getStoredPages();
    const selectedPage = pages.find((page) => page.id === pageId);

    return selectedPage ? normalizePage(selectedPage) : createDefaultPage();
  }, [isEditMode, pageId]);

  const [activeTab, setActiveTab] = useState("basic");
  const [pageData, setPageData] = useState(initialPage);
  const [selectedSectionType, setSelectedSectionType] =
    useState("hero_banner");
  const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const updatePageField = (fieldName, value) => {
    setPageData((currentPage) => ({
      ...currentPage,
      [fieldName]: value,
    }));
  };

  const updateSeoField = (fieldName, value) => {
    setPageData((currentPage) => ({
      ...currentPage,
      seo: {
        ...(currentPage.seo || {}),
        [fieldName]: value,
      },
    }));
  };

  const updatePublishingField = (fieldName, value) => {
    setPageData((currentPage) => ({
      ...currentPage,
      publishing: {
        ...(currentPage.publishing || {}),
        [fieldName]: value,
      },
    }));
  };

  const handleTitleChange = (value) => {
    setPageData((currentPage) => {
      const shouldAutoGenerateSlug = !currentPage.slug || mode === "create";

      return {
        ...currentPage,
        title: value,
        slug: shouldAutoGenerateSlug
          ? createSlugFromTitle(value)
          : currentPage.slug,
      };
    });
  };

  const handleAddSection = () => {
    const sectionType = selectedSectionType;

    const newSection = normalizeSection({
      id: `section_${Date.now()}`,
      type: sectionType,
      title: `New ${formatSectionType(sectionType)}`,
      status: "active",
      isCollapsed: false,
      data: createDefaultSectionData(sectionType),
    });

    setPageData((currentPage) => ({
      ...currentPage,
      sections: [...currentPage.sections, newSection],
    }));

    setIsSectionPickerOpen(false);
  };

  const handleSectionChange = (sectionId, updatedSection) => {
    setPageData((currentPage) => ({
      ...currentPage,
      sections: currentPage.sections.map((section) =>
        section.id === sectionId ? normalizeSection(updatedSection) : section
      ),
    }));
  };

  const handleSectionMetaChange = (sectionId, fieldName, value) => {
    setPageData((currentPage) => ({
      ...currentPage,
      sections: currentPage.sections.map((section) => {
        if (section.id !== sectionId) {
          return section;
        }

        if (fieldName === "type") {
          return normalizeSection({
            ...section,
            type: value,
            title: `New ${formatSectionType(value)}`,
            data: createDefaultSectionData(value),
          });
        }

        return normalizeSection({
          ...section,
          [fieldName]: value,
        });
      }),
    }));
  };

  const handleToggleSectionCollapse = (sectionId) => {
    setPageData((currentPage) => ({
      ...currentPage,
      sections: currentPage.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              isCollapsed: !section.isCollapsed,
            }
          : section
      ),
    }));
  };

  const handleDuplicateSection = (sectionId) => {
    const selectedSection = pageData.sections.find(
      (section) => section.id === sectionId
    );

    if (!selectedSection) {
      return;
    }

    const duplicatedSection = normalizeSection({
      ...selectedSection,
      id: `section_${Date.now()}`,
      title: `${selectedSection.title} Copy`,
      data: {
        ...(selectedSection.data || {}),
      },
    });

    setPageData((currentPage) => ({
      ...currentPage,
      sections: [...currentPage.sections, duplicatedSection],
    }));
  };

  const handleDeleteSection = (sectionId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this section?"
    );

    if (!shouldDelete) {
      return;
    }

    setPageData((currentPage) => ({
      ...currentPage,
      sections: currentPage.sections.filter(
        (section) => section.id !== sectionId
      ),
    }));
  };

  const moveSection = (sectionId, direction) => {
    const currentIndex = pageData.sections.findIndex(
      (section) => section.id === sectionId
    );

    if (currentIndex === -1) {
      return;
    }

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= pageData.sections.length) {
      return;
    }

    const updatedSections = [...pageData.sections];
    const [selectedSection] = updatedSections.splice(currentIndex, 1);

    updatedSections.splice(newIndex, 0, selectedSection);

    setPageData((currentPage) => ({
      ...currentPage,
      sections: updatedSections,
    }));
  };

  const validateSections = () => {
    const activeSections = pageData.sections.filter(
      (section) => section.status !== "inactive"
    );

    if (activeSections.length === 0) {
      return "At least one active section is required before submitting or publishing.";
    }

    for (const section of activeSections) {
      if (section.type === "hero_banner" && !section.data?.heading?.trim()) {
        return `"${section.title}" requires a heading.`;
      }

      if (
        section.type === "text_with_image" &&
        !section.data?.heading?.trim()
      ) {
        return `"${section.title}" requires a heading.`;
      }

      if (section.type === "rich_text" && !section.data?.content?.trim()) {
        return `"${section.title}" requires rich text content.`;
      }
    }

    return "";
  };

  const validatePage = ({ requireSection = false } = {}) => {
    if (!pageData.title.trim()) {
      return "Page title is required.";
    }

    if (!pageData.slug.trim()) {
      return "Slug is required.";
    }

    if (!pageData.slug.startsWith("/")) {
      return "Slug should start with /";
    }

    if (requireSection) {
      const sectionValidationError = validateSections();

      if (sectionValidationError) {
        return sectionValidationError;
      }
    }

    if ((pageData.seo?.metaTitle || "").length > 60) {
      return "Meta title should not exceed 60 characters.";
    }

    if ((pageData.seo?.metaDescription || "").length > 160) {
      return "Meta description should not exceed 160 characters.";
    }

    return "";
  };

  const persistPage = (nextStatus) => {
    const pages = getStoredPages();

    const updatedPage = normalizePage({
      ...pageData,
      status: nextStatus || pageData.status,
      updatedBy: "Admin User",
      updatedAt: new Date().toISOString().slice(0, 10),
      publishedAt:
        nextStatus === "published"
          ? new Date().toISOString().slice(0, 10)
          : pageData.publishedAt,
      approvalStatus:
        nextStatus === "in_review"
          ? "pending"
          : nextStatus === "published"
            ? "approved"
            : pageData.approvalStatus,
    });

    const pageExists = pages.some((page) => page.id === updatedPage.id);

    const updatedPages = pageExists
      ? pages.map((page) => (page.id === updatedPage.id ? updatedPage : page))
      : [...pages, updatedPage];

    saveStoredPages(updatedPages);
    setPageData(updatedPage);

    return updatedPage;
  };

  const handleSaveDraft = () => {
    const validationError = validatePage();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    persistPage("draft");

    setMessage({
      type: "success",
      text: "Page saved as draft.",
    });
  };

  const handleSubmitForApproval = () => {
    const validationError = validatePage({
      requireSection: true,
    });

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    persistPage("in_review");

    setMessage({
      type: "success",
      text: "Page submitted for approval.",
    });
  };

  const handlePublish = () => {
    const validationError = validatePage({
      requireSection: true,
    });

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });
      return;
    }

    const shouldPublish = window.confirm(
      "Are you sure you want to publish this page?"
    );

    if (!shouldPublish) {
      return;
    }

    persistPage("published");

    setMessage({
      type: "success",
      text: "Page published successfully.",
    });
  };

  const handlePreview = () => {
    setActiveTab("builder");

    setMessage({
      type: "success",
      text: "Preview is available below the section builder.",
    });
  };

  const handleDelete = () => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this page?"
    );

    if (!shouldDelete) {
      return;
    }

    const pages = getStoredPages();
    const updatedPages = pages.filter((page) => page.id !== pageData.id);

    saveStoredPages(updatedPages);

    window.location.href = "/admin/pages";
  };

  const handleCancel = () => {
    window.location.href = "/admin/pages";
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title={isEditMode ? "Edit Page" : "Add New Page"}
        subtitle="Manage page information, SEO, page sections, and publishing workflow."
        breadcrumbs={[
          { label: "Pages Manager", href: "/admin/pages" },
          { label: isEditMode ? "Edit Page" : "Add New Page" },
        ]}
      />

      <section className="admin-panel-card">
        <div className="admin-form-tabs">
          {[
            ["basic", "Basic Info"],
            ["builder", "Page Builder"],
            ["seo", "SEO"],
            ["publishing", "Publishing"],
            ["versions", "Versions"],
          ].map(([tabKey, tabLabel]) => (
            <button
              key={tabKey}
              type="button"
              className={activeTab === tabKey ? "admin-form-tab--active" : ""}
              onClick={() => setActiveTab(tabKey)}
            >
              {tabLabel}
            </button>
          ))}
        </div>

        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        {activeTab === "basic" && (
          <div className="admin-form-section">
            <h2>Basic Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Page Title"
                required
                value={pageData.title}
                onChange={handleTitleChange}
                placeholder="Example: About Us"
              />

              <AdminFormField
                label="Slug"
                required
                value={pageData.slug}
                onChange={(value) => updatePageField("slug", value)}
                placeholder="Example: /about-us"
              />

              <AdminSelect
                label="Page Type"
                required
                value={pageData.pageType}
                onChange={(value) => updatePageField("pageType", value)}
                options={pageTypeOptions}
              />

              <AdminSelect
                label="Page Status"
                required
                value={pageData.status}
                onChange={(value) => updatePageField("status", value)}
                options={pageStatusOptions}
              />

              <AdminSelect
                label="Visibility"
                required
                value={pageData.visibility}
                onChange={(value) => updatePageField("visibility", value)}
                options={visibilityOptions}
              />

              <AdminSelect
                label="Parent Page"
                value=""
                onChange={() => {}}
                options={[
                  { value: "", label: "No parent page" },
                  { value: "about-us", label: "About Us" },
                  { value: "solutions", label: "Solutions" },
                ]}
              />
            </div>
          </div>
        )}

        {activeTab === "builder" && (
          <div className="admin-form-section">
            <div className="admin-form-section__header">
              <div>
                <h2>Page Builder</h2>
                <p>
                  Add, duplicate, delete, collapse, expand, and reorder page
                  sections. Detailed field editing is available for Hero Banner,
                  Text With Image, and Rich Text.
                </p>
              </div>

              <AdminButton
                variant="primary"
                onClick={() => setIsSectionPickerOpen(true)}
              >
                Add Section
              </AdminButton>
            </div>

            {pageData.sections.length === 0 ? (
              <div className="admin-section-empty">
                No sections added yet. Add at least one section before
                submitting or publishing.
              </div>
            ) : (
              <div className="admin-section-list">
                {pageData.sections.map((section, index) => (
                  <article key={section.id} className="admin-section-card">
                    <div className="admin-section-card__main">
                      <span className="admin-section-card__order">
                        #{index + 1}
                      </span>

                      <label className="admin-section-card__field">
                        <span>Section Title</span>
                        <input
                          type="text"
                          value={section.title || ""}
                          onChange={(event) =>
                            handleSectionMetaChange(
                              section.id,
                              "title",
                              event.target.value
                            )
                          }
                        />
                      </label>

                      <label className="admin-section-card__field">
                        <span>Section Type</span>
                        <select
                          value={section.type}
                          onChange={(event) =>
                            handleSectionMetaChange(
                              section.id,
                              "type",
                              event.target.value
                            )
                          }
                        >
                          {sectionTypeOptions.map((sectionType) => (
                            <option key={sectionType} value={sectionType}>
                              {formatSectionType(sectionType)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <AdminStatusBadge status={section.status} />
                    </div>

                    {!section.isCollapsed && (
                      <AdminSectionEditor
                        section={section}
                        onChange={handleSectionChange}
                      />
                    )}

                    <div className="admin-section-card__actions">
                      <AdminButton
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          handleToggleSectionCollapse(section.id)
                        }
                      >
                        {section.isCollapsed ? "Expand" : "Collapse"}
                      </AdminButton>

                      <AdminButton
                        variant="secondary"
                        size="sm"
                        onClick={() => moveSection(section.id, "up")}
                      >
                        Up
                      </AdminButton>

                      <AdminButton
                        variant="secondary"
                        size="sm"
                        onClick={() => moveSection(section.id, "down")}
                      >
                        Down
                      </AdminButton>

                      <AdminButton
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDuplicateSection(section.id)}
                      >
                        Duplicate
                      </AdminButton>

                      <AdminButton
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteSection(section.id)}
                      >
                        Delete
                      </AdminButton>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="admin-builder-validation-note">
              <strong>Validation rules:</strong>
              <ul>
                <li>Hero Banner sections require heading.</li>
                <li>Text With Image sections require heading.</li>
                <li>Rich Text sections require content.</li>
                <li>Inactive sections are skipped during validation.</li>
              </ul>
            </div>

            <div className="admin-builder-preview-block">
              <div className="admin-builder-preview-block__header">
                <div>
                  <h2>Page Preview</h2>
                  <p>Preview this page in desktop, tablet, and mobile sizes.</p>
                </div>

                <div className="admin-preview-device-toggle">
                  {["desktop", "tablet", "mobile"].map((device) => (
                    <button
                      key={device}
                      type="button"
                      className={previewDevice === device ? "active" : ""}
                      onClick={() => setPreviewDevice(device)}
                    >
                      {device.charAt(0).toUpperCase() + device.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <AdminPagePreview pageData={pageData} device={previewDevice} />
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="admin-form-section">
            <h2>SEO Information</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Meta Title"
                value={pageData.seo?.metaTitle || ""}
                onChange={(value) => updateSeoField("metaTitle", value)}
                helperText={`${
                  (pageData.seo?.metaTitle || "").length
                }/60 recommended`}
                placeholder="Recommended max 60 characters"
              />

              <AdminFormField
                label="Meta Description"
                type="textarea"
                className="admin-form-field--wide"
                value={pageData.seo?.metaDescription || ""}
                onChange={(value) => updateSeoField("metaDescription", value)}
                helperText={`${
                  (pageData.seo?.metaDescription || "").length
                }/160 recommended`}
                placeholder="Recommended max 160 characters"
              />

              <AdminFormField
                label="Canonical URL"
                value={pageData.seo?.canonicalUrl || ""}
                onChange={(value) => updateSeoField("canonicalUrl", value)}
                placeholder="/about-us"
              />

              <AdminFormField
                label="Open Graph Title"
                value={pageData.seo?.ogTitle || ""}
                onChange={(value) => updateSeoField("ogTitle", value)}
              />

              <AdminFormField
                label="Open Graph Description"
                type="textarea"
                className="admin-form-field--wide"
                value={pageData.seo?.ogDescription || ""}
                onChange={(value) => updateSeoField("ogDescription", value)}
              />

              <AdminSelect
                label="Robots Setting"
                value={pageData.seo?.robots || "index, follow"}
                onChange={(value) => updateSeoField("robots", value)}
                options={robotsOptions}
              />
            </div>
          </div>
        )}

        {activeTab === "publishing" && (
          <div className="admin-form-section">
            <h2>Publishing Settings</h2>

            <div className="admin-form-grid">
              <AdminFormField
                label="Publish Date"
                type="datetime-local"
                value={pageData.publishing?.publishDate || ""}
                onChange={(value) => updatePublishingField("publishDate", value)}
              />

              <AdminFormField
                label="Expiry Date"
                type="datetime-local"
                value={pageData.publishing?.expiryDate || ""}
                onChange={(value) => updatePublishingField("expiryDate", value)}
              />

              <AdminFormField
                label="Approval Comments"
                type="textarea"
                className="admin-form-field--wide"
                value={pageData.publishing?.approvalComments || ""}
                onChange={(value) =>
                  updatePublishingField("approvalComments", value)
                }
                placeholder="Add comments for reviewer..."
              />
            </div>
          </div>
        )}

        {activeTab === "versions" && (
          <div className="admin-form-section">
            <h2>Versions</h2>

            <div className="admin-section-empty">
              Page version history will be available after backend versioning is
              connected.
            </div>
          </div>
        )}

        <div className="admin-form-actions">
          <AdminButton variant="secondary" onClick={handleCancel}>
            Cancel
          </AdminButton>

          {isEditMode && (
            <AdminButton variant="danger" onClick={handleDelete}>
              Delete
            </AdminButton>
          )}

          <AdminButton variant="secondary" onClick={handlePreview}>
            Preview
          </AdminButton>

          <AdminButton variant="secondary" onClick={handleSaveDraft}>
            Save Draft
          </AdminButton>

          <AdminButton variant="primary" onClick={handleSubmitForApproval}>
            Submit for Approval
          </AdminButton>

          <AdminButton variant="primary" onClick={handlePublish}>
            Publish
          </AdminButton>
        </div>
      </section>

      <AdminSectionPickerModal
        isOpen={isSectionPickerOpen}
        selectedType={selectedSectionType}
        onSelectType={setSelectedSectionType}
        onAdd={handleAddSection}
        onClose={() => setIsSectionPickerOpen(false)}
      />
    </AdminLayout>
  );
};

export default AdminPageForm;