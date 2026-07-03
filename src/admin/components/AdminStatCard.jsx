const AdminStatCard = ({ label, value, helper, tone = "default" }) => {
  return (
    <article className={`admin-stat-card admin-stat-card--${tone}`}>
      <p className="admin-stat-card__label">{label}</p>

      <h3 className="admin-stat-card__value">{value}</h3>

      {helper && <p className="admin-stat-card__helper">{helper}</p>}
    </article>
  );
};

export default AdminStatCard;