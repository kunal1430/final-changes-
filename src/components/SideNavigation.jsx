import { useEffect, useState } from "react";

const menuData = [
  {
    id: "womens-fashion",
    label: "Women's Fashion",
    url: "/fashion/women",
    children: [
      {
        id: "women-clothing",
        label: "Clothing",
        url: "/fashion/women/clothing",
        children: [
          { id: "casual-dresses", label: "Casual Dresses", url: "/fashion/women/clothing/casual-dresses" },
          { id: "party-dresses", label: "Party Dresses", url: "/fashion/women/clothing/party-dresses" },
          { id: "tops", label: "Tops", url: "/fashion/women/clothing/tops" },
          { id: "t-shirts", label: "T-Shirts", url: "/fashion/women/clothing/t-shirts" },
          { id: "shirts", label: "Shirts", url: "/fashion/women/clothing/shirts" },
          { id: "hoodies-sweatshirts", label: "Hoodies & Sweatshirts", url: "/fashion/women/clothing/hoodies-sweatshirts" },
          { id: "sweaters", label: "Sweaters", url: "/fashion/women/clothing/sweaters" },
          { id: "jackets", label: "Jackets", url: "/fashion/women/clothing/jackets" },
          { id: "blazers", label: "Blazers", url: "/fashion/women/clothing/blazers" },
          { id: "jeans", label: "Jeans", url: "/fashion/women/clothing/jeans" },
          { id: "pants", label: "Pants", url: "/fashion/women/clothing/pants" },
          { id: "shorts", label: "Shorts", url: "/fashion/women/clothing/shorts" },
          { id: "skirts", label: "Skirts", url: "/fashion/women/clothing/skirts" },
          { id: "ethnic-wear", label: "Ethnic Wear", url: "/fashion/women/clothing/ethnic-wear" },
          { id: "sarees", label: "Sarees", url: "/fashion/women/clothing/sarees" },
          { id: "activewear", label: "Activewear", url: "/fashion/women/clothing/activewear" },
        ],
      },
      {
        id: "women-shoes",
        label: "Shoes",
        url: "/fashion/women/shoes",
        children: [
          { id: "sneakers", label: "Sneakers", url: "/fashion/women/shoes/sneakers" },
          { id: "running-shoes", label: "Running Shoes", url: "/fashion/women/shoes/running-shoes" },
          { id: "flats", label: "Flats", url: "/fashion/women/shoes/flats" },
          { id: "sandals", label: "Sandals", url: "/fashion/women/shoes/sandals" },
          { id: "heels", label: "Heels", url: "/fashion/women/shoes/heels" },
          { id: "slippers", label: "Slippers", url: "/fashion/women/shoes/slippers" },
        ],
      },
      {
        id: "women-bags",
        label: "Bags",
        url: "/fashion/women/bags",
        children: [
          { id: "handbags", label: "Handbags", url: "/fashion/women/bags/handbags" },
          { id: "tote-bags", label: "Tote Bags", url: "/fashion/women/bags/tote-bags" },
          { id: "crossbody-bags", label: "Crossbody Bags", url: "/fashion/women/bags/crossbody-bags" },
          { id: "shoulder-bags", label: "Shoulder Bags", url: "/fashion/women/bags/shoulder-bags" },
          { id: "backpacks", label: "Backpacks", url: "/fashion/women/bags/backpacks" },
        ],
      },
      {
        id: "women-jewelry",
        label: "Jewelry",
        url: "/fashion/women/jewelry",
        children: [
          { id: "necklaces", label: "Necklaces", url: "/fashion/women/jewelry/necklaces" },
          { id: "earrings", label: "Earrings", url: "/fashion/women/jewelry/earrings" },
          { id: "rings", label: "Rings", url: "/fashion/women/jewelry/rings" },
          { id: "bracelets", label: "Bracelets", url: "/fashion/women/jewelry/bracelets" },
          { id: "anklets", label: "Anklets", url: "/fashion/women/jewelry/anklets" },
          { id: "jewelry-sets", label: "Jewelry Sets", url: "/fashion/women/jewelry/jewelry-sets" },
        ],
      },
      {
        id: "women-accessories",
        label: "Accessories",
        url: "/fashion/women/accessories",
        children: [
          { id: "watches", label: "Watches", url: "/fashion/women/accessories/watches" },
          { id: "sunglasses", label: "Sunglasses", url: "/fashion/women/accessories/sunglasses" },
          { id: "belts", label: "Belts", url: "/fashion/women/accessories/belts" },
          { id: "hair-accessories", label: "Hair Accessories", url: "/fashion/women/accessories/hair-accessories" },
          { id: "hats-caps", label: "Hats & Caps", url: "/fashion/women/accessories/hats-caps" },
        ],
      },
    ],
  },
  {
    id: "mens-fashion",
    label: "Men's Fashion",
    url: "/fashion/men",
    children: [
      {
        id: "men-clothing",
        label: "Clothing",
        url: "/fashion/men/clothing",
        children: [
          { id: "t-shirts", label: "T-Shirts", url: "/fashion/men/clothing/t-shirts" },
          { id: "casual-shirts", label: "Casual Shirts", url: "/fashion/men/clothing/casual-shirts" },
          { id: "formal-shirts", label: "Formal Shirts", url: "/fashion/men/clothing/formal-shirts" },
          { id: "hoodies-sweatshirts", label: "Hoodies & Sweatshirts", url: "/fashion/men/clothing/hoodies-sweatshirts" },
          { id: "sweaters", label: "Sweaters", url: "/fashion/men/clothing/sweaters" },
          { id: "jackets", label: "Jackets", url: "/fashion/men/clothing/jackets" },
          { id: "blazers", label: "Blazers", url: "/fashion/men/clothing/blazers" },
          { id: "suits", label: "Suits", url: "/fashion/men/clothing/suits" },
          { id: "jeans", label: "Jeans", url: "/fashion/men/clothing/jeans" },
          { id: "trousers", label: "Trousers", url: "/fashion/men/clothing/trousers" },
          { id: "joggers", label: "Joggers", url: "/fashion/men/clothing/joggers" },
          { id: "shorts", label: "Shorts", url: "/fashion/men/clothing/shorts" },
          { id: "traditional-wear", label: "Traditional Wear", url: "/fashion/men/clothing/traditional-wear" },
          { id: "activewear", label: "Activewear", url: "/fashion/men/clothing/activewear" },
          { id: "innerwear", label: "Innerwear", url: "/fashion/men/clothing/innerwear" },
        ],
      },
      {
        id: "men-footwear",
        label: "Footwear",
        url: "/fashion/men/footwear",
        children: [
          { id: "sneakers", label: "Sneakers", url: "/fashion/men/footwear/sneakers" },
          { id: "running-shoes", label: "Running Shoes", url: "/fashion/men/footwear/running-shoes" },
          { id: "formal-shoes", label: "Formal Shoes", url: "/fashion/men/footwear/formal-shoes" },
          { id: "loafers", label: "Loafers", url: "/fashion/men/footwear/loafers" },
          { id: "boots", label: "Boots", url: "/fashion/men/footwear/boots" },
          { id: "sandals", label: "Sandals", url: "/fashion/men/footwear/sandals" },
          { id: "slippers", label: "Slippers", url: "/fashion/men/footwear/slippers" },
        ],
      },
      {
        id: "men-bags",
        label: "Bags",
        url: "/fashion/men/bags",
        children: [
          { id: "backpacks", label: "Backpacks", url: "/fashion/men/bags/backpacks" },
          { id: "laptop-bags", label: "Laptop Bags", url: "/fashion/men/bags/laptop-bags" },
          { id: "wallets", label: "Wallets", url: "/fashion/men/bags/wallets" },
          { id: "travel-bags", label: "Travel Bags", url: "/fashion/men/bags/travel-bags" },
        ],
      },
      {
        id: "men-accessories",
        label: "Accessories",
        url: "/fashion/men/accessories",
        children: [
          { id: "watches", label: "Watches", url: "/fashion/men/accessories/watches" },
          { id: "sunglasses", label: "Sunglasses", url: "/fashion/men/accessories/sunglasses" },
          { id: "belts", label: "Belts", url: "/fashion/men/accessories/belts" },
          { id: "ties", label: "Ties", url: "/fashion/men/accessories/ties" },
          { id: "cufflinks", label: "Cufflinks", url: "/fashion/men/accessories/cufflinks" },
          { id: "caps", label: "Caps", url: "/fashion/men/accessories/caps" },
        ],
      },
      {
        id: "men-grooming",
        label: "Grooming",
        url: "/fashion/men/grooming",
        children: [
          { id: "beard-care", label: "Beard Care", url: "/fashion/men/grooming/beard-care" },
          { id: "perfumes", label: "Perfumes", url: "/fashion/men/grooming/perfumes" },
          { id: "skincare", label: "Skincare", url: "/fashion/men/grooming/skincare" },
        ],
      },
    ],
  },
  {
    id: "electronics",
    label: "Electronics",
    url: "/electronics",
    children: [
      {
        id: "mobiles-tablets",
        label: "Mobiles & Tablets",
        url: "/electronics/mobiles-tablets",
        children: [
          { id: "smartphones", label: "Smartphones", url: "/electronics/mobiles-tablets/smartphones" },
          { id: "tablets", label: "Tablets", url: "/electronics/mobiles-tablets/tablets" },
          { id: "smartwatches", label: "Smartwatches", url: "/electronics/mobiles-tablets/smartwatches" },
          { id: "fitness-bands", label: "Fitness Bands", url: "/electronics/mobiles-tablets/fitness-bands" },
          { id: "mobile-accessories", label: "Mobile Accessories", url: "/electronics/mobiles-tablets/mobile-accessories" },
          { id: "cases-covers", label: "Cases & Covers", url: "/electronics/mobiles-tablets/cases-covers" },
          { id: "power-banks", label: "Power Banks", url: "/electronics/mobiles-tablets/power-banks" },
        ],
      },
      {
        id: "appliances",
        label: "Appliances",
        url: "/electronics/appliances",
        children: [
          { id: "refrigerators", label: "Refrigerators", url: "/electronics/appliances/refrigerators" },
          { id: "washing-machines", label: "Washing Machines", url: "/electronics/appliances/washing-machines" },
          { id: "air-conditioners", label: "Air Conditioners", url: "/electronics/appliances/air-conditioners" },
          { id: "vacuum-cleaners", label: "Vacuum Cleaners", url: "/electronics/appliances/vacuum-cleaners" },
          { id: "water-heaters", label: "Water Heaters", url: "/electronics/appliances/water-heaters" },
          { id: "air-purifiers", label: "Air Purifiers", url: "/electronics/appliances/air-purifiers" },
        ],
      },
      {
        id: "computers",
        label: "Computers",
        url: "/electronics/computers",
        children: [
          { id: "laptops", label: "Laptops", url: "/electronics/computers/laptops" },
          { id: "gaming-laptops", label: "Gaming Laptops", url: "/electronics/computers/gaming-laptops" },
          { id: "monitors", label: "Monitors", url: "/electronics/computers/monitors" },
          { id: "keyboards", label: "Keyboards", url: "/electronics/computers/keyboards" },
          { id: "printers", label: "Printers", url: "/electronics/computers/printers" },
          { id: "storage-devices", label: "Storage Devices", url: "/electronics/computers/storage-devices" },
          { id: "networking-devices", label: "Networking Devices", url: "/electronics/computers/networking-devices" },
        ],
      },
      {
        id: "gaming",
        label: "Gaming",
        url: "/electronics/gaming",
        children: [
          { id: "gaming-consoles", label: "Gaming Consoles", url: "/electronics/gaming/gaming-consoles" },
          { id: "gaming-pcs", label: "Gaming PCs", url: "/electronics/gaming/gaming-pcs" },
          { id: "controllers", label: "Controllers", url: "/electronics/gaming/controllers" },
          { id: "vr-headsets", label: "VR Headsets", url: "/electronics/gaming/vr-headsets" },
          { id: "gaming-chairs", label: "Gaming Chairs", url: "/electronics/gaming/gaming-chairs" },
          { id: "gaming-accessories", label: "Gaming Accessories", url: "/electronics/gaming/gaming-accessories" },
        ],
      },
      {
        id: "audio",
        label: "Audio",
        url: "/electronics/audio",
        children: [
          { id: "earbuds", label: "Earbuds", url: "/electronics/audio/earbuds" },
          { id: "headphones", label: "Headphones", url: "/electronics/audio/headphones" },
          { id: "speakers", label: "Speakers", url: "/electronics/audio/speakers" },
          { id: "microphones", label: "Microphones", url: "/electronics/audio/microphones" },
        ],
      },
      {
        id: "cameras",
        label: "Cameras",
        url: "/electronics/cameras",
        children: [
          { id: "dslr-cameras", label: "DSLR Cameras", url: "/electronics/cameras/dslr-cameras" },
          { id: "mirrorless-cameras", label: "Mirrorless Cameras", url: "/electronics/cameras/mirrorless-cameras" },
          { id: "action-cameras", label: "Action Cameras", url: "/electronics/cameras/action-cameras" },
          { id: "security-cameras", label: "Security Cameras", url: "/electronics/cameras/security-cameras" },
          { id: "camera-lenses", label: "Camera Lenses", url: "/electronics/cameras/camera-lenses" },
        ],
      },
      {
        id: "tv-entertainment",
        label: "TV & Entertainment",
        url: "/electronics/tv-entertainment",
        children: [
          { id: "smart-tvs", label: "Smart TVs", url: "/electronics/tv-entertainment/smart-tvs" },
          { id: "streaming-devices", label: "Streaming Devices", url: "/electronics/tv-entertainment/streaming-devices" },
          { id: "projectors", label: "Projectors", url: "/electronics/tv-entertainment/projectors" },
          { id: "home-theater-systems", label: "Home Theater Systems", url: "/electronics/tv-entertainment/home-theater-systems" },
        ],
      },
    ],
  },
  {
    id: "home-lifestyle",
    label: "Home & Lifestyle",
    url: "/home-lifestyle",
    children: [
      {
        id: "furniture",
        label: "Furniture",
        url: "/home-lifestyle/furniture",
        children: [
          { id: "sofas", label: "Sofas", url: "/home-lifestyle/furniture/sofas" },
          { id: "beds", label: "Beds", url: "/home-lifestyle/furniture/beds" },
          { id: "mattresses", label: "Mattresses", url: "/home-lifestyle/furniture/mattresses" },
          { id: "wardrobes", label: "Wardrobes", url: "/home-lifestyle/furniture/wardrobes" },
          { id: "dining-tables", label: "Dining Tables", url: "/home-lifestyle/furniture/dining-tables" },
          { id: "office-furniture", label: "Office Furniture", url: "/home-lifestyle/furniture/office-furniture" },
          { id: "outdoor-furniture", label: "Outdoor Furniture", url: "/home-lifestyle/furniture/outdoor-furniture" },
        ],
      },
      {
        id: "home-decor",
        label: "Home Decor",
        url: "/home-lifestyle/home-decor",
        children: [
          { id: "wall-art", label: "Wall Art", url: "/home-lifestyle/home-decor/wall-art" },
          { id: "clocks", label: "Clocks", url: "/home-lifestyle/home-decor/clocks" },
          { id: "mirrors", label: "Mirrors", url: "/home-lifestyle/home-decor/mirrors" },
          { id: "vases", label: "Vases", url: "/home-lifestyle/home-decor/vases" },
          { id: "artificial-plants", label: "Artificial Plants", url: "/home-lifestyle/home-decor/artificial-plants" },
          { id: "candles", label: "Candles", url: "/home-lifestyle/home-decor/candles" },
        ],
      },
      {
        id: "kitchen-dining",
        label: "Kitchen & Dining",
        url: "/home-lifestyle/kitchen-dining",
        children: [
          { id: "cookware", label: "Cookware", url: "/home-lifestyle/kitchen-dining/cookware" },
          { id: "bakeware", label: "Bakeware", url: "/home-lifestyle/kitchen-dining/bakeware" },
          { id: "dinner-sets", label: "Dinner Sets", url: "/home-lifestyle/kitchen-dining/dinner-sets" },
          { id: "kitchen-tools", label: "Kitchen Tools", url: "/home-lifestyle/kitchen-dining/kitchen-tools" },
          { id: "storage-containers", label: "Storage Containers", url: "/home-lifestyle/kitchen-dining/storage-containers" },
          { id: "water-bottles", label: "Water Bottles", url: "/home-lifestyle/kitchen-dining/water-bottles" },
        ],
      },
      {
        id: "bedding",
        label: "Bedding",
        url: "/home-lifestyle/bedding",
        children: [
          { id: "bed-sheets", label: "Bed Sheets", url: "/home-lifestyle/bedding/bed-sheets" },
          { id: "pillows", label: "Pillows", url: "/home-lifestyle/bedding/pillows" },
          { id: "blankets", label: "Blankets", url: "/home-lifestyle/bedding/blankets" },
          { id: "mattress-protectors", label: "Mattress Protectors", url: "/home-lifestyle/bedding/mattress-protectors" },
        ],
      },
      {
        id: "lighting",
        label: "Lighting",
        url: "/home-lifestyle/lighting",
        children: [
          { id: "ceiling-lights", label: "Ceiling Lights", url: "/home-lifestyle/lighting/ceiling-lights" },
          { id: "lamps", label: "Lamps", url: "/home-lifestyle/lighting/lamps" },
          { id: "chandeliers", label: "Chandeliers", url: "/home-lifestyle/lighting/chandeliers" },
          { id: "outdoor-lighting", label: "Outdoor Lighting", url: "/home-lifestyle/lighting/outdoor-lighting" },
        ],
      },
      {
        id: "home-improvement",
        label: "Home Improvement",
        url: "/home-lifestyle/home-improvement",
        children: [
          { id: "tools", label: "Tools", url: "/home-lifestyle/home-improvement/tools" },
          { id: "electrical-supplies", label: "Electrical Supplies", url: "/home-lifestyle/home-improvement/electrical-supplies" },
          { id: "plumbing", label: "Plumbing", url: "/home-lifestyle/home-improvement/plumbing" },
          { id: "paint-supplies", label: "Paint Supplies", url: "/home-lifestyle/home-improvement/paint-supplies" },
          { id: "hardware", label: "Hardware", url: "/home-lifestyle/home-improvement/hardware" },
        ],
      },
    ],
  },
  { id: "medicine", label: "Medicine", url: "/medicine" },
];

const SideNavigation = ({ className = "" }) => {
  const [expandedItems, setExpandedItems] = useState(new Set());

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updateState = () => {
      if (!query.matches) {
        setExpandedItems(new Set());
      }
    };

    query.addEventListener("change", updateState);
    return () => query.removeEventListener("change", updateState);
  }, []);

  const toggleItem = (itemId) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const renderMenuItem = (item, level = 1) => {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const listItemClassName = [
      "sidenav__item",
      `level-${level}`,
      hasChildren ? "has-children" : "is-leaf",
      isExpanded ? "is-open" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <li key={item.id} className={listItemClassName} data-level={level}>
        <div className="sidenav__item-header">
          <a
            href={item.url}
            className="sidenav__link"
            aria-haspopup={hasChildren ? "true" : undefined}
          >
            {item.label}
          </a>
          {hasChildren && (
            <button
              type="button"
              className="sidenav__toggle"
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label} submenu`}
              onClick={(event) => {
                event.preventDefault();
                toggleItem(item.id);
              }}
            >
              <span className="sidenav__toggle-icon">{isExpanded ? "▾" : "▸"}</span>
            </button>
          )}
        </div>

        {hasChildren && (
          <ul className={`sidenav__submenu level-${level + 1} ${isExpanded ? "is-open" : ""}`} role="group">
            {item.children.map((child) => renderMenuItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <aside className={`${className} sidenav`} aria-label="Side navigation">
      <div className="sidenav__title">Exclusive</div>
      <nav className="sidenav__nav" aria-label="Category navigation">
        <ul className="sidenav__list">{menuData.map((item) => renderMenuItem(item, 1))}</ul>
      </nav>
    </aside>
  );
};

export default SideNavigation;