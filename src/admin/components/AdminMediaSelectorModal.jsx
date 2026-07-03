import { useEffect, useMemo, useState } from "react";

import { getMediaFiles } from "../../api/mediaApi";

const AdminMediaSelectorModal = ({
  isOpen,
  selectedUrl = "",
  onSelect,
  onClose,
}) => {
  const [mediaFiles, setMediaFiles] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const loadMediaFiles = async () => {
      try {
        setIsLoading(true);
        setMessage("");

        const response = await getMediaFiles({
          fileType: "image",
          limit: 500,
        });

        setMediaFiles(Array.isArray(response?.items) ? response.items : []);
      } catch (error) {
        setMessage(error.message || "Unable to load media files.");
      } finally {
        setIsLoading(false);
      }
    };

    loadMediaFiles();
  }, [isOpen]);

  const imageFiles = useMemo(() => {
    return mediaFiles.filter((file) => {
      const isImage = file.fileType === "image";
      const searchText = searchValue.toLowerCase();

      const matchesSearch =
        file.fileName.toLowerCase().includes(searchText) ||
        file.title.toLowerCase().includes(searchText) ||
        file.tags.toLowerCase().includes(searchText);

      return isImage && matchesSearch;
    });
  }, [mediaFiles, searchValue]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="admin-media-selector-backdrop">
      <div className="admin-media-selector-modal">
        <div className="admin-media-selector-modal__header">
          <div>
            <h3>Select Media</h3>
            <p>Choose an image from the Media Library.</p>
          </div>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="admin-media-selector-modal__toolbar">
          <input
            type="search"
            placeholder="Search images..."
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />

          <a href="/admin/media">Open Media Library</a>
        </div>

        {message && (
          <p className="admin-form-message admin-form-message--error">
            {message}
          </p>
        )}

        {isLoading ? (
          <div className="admin-media-selector-empty">
            Loading image files...
          </div>
        ) : imageFiles.length === 0 ? (
          <div className="admin-media-selector-empty">
            No image files found. Upload images in Media Library first.
          </div>
        ) : (
          <div className="admin-media-selector-grid">
            {imageFiles.map((file) => {
              const isSelected = selectedUrl === file.fileUrl;

              return (
                <button
                  key={file.id}
                  type="button"
                  className={`admin-media-selector-card ${
                    isSelected ? "admin-media-selector-card--active" : ""
       }`}
                  onClick={() => onSelect(file)}
                >
                <img  
                  src={file.fileUrl}
                  alt={file.altText || file.title || file.fileName}
                  className="admin-media-selector-card__image"
                /> 

                  <span>{file.title || file.fileName}</span>

                  <small>
                    {file.fileSize} · {file.uploadedAt}
                  </small>
                </button>
              );
            })}
          </div>
        )}

        <div className="admin-media-selector-modal__footer">
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminMediaSelectorModal;