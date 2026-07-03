const AdminModal = ({
  isOpen,
  title,
  subtitle,
  children,
  footer,
  onClose,
  size = "md",
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="admin-modal-backdrop">
      <section className={`admin-common-modal admin-common-modal--${size}`}>
        <div className="admin-common-modal__header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>

          <button
            type="button"
            className="admin-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="admin-common-modal__body">{children}</div>

        {footer && <div className="admin-common-modal__footer">{footer}</div>}
      </section>
    </div>
  );
};

export default AdminModal;