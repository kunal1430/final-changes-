import AdminButton from "./AdminButton";
import AdminModal from "./AdminModal";

const AdminConfirmModal = ({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
}) => {
  return (
    <AdminModal
      isOpen={isOpen}
      title={title}
      subtitle={message}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <AdminButton variant="secondary" onClick={onCancel}>
            {cancelText}
          </AdminButton>

          <AdminButton variant={variant} onClick={onConfirm}>
            {confirmText}
          </AdminButton>
        </>
      }
    />
  );
};

export default AdminConfirmModal;