import { useState } from "react";

import AdminMediaSelectorModal from "./AdminMediaSelectorModal";

const alignmentOptions = ["Left", "Center", "Right"];
const bannerHeightOptions = ["Small", "Medium", "Large", "Full Screen"];
const statusOptions = ["active", "inactive"];
const imagePositionOptions = ["Left", "Right"];
const containerWidthOptions = ["Full Width", "Boxed"];

const AdminSectionEditor = ({ section, onChange }) => {
  const [mediaSelectorField, setMediaSelectorField] = useState("");

  const updateDataField = (fieldName, value) => {
    onChange(section.id, {
      ...section,
      data: {
        ...(section.data || {}),
        [fieldName]: value,
      },
    });
  };

  const updateSectionField = (fieldName, value) => {
    onChange(section.id, {
      ...section,
      [fieldName]: value,
    });
  };

  const handleSelectMedia = (mediaFile) => {
    if (!mediaSelectorField) {
      return;
    }

    updateDataField(mediaSelectorField, mediaFile.fileUrl);
    setMediaSelectorField("");
  };

  const renderMediaField = ({ label, fieldName, placeholder }) => {
    const value = section.data?.[fieldName] || "";

    return (
      <label className="admin-form-field">
        <span>{label}</span>

        <div className="admin-media-field">
          <input
            type="text"
            value={value}
            onChange={(event) => updateDataField(fieldName, event.target.value)}
            placeholder={placeholder}
          />

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => setMediaSelectorField(fieldName)}
          >
            Select
          </button>
        </div>

        {value && (
          <div className="admin-media-field-preview">
            <img src={value} alt={`${label} preview`} />
          </div>
        )}
      </label>
    );
  };

  if (section.type === "hero_banner") {
    return (
      <div className="admin-section-editor">
        <h3>Hero Banner Fields</h3>

        <div className="admin-form-grid">
          <label className="admin-form-field">
            <span>Heading</span>
            <input
              type="text"
              value={section.data?.heading || ""}
              onChange={(event) =>
                updateDataField("heading", event.target.value)
              }
              placeholder="Industrial Connectivity Solutions"
            />
          </label>

          <label className="admin-form-field">
            <span>Subheading</span>
            <input
              type="text"
              value={section.data?.subheading || ""}
              onChange={(event) =>
                updateDataField("subheading", event.target.value)
              }
              placeholder="Reliable B2B product solutions"
            />
          </label>

          <label className="admin-form-field admin-form-field--wide">
            <span>Description</span>
            <textarea
              value={section.data?.description || ""}
              onChange={(event) =>
                updateDataField("description", event.target.value)
              }
              placeholder="Add hero banner description..."
            />
          </label>

          {renderMediaField({
            label: "Background Image",
            fieldName: "backgroundImage",
            placeholder: "/uploads/hero.jpg",
          })}

          {renderMediaField({
            label: "Mobile Background Image",
            fieldName: "mobileBackgroundImage",
            placeholder: "/uploads/hero-mobile.jpg",
          })}

          <label className="admin-form-field">
            <span>Button Text</span>
            <input
              type="text"
              value={section.data?.buttonText || ""}
              onChange={(event) =>
                updateDataField("buttonText", event.target.value)
              }
              placeholder="Explore Products"
            />
          </label>

          <label className="admin-form-field">
            <span>Button URL</span>
            <input
              type="text"
              value={section.data?.buttonUrl || ""}
              onChange={(event) =>
                updateDataField("buttonUrl", event.target.value)
              }
              placeholder="/products"
            />
          </label>

          <label className="admin-form-field">
            <span>Secondary Button Text</span>
            <input
              type="text"
              value={section.data?.secondaryButtonText || ""}
              onChange={(event) =>
                updateDataField("secondaryButtonText", event.target.value)
              }
              placeholder="Contact Sales"
            />
          </label>

          <label className="admin-form-field">
            <span>Secondary Button URL</span>
            <input
              type="text"
              value={section.data?.secondaryButtonUrl || ""}
              onChange={(event) =>
                updateDataField("secondaryButtonUrl", event.target.value)
              }
              placeholder="/contact"
            />
          </label>

          <label className="admin-form-field">
            <span>Text Alignment</span>
            <select
              value={section.data?.textAlignment || "Left"}
              onChange={(event) =>
                updateDataField("textAlignment", event.target.value)
              }
            >
              {alignmentOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-form-field">
            <span>Banner Height</span>
            <select
              value={section.data?.bannerHeight || "Medium"}
              onChange={(event) =>
                updateDataField("bannerHeight", event.target.value)
              }
            >
              {bannerHeightOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-form-field">
            <span>Overlay Enabled</span>
            <select
              value={section.data?.overlayEnabled || "No"}
              onChange={(event) =>
                updateDataField("overlayEnabled", event.target.value)
              }
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </label>

          <label className="admin-form-field">
            <span>Overlay Opacity</span>
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={section.data?.overlayOpacity || "0.4"}
              onChange={(event) =>
                updateDataField("overlayOpacity", event.target.value)
              }
            />
          </label>

          <label className="admin-form-field">
            <span>Status</span>
            <select
              value={section.status || "active"}
              onChange={(event) =>
                updateSectionField("status", event.target.value)
              }
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <AdminMediaSelectorModal
          isOpen={Boolean(mediaSelectorField)}
          selectedUrl={section.data?.[mediaSelectorField] || ""}
          onSelect={handleSelectMedia}
          onClose={() => setMediaSelectorField("")}
        />
      </div>
    );
  }

  if (section.type === "text_with_image") {
    return (
      <div className="admin-section-editor">
        <h3>Text With Image Fields</h3>

        <div className="admin-form-grid">
          <label className="admin-form-field">
            <span>Heading</span>
            <input
              type="text"
              value={section.data?.heading || ""}
              onChange={(event) =>
                updateDataField("heading", event.target.value)
              }
              placeholder="Built for B2B teams"
            />
          </label>

          <label className="admin-form-field">
            <span>Subheading</span>
            <input
              type="text"
              value={section.data?.subheading || ""}
              onChange={(event) =>
                updateDataField("subheading", event.target.value)
              }
              placeholder="Flexible content block"
            />
          </label>

          <label className="admin-form-field admin-form-field--wide">
            <span>Description</span>
            <textarea
              value={section.data?.description || ""}
              onChange={(event) =>
                updateDataField("description", event.target.value)
              }
              placeholder="Write section description..."
            />
          </label>

          {renderMediaField({
            label: "Image",
            fieldName: "image",
            placeholder: "/uploads/content-image.jpg",
          })}

          <label className="admin-form-field">
            <span>Image Position</span>
            <select
              value={section.data?.imagePosition || "Right"}
              onChange={(event) =>
                updateDataField("imagePosition", event.target.value)
              }
            >
              {imagePositionOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-form-field">
            <span>Button Text</span>
            <input
              type="text"
              value={section.data?.buttonText || ""}
              onChange={(event) =>
                updateDataField("buttonText", event.target.value)
              }
              placeholder="Learn More"
            />
          </label>

          <label className="admin-form-field">
            <span>Button URL</span>
            <input
              type="text"
              value={section.data?.buttonUrl || ""}
              onChange={(event) =>
                updateDataField("buttonUrl", event.target.value)
              }
              placeholder="/about-us"
            />
          </label>

          <label className="admin-form-field">
            <span>Background Color</span>
            <input
              type="text"
              value={section.data?.backgroundColor || "#ffffff"}
              onChange={(event) =>
                updateDataField("backgroundColor", event.target.value)
              }
              placeholder="#ffffff"
            />
          </label>

          <label className="admin-form-field">
            <span>Status</span>
            <select
              value={section.status || "active"}
              onChange={(event) =>
                updateSectionField("status", event.target.value)
              }
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <AdminMediaSelectorModal
          isOpen={Boolean(mediaSelectorField)}
          selectedUrl={section.data?.[mediaSelectorField] || ""}
          onSelect={handleSelectMedia}
          onClose={() => setMediaSelectorField("")}
        />
      </div>
    );
  }

  if (section.type === "rich_text") {
    return (
      <div className="admin-section-editor">
        <h3>Rich Text Fields</h3>

        <div className="admin-form-grid">
          <label className="admin-form-field admin-form-field--wide">
            <span>Content</span>
            <textarea
              value={section.data?.content || ""}
              onChange={(event) =>
                updateDataField("content", event.target.value)
              }
              placeholder="Write rich text content here..."
            />
          </label>

          <label className="admin-form-field">
            <span>Background Color</span>
            <input
              type="text"
              value={section.data?.backgroundColor || "#ffffff"}
              onChange={(event) =>
                updateDataField("backgroundColor", event.target.value)
              }
              placeholder="#ffffff"
            />
          </label>

          <label className="admin-form-field">
            <span>Container Width</span>
            <select
              value={section.data?.containerWidth || "Boxed"}
              onChange={(event) =>
                updateDataField("containerWidth", event.target.value)
              }
            >
              {containerWidthOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-form-field">
            <span>Status</span>
            <select
              value={section.status || "active"}
              onChange={(event) =>
                updateSectionField("status", event.target.value)
              }
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-section-editor">
      <h3>Section fields coming soon</h3>
      <p>
        Detailed fields for this section type will be added in the next builder
        phase.
      </p>
    </div>
  );
};

export default AdminSectionEditor;