const actions = [
  {
    title: "Quick Order",
    description: "Enter SKUs and quantities directly",
    link: "/b2b/quick-order",
  },
  {
    title: "Upload BOM",
    description: "Upload bill of materials for bulk procurement",
    link: "/b2b/upload-bom",
  },
  {
    title: "Request RFQ",
    description: "Get custom pricing from sales team",
    link: "/b2b/rfq",
  },
  {
    title: "Technical Support",
    description: "Talk with product specialists",
    link: "/b2b/support",
  },
];

function B2BQuickActions() {
  return (
    <section className="b2b-home-section">
      <div className="b2b-section-heading">
        <span className="b2b-section-marker" />
        Procurement Tools
      </div>

      <h2 className="b2b-section-title">
        Quick Actions
      </h2>

      <div className="b2b-quick-actions">
        {actions.map((action) => (
          <a
            key={action.title}
            href={action.link}
            className="b2b-quick-action-card"
          >
            <h3>{action.title}</h3>

            <p>{action.description}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export default B2BQuickActions;