const statusToneMap = {
  draft: "neutral",
  in_review: "warning",
  approved: "success",
  published: "success",
  rejected: "danger",
  archived: "muted",
  pending: "warning",
  active: "success",
  inactive: "muted",
};

const formatStatusLabel = (status = "") => {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const AdminStatusBadge = ({ status }) => {
  const normalizedStatus = String(status || "").toLowerCase();
  const tone = statusToneMap[normalizedStatus] || "neutral";

  return (
    <span className={`admin-status-badge admin-status-badge--${tone}`}>
      {formatStatusLabel(normalizedStatus)}
    </span>
  );
};

export default AdminStatusBadge;