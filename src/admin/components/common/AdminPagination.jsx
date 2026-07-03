const AdminPagination = ({
  showing,
  total,
  onPrevious,
  onNext,
  previousDisabled = true,
  nextDisabled = true,
  label = "records",
}) => {
  return (
    <div className="admin-pagination">
      <span>
        Showing {showing} of {total} {label}
      </span>

      <div className="admin-pagination__buttons">
        <button type="button" disabled={previousDisabled} onClick={onPrevious}>
          Previous
        </button>

        <button type="button" disabled={nextDisabled} onClick={onNext}>
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminPagination;