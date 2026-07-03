const documents = [
  {
    name: "MX-43025-Datasheet.pdf",
    type: "Datasheet",
  },
  {
    name: "MX-43025-CAD.step",
    type: "CAD Model",
  },
  {
    name: "Compliance-Certificate.pdf",
    type: "Certificate",
  },
];

function B2BDocumentsSection() {
  return (
    <section className="b2b-documents">
      <h2>Documents & Downloads</h2>

      <div className="b2b-documents-list">
        {documents.map((doc) => (
          <div
            key={doc.name}
            className="b2b-document-card"
          >
            <div>
              <strong>{doc.type}</strong>

              <p>{doc.name}</p>
            </div>

            <button className="b2b-download-btn">
              Download
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default B2BDocumentsSection;