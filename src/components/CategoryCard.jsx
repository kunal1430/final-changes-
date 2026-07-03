const CategoryCard = ({
  label,
  Icon,
  active = false,
  onClick,
  className = "",
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        group flex h-[145px] w-[170px] flex-col items-center justify-center
        rounded-[4px] border transition-all duration-200 ease-in-out
        ${
          active
            ? "border-[#DB4444] bg-[#DB4444] text-white"
            : "border-[#B3B3B3] bg-white text-black hover:border-[#DB4444] hover:bg-[#DB4444] hover:text-white"
        }
        ${className}
      `}
    >
      {Icon && (
        <Icon
          className={`
            mb-4 h-14 w-14 transition-colors duration-200
            ${active ? "text-white" : "text-black group-hover:text-white"}
          `}
        />
      )}

      <span className="text-[16px] font-normal leading-none">
        {label}
      </span>
    </button>
  );
};

export default CategoryCard;