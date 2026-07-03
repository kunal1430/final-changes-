import {
  monitorCartSmallIcon,
  gamepadCartSmallIcon,
  fiveStarIcon,
  fourStarIcon,
} from "../assets/icons";

import {
  jblImage,
  speakersImage,
  iphoneImage,
  ps5Image,
  womanHatImage,
  appleLogoImage,
  gucciPerfumeImage,
} from "../assets/homeImages";

export const products = [
  {
    id: "iphone",
    name: "iPhone 14 Series",
    originalPrice: 1200,
    discountPercent: 10,
    image: iphoneImage,
    category: "Phones",
    ratingIcon: fiveStarIcon,
    reviewCount: 88,
  },
  {
    id: "jbl-speaker",
    name: "JBL Speaker",
    originalPrice: 400,
    discountPercent: 25,
    image: jblImage,
    category: "Audio",
    ratingIcon: fiveStarIcon,
    reviewCount: 75,
  },
  {
    id: "ps5",
    name: "PlayStation 5",
    originalPrice: 700,
    image: ps5Image,
    category: "Gaming",
    ratingIcon: fiveStarIcon,
    reviewCount: 99,
  },
  {
    id: "gucci-perfume",
    name: "Gucci Perfume",
    originalPrice: 960,
    discountPercent: 30,
    image: gucciPerfumeImage,
    category: "Perfume",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "havic-gamepad",
    name: "HAVIT HV-G92 Gamepad",
    originalPrice: 160,
    discountPercent: 40,
    image: gamepadCartSmallIcon,
    category: "Gaming",
    ratingIcon: fiveStarIcon,
    reviewCount: 88,
  },
  {
    id: "keyboard",
    name: "AK-900 Wired Keyboard",
    originalPrice: 1160,
    discountPercent: 35,
    image: monitorCartSmallIcon,
    category: "Gaming",
    ratingIcon: fourStarIcon,
    reviewCount: 75,
  },
  {
    id: "ips-monitor",
    name: "IPS LCD Gaming Monitor",
    originalPrice: 400,
    discountPercent: 30,
    image: monitorCartSmallIcon,
    category: "Gaming",
    ratingIcon: fiveStarIcon,
    reviewCount: 99,
  },
  {
    id: "comfort-chair",
    name: "S-Series Comfort Chair",
    originalPrice: 400,
    discountPercent: 25,
    image: womanHatImage,
    category: "Home",
    ratingIcon: fiveStarIcon,
    reviewCount: 99,
  },
  {
    id: "north-coat",
    name: "The north coat",
    originalPrice: 360,
    discountPercent: 28,
    image: womanHatImage,
    category: "Fashion",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "gucci-bag",
    name: "Gucci duffle bag",
    originalPrice: 1160,
    discountPercent: 17,
    image: gucciPerfumeImage,
    category: "Fashion",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "rgb-cooler",
    name: "RGB liquid CPU Cooler",
    originalPrice: 170,
    discountPercent: 6,
    image: speakersImage,
    category: "Gaming",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "small-bookshelf",
    name: "Small BookSelf",
    originalPrice: 360,
    image: speakersImage,
    category: "Home",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "dog-food",
    name: "Breed Dry Dog Food",
    originalPrice: 100,
    image: gucciPerfumeImage,
    category: "Pets",
    ratingIcon: fourStarIcon,
    reviewCount: 35,
  },
  {
    id: "canon-camera",
    name: "CANON EOS DSLR Camera",
    originalPrice: 360,
    image: iphoneImage,
    category: "Camera",
    ratingIcon: fiveStarIcon,
    reviewCount: 95,
  },
  {
    id: "asus-laptop",
    name: "ASUS FHD Gaming Laptop",
    originalPrice: 700,
    image: appleLogoImage,
    category: "Computers",
    ratingIcon: fiveStarIcon,
    reviewCount: 325,
  },
  {
    id: "curology-set",
    name: "Curology Product Set",
    originalPrice: 500,
    image: gucciPerfumeImage,
    category: "Beauty",
    ratingIcon: fourStarIcon,
    reviewCount: 145,
  },
  {
    id: "kids-car",
    name: "Kids Electric Car",
    originalPrice: 960,
    badgeType: "new",
    image: ps5Image,
    category: "Toys",
    ratingIcon: fiveStarIcon,
    reviewCount: 65,
  },
  {
    id: "soccer-cleats",
    name: "Jr. Zoom Soccer Cleats",
    originalPrice: 1160,
    image: womanHatImage,
    category: "Sports",
    ratingIcon: fiveStarIcon,
    reviewCount: 35,
  },
  {
    id: "gp11-gamepad",
    name: "GP11 Shooter USB Gamepad",
    originalPrice: 660,
    badgeType: "new",
    image: gamepadCartSmallIcon,
    category: "Gaming",
    ratingIcon: fourStarIcon,
    reviewCount: 55,
  },
  {
    id: "quilted-jacket",
    name: "Quilted Satin Jacket",
    originalPrice: 660,
    image: womanHatImage,
    category: "Fashion",
    ratingIcon: fiveStarIcon,
    reviewCount: 55,
  },
];

export const wishlistProducts = products.slice(8, 12);

export const justForYouProducts = products.slice(14, 18);

export const getProductById = (productId) => {
  return products.find((product) => product.id === productId);
};

export const getProductPrice = (product) => {
  if (!product?.discountPercent) {
    return product?.originalPrice || 0;
  }

  return Math.round(
    product.originalPrice -
      (product.originalPrice * product.discountPercent) / 100
  );
};