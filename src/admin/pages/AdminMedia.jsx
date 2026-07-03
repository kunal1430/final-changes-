import { useEffect, useMemo, useState } from "react";

import AdminLayout from "../layouts/AdminLayout";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminToolbar from "../components/AdminToolbar";
import AdminEmptyState from "../components/AdminEmptyState";

import {
  AdminButton,
  AdminModal,
  AdminFormField,
  AdminSelect,
  AdminTableActions,
} from "../components/common";

import {
  deleteMediaFile,
  getMediaFiles,
  uploadMediaFile,
} from "../../api/mediaApi";

import { getCurrentAdminUser } from "../utils/adminAccess";

const fileTypeFilterOptions = [
  {
    value: "all",
    label: "All file types",
  },
  {
    value: "image",
    label: "Images",
  },
  {
    value: "pdf",
    label: "PDF",
  },
  {
    value: "document",
    label: "Documents",
  },
  {
    value: "spreadsheet",
    label: "CSV / Excel",
  },
  {
    value: "other",
    label: "Other",
  },
];

const emptyUploadForm = {
  file: null,
  previewUrl: "",
  title: "",
  altText: "",
  description: "",
  tags: "",
};

const getFileTypeFromMime = (mimeType = "") => {
  if (mimeType.startsWith("image/")) {
    return "image";
  }

  if (mimeType === "application/pdf") {
    return "pdf";
  }

  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType.includes("csv")
  ) {
    return "spreadsheet";
  }

  if (
    mimeType.includes("word") ||
    mimeType.includes("document") ||
    mimeType.includes("text")
  ) {
    return "document";
  }

  return "other";
};

const AdminMedia = () => {
  const [mediaFiles, setMediaFiles] = useState([]);
  const currentAdminUser = getCurrentAdminUser();
  const isCompanyUser = currentAdminUser?.role === "Company User";
  const [searchValue, setSearchValue] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState("all");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState(emptyUploadForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const loadMediaFiles = async () => {
    try {
      setIsLoading(true);

      const response = await getMediaFiles({
        limit: 500,
      });

      setMediaFiles(Array.isArray(response?.items) ? response.items : []);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to load media files.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMediaFiles();
  }, []);

  const filteredMediaFiles = useMemo(() => {
    return mediaFiles.filter((file) => {
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        file.fileName.toLowerCase().includes(searchText) ||
        file.title.toLowerCase().includes(searchText) ||
        file.tags.toLowerCase().includes(searchText);

      const matchesFileType =
        fileTypeFilter === "all" || file.fileType === fileTypeFilter;

      return matchesSearch && matchesFileType;
    });
  }, [mediaFiles, searchValue, fileTypeFilter]);

  const handleOpenUploadModal = () => {
    setMessage({
      type: "",
      text: "",
    });
    setUploadForm(emptyUploadForm);
    setIsUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setUploadForm(emptyUploadForm);
  };

  const handleUploadFieldChange = (fieldName, value) => {
    setUploadForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
      "application/pdf",
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setMessage({
        type: "error",
        text: "File type is not allowed.",
      });
      return;
    }

    const maxSizeInBytes = 5 * 1024 * 1024;

    if (selectedFile.size > maxSizeInBytes) {
      setMessage({
        type: "error",
        text: "File size should be 5 MB or less.",
      });
      return;
    }

    const previewUrl = selectedFile.type.startsWith("image/")
      ? URL.createObjectURL(selectedFile)
      : "";

    setUploadForm((currentForm) => ({
      ...currentForm,
      file: selectedFile,
      previewUrl,
      title: currentForm.title || selectedFile.name,
    }));
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();

    if (!uploadForm.file) {
      setMessage({
        type: "error",
        text: "Please select a file to upload.",
      });
      return;
    }

    const fileType = getFileTypeFromMime(uploadForm.file.type);

    if (fileType === "image" && !uploadForm.altText.trim()) {
      setMessage({
        type: "error",
        text: "Alt text is required for image files.",
      });
      return;
    }

    try {
      setIsUploading(true);

      await uploadMediaFile({
        file: uploadForm.file,
        title: uploadForm.title.trim() || uploadForm.file.name,
        altText: uploadForm.altText.trim(),
        description: uploadForm.description.trim(),
        tags: uploadForm.tags.trim(),
        uploadedBy: "Admin User",
      });

      setMessage({
        type: "success",
        text: "File uploaded successfully.",
      });

      handleCloseUploadModal();
      await loadMediaFiles();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to upload file.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this media file?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteMediaFile(mediaId);

      setMessage({
        type: "success",
        text: "Media file deleted successfully.",
      });

      await loadMediaFiles();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to delete media file.",
      });
    }
  };

  const handleCopyUrl = async (fileUrl) => {
    try {
      await navigator.clipboard.writeText(fileUrl);

      setMessage({
        type: "success",
        text: "File URL copied to clipboard.",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Could not copy URL. Please copy it manually.",
      });
    }
  };

  const handlePreviewFile = (fileUrl) => {
    if (!fileUrl || fileUrl === "#") {
      setMessage({
        type: "error",
        text: "Preview URL is not available for this file.",
      });
      return;
    }

    window.open(fileUrl, "_blank");
  };

  const renderMediaPreview = (file) => {
    if (file.fileType === "image") {
      return (
        <img
          src={file.fileUrl}
          alt={file.altText || file.title || file.fileName}
          className="admin-media-card__image"
        />
      );
    }

    return (
      <div
        className={`admin-media-card__file admin-media-card__file--${file.fileType}`}
      >
        <span>{file.fileType.toUpperCase()}</span>
      </div>
    );
  };

  const renderUploadPreview = () => {
    if (uploadForm.previewUrl && uploadForm.file?.type.startsWith("image/")) {
      return (
        <img
          src={uploadForm.previewUrl}
          alt={uploadForm.altText || uploadForm.file.name}
          className="admin-upload-preview-image"
        />
      );
    }

    if (uploadForm.file) {
      return (
        <div>
          <strong>{uploadForm.file.name}</strong>
          <span>{uploadForm.file.type || "Selected file"}</span>
        </div>
      );
    }

    return (
      <div>
        <strong>Choose file</strong>
        <span>JPG, PNG, WEBP, SVG, PDF, DOCX, XLSX, CSV</span>
      </div>
    );
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Media Library"
        subtitle="Upload, preview, edit details, copy URLs, and manage images, PDFs, documents, and product files."
        breadcrumbs={[{ label: "Media Library" }]}
        actionText="Upload File"
        onAction={handleOpenUploadModal}
      />

      <section className="admin-panel-card">
        {message.text && (
          <p className={`admin-form-message admin-form-message--${message.type}`}>
            {message.text}
          </p>
        )}

        <AdminToolbar
          searchValue={searchValue}
          searchPlaceholder="Search by file name, title, or tags..."
          onSearchChange={setSearchValue}
        >
          <AdminSelect
            value={fileTypeFilter}
            onChange={setFileTypeFilter}
            options={fileTypeFilterOptions}
          />
        </AdminToolbar>

        {isLoading ? (
          <AdminEmptyState
            title="Loading media files..."
            description="Please wait while media files are loaded from backend."
          />
        ) : filteredMediaFiles.length === 0 ? (
          <AdminEmptyState
            title="No media files found"
            description="try changing your search or upload a new file."
            />
        ):(
          <div className="admin-media-grid">
            {filteredMediaFiles.map((file) => (
              <article key={file.id}  className="admin-media-card">
                <div className="admin-media-card__preview">
                  {renderMediaPreview(file)}
                </div>

                <div className="admin-media-card__body">
                  <h3>{file.title}</h3>
                  <p className="admin-media-card__filename">{file.fileName}</p>

                  <div className="admin-media-card__meta">
                    <span>{file.fileType.toUpperCase()}</span>
                    <span>{file.fileSize}</span>
                    <span>{file.uploadedAt}</span>
                  </div>

                  {file.altText && (
                    <p className="admin-media-card__alt">Alt: {file.altText}</p>
                  )}

                  {file.tags && (
                    <p className="admin-media-card__tags">Tags: {file.tags}</p>
                  )}
                </div>

                <div className="admin-media-card__actions">
                 <AdminTableActions
                  actions={[
                    {
                      label: "Copy URL",
                      onClick: () => handleCopyUrl(file.fileUrl),
                    },
                    {
                      label: "Preview",
                      onClick: () => handlePreviewFile(file.fileUrl),
                    },
                    ...(!isCompanyUser
                      ? [
                          {
                            label: "Delete",
                            onClick: () => handleDeleteMedia(file.id),
                          },
                        ]
                      : []),
                  ]}
                />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <AdminModal
        isOpen={isUploadModalOpen}
        title="Upload Media"
        subtitle="Upload images, PDFs, documents, datasheets, CSV, or Excel files."
        size="md"
        onClose={handleCloseUploadModal}
        footer={
          <>
            <AdminButton variant="secondary" onClick={handleCloseUploadModal}>
              Cancel
            </AdminButton>

            <AdminButton
              variant="primary"
              type="submit"
              form="admin-upload-form"
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload File"}
            </AdminButton>
          </>
        }
      >
        <form id="admin-upload-form" onSubmit={handleUploadSubmit}>
          <label className="admin-upload-dropzone">
            <input type="file" onChange={handleFileChange} />
            {renderUploadPreview()}
          </label>

          <div className="admin-form-grid">
            <AdminFormField
              label="Title"
              value={uploadForm.title}
              onChange={(value) => handleUploadFieldChange("title", value)}
              placeholder="File title"
            />

            <AdminFormField
              label="Alt Text"
              value={uploadForm.altText}
              onChange={(value) => handleUploadFieldChange("altText", value)}
              placeholder="Required for images"
            />

            <AdminFormField
              label="Description"
              type="textarea"
              className="admin-form-field--wide"
              value={uploadForm.description}
              onChange={(value) =>
                handleUploadFieldChange("description", value)
              }
              placeholder="Optional description"
            />

            <AdminFormField
              label="Tags"
              className="admin-form-field--wide"
              value={uploadForm.tags}
              onChange={(value) => handleUploadFieldChange("tags", value)}
              placeholder="Example: home, hero, product"
            />
          </div>
        </form>
      </AdminModal>
    </AdminLayout>
  );
};

export default AdminMedia;