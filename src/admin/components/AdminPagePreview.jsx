const getSectionLabel = (sectionType = "") => {
  return sectionType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const AdminHeroPreview = ({ section }) => {
  const data = section.data || {};
  const hasBackgroundImage = Boolean(data.backgroundImage);

  return (
    <section
      className={`admin-preview-section admin-preview-hero admin-preview-hero--${String(
        data.textAlignment || "Left"
      ).toLowerCase()}`}
      style={{
        backgroundImage: hasBackgroundImage
          ? `linear-gradient(rgba(0,0,0,${
              data.overlayEnabled === "Yes" ? data.overlayOpacity || 0.4 : 0
            }), rgba(0,0,0,${
              data.overlayEnabled === "Yes" ? data.overlayOpacity || 0.4 : 0
            })), url(${data.backgroundImage})`
          : undefined,
      }}
    >
      <div className="admin-preview-hero__content">
        <p className="admin-preview-section__type">Hero Banner</p>

        <h2>{data.heading || "Hero heading will appear here"}</h2>

        {data.subheading && <h3>{data.subheading}</h3>}

        <p>
          {data.description ||
            "Hero description preview will appear here when content is added."}
        </p>

        <div className="admin-preview-button-row">
          {data.buttonText && (
            <span className="admin-preview-button">{data.buttonText}</span>
          )}

          {data.secondaryButtonText && (
            <span className="admin-preview-button admin-preview-button--ghost">
              {data.secondaryButtonText}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

const AdminTextImagePreview = ({ section }) => {
  const data = section.data || {};
  const imagePosition = data.imagePosition || "Right";

  return (
    <section
      className={`admin-preview-section admin-preview-text-image ${
        imagePosition === "Left" ? "admin-preview-text-image--reverse" : ""
      }`}
      style={{ backgroundColor: data.backgroundColor || "#ffffff" }}
    >
      <div className="admin-preview-text-image__content">
        <p className="admin-preview-section__type">Text With Image</p>

        <h2>{data.heading || "Text section heading"}</h2>

        {data.subheading && <h3>{data.subheading}</h3>}

        <p>
          {data.description ||
            "Text with image section description will appear here."}
        </p>

        {data.buttonText && (
          <span className="admin-preview-button">{data.buttonText}</span>
        )}
      </div>

      <div className="admin-preview-text-image__media">
        {data.image ? (
          <img src={data.image} alt={data.heading || "Section preview"} />
        ) : (
          <span>Image preview</span>
        )}
      </div>
    </section>
  );
};

const AdminRichTextPreview = ({ section }) => {
  const data = section.data || {};

  return (
    <section
      className={`admin-preview-section admin-preview-rich-text ${
        data.containerWidth === "Full Width"
          ? "admin-preview-rich-text--full"
          : ""
      }`}
      style={{ backgroundColor: data.backgroundColor || "#ffffff" }}
    >
      <p className="admin-preview-section__type">Rich Text</p>

      <div className="admin-preview-rich-text__content">
        {data.content || "Rich text content preview will appear here."}
      </div>
    </section>
  );
};

const AdminPagePreview = ({ pageData, device = "desktop" }) => {
  const activeSections = (pageData.sections || []).filter(
    (section) => section.status !== "inactive"
  );

  return (
    <section className="admin-page-preview">
      <div className="admin-page-preview__header">
        <div>
          <h3>{pageData.title || "Untitled Page"}</h3>
          <p>{pageData.slug || "/page-slug"}</p>
        </div>

        <span className="admin-page-preview__device">{device}</span>
      </div>

      <div
        className={`admin-page-preview__canvas admin-page-preview__canvas--${device}`}
      >
        {activeSections.length === 0 ? (
          <div className="admin-page-preview__empty">
            Add active sections to preview this page.
          </div>
        ) : (
          activeSections.map((section) => {
            if (section.type === "hero_banner") {
              return <AdminHeroPreview key={section.id} section={section} />;
            }

            if (section.type === "text_with_image") {
              return (
                <AdminTextImagePreview key={section.id} section={section} />
              );
            }

            if (section.type === "rich_text") {
              return <AdminRichTextPreview key={section.id} section={section} />;
            }

            return (
              <section key={section.id} className="admin-preview-section">
                <p className="admin-preview-section__type">
                  {getSectionLabel(section.type)}
                </p>
                <h2>{section.title}</h2>
                <p>Preview for this section type will be added later.</p>
              </section>
            );
          })
        )}
      </div>
    </section>
  );
};

export default AdminPagePreview;