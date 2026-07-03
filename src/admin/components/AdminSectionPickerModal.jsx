const sectionOptions = [
  {
    type: "hero_banner",
    title: "Hero Banner",
    description:
      "Large banner section with heading, subheading, background image, buttons, overlay, and alignment.",
  },
  {
    type: "text_with_image",
    title: "Text With Image",
    description:
      "Two-column content section with text, image, button, image position, and background color.",
  },
  {
    type: "rich_text",
    title: "Rich Text",
    description:
      "Flexible content block for long text, formatted content, descriptions, and CMS copy.",
  },
  {
    type: "product_grid",
    title: "Product Grid",
    description:
      "Display products manually, by category, brand, latest products, or featured products.",
  },
  {
    type: "category_grid",
    title: "Category Grid",
    description:
      "Display selected product categories in grid or carousel format.",
  },
  {
    type: "cta",
    title: "CTA Section",
    description:
      "Call-to-action section with heading, description, button, background image, and alignment.",
  },
  {
    type: "faq",
    title: "FAQ Section",
    description:
      "Frequently asked questions section with question and answer items.",
  },
];

const AdminSectionPickerModal = ({
  isOpen,
  selectedType,
  onSelectType,
  onAdd,
  onClose,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="admin-modal-backdrop">
      <section className="admin-section-picker-modal">
        <div className="admin-section-picker-modal__header">
          <div>
            <h2>Add Section</h2>
            <p>Select a section type to add to this page.</p>
          </div>

          <button
            type="button"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="Close add section modal"
          >
            ×
          </button>
        </div>

        <div className="admin-section-picker-grid">
          {sectionOptions.map((section) => {
            const isActive = selectedType === section.type;

            return (
              <button
                key={section.type}
                type="button"
                className={`admin-section-picker-card ${
                  isActive ? "admin-section-picker-card--active" : ""
                }`}
                onClick={() => onSelectType(section.type)}
              >
                <span className="admin-section-picker-card__title">
                  {section.title}
                </span>

                <span className="admin-section-picker-card__description">
                  {section.description}
                </span>
              </button>
            );
          })}
        </div>

        <div className="admin-section-picker-modal__actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="button" className="admin-primary-button" onClick={onAdd}>
            Add Selected Section
          </button>
        </div>
      </section>
    </div>
  );
};

export default AdminSectionPickerModal;