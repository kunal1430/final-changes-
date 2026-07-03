import {
  cellPhoneIcon,
  smartwatchIcon,
  cameraIcon,
  gamepadIcon,
  headphoneIcon,
  computerIcon,
} from "../assets/icons";

const defaultCategories = [
  {
    id: 1,
    name: "Cell Phone",
    icon: cellPhoneIcon,
  },
  {
    id: 2,
    name: "Smartwatch",
    icon: smartwatchIcon,
  },
  {
    id: 3,
    name: "Camera",
    icon: cameraIcon,
  },
  {
    id: 4,
    name: "Gamepad",
    icon: gamepadIcon,
  },
  {
    id: 5,
    name: "Headphone",
    icon: headphoneIcon,
  },
  {
    id: 6,
    name: "Computer",
    icon: computerIcon,
  },
];

const Category = ({
  title = "Category",
  categories = defaultCategories,
  className = "",
}) => {
  return (
    <section className={`category-section ${className}`}>
      <h2 className="category-section__title">{title}</h2>

      <div className="category-section__box">
        <div className="category-section__list">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="category-card"
              aria-label={category.name}
            >
              <img
                src={category.icon}
                alt=""
                className="category-card__icon"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Category;