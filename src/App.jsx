import "./App.css";

import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Account from "./pages/Account";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import ProductDetails from "./pages/ProductDetails";
import NotFound from "./pages/NotFound";
import Preview from "./Preview";


import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminPages from "./admin/pages/AdminPages";
import AdminProducts from "./admin/pages/AdminProducts";
import AdminCategories from "./admin/pages/AdminCategories";
import AdminMedia from "./admin/pages/AdminMedia";
import AdminApprovals from "./admin/pages/AdminApprovals";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminSettings from "./admin/pages/AdminSettings";
import AdminBrands from "./admin/pages/AdminBrands";
import AdminMenuManager from "./admin/pages/AdminMenuManager";
import AdminOrders from "./admin/pages/AdminOrders";
import AdminVendors from "./admin/pages/AdminVendors";
import AdminFormSubmissions from "./admin/pages/AdminFormSubmissions";
import AdminSEOManager from "./admin/pages/AdminSEOManager";
import AdminRedirects from "./admin/pages/AdminRedirects";
import AdminAttributes from "./admin/pages/AdminAttributes";
import AdminCompanies from "./admin/pages/AdminCompanies";
import AdminCompanyUsers from "./admin/pages/AdminCompanyUsers";
import AdminFooterManager from "./admin/pages/AdminFooterManager";
import AdminRFQs from "./admin/pages/AdminRFQs";
import AdminNotifications from "./admin/pages/AdminNotifications";
import AdminAuditLogs from "./admin/pages/AdminAuditLogs";
import AdminPageForm from "./admin/pages/AdminPageForm";
import AdminProductForm from "./admin/pages/AdminProductForm";
import AdminRouteGuard from "./admin/components/AdminRouteGuard";
import { adminActions, adminModules } from "./admin/utils/adminAccess";



import B2BHome from "./b2b/pages/B2BHome";
import Products from "./b2b/pages/Products";
import B2BProductDetails from "./b2b/pages/ProductDetails";
import RFQ from "./b2b/pages/RFQ";
import RFQHistory from "./b2b/pages/RFQHistory";
import B2BAccount from "./b2b/pages/Account";
import QuickOrder from "./b2b/pages/QuickOrder";
import Orders from "./b2b/pages/Orders";
import OrderDetails from "./b2b/pages/OrderDetails";
import B2BCart from "./b2b/pages/Cart";
import B2BCheckout from "./b2b/pages/Checkout";
import SavedProducts from "./b2b/pages/SavedProducts";
import Manufacturers from "./b2b/pages/Manufacturers";
import ManufacturerDetails from "./b2b/pages/ManufacturerDetails";
import CategoryPage from "./b2b/pages/CategoriesPage";
import IndustryDetails from "./b2b/pages/IndustryDetails";
import Industries from "./b2b/pages/Industries";
import B2BSearchResults from "./b2b/pages/SearchResults";
import MyOrders from "./pages/MyOrders";
import MyCancellations from "./pages/MyCancellations";
import MyReviews from "./pages/MyReviews";
import SearchResults from "./pages/SearchResults";


const withAdminGuard = (moduleName, element, action = adminActions.VIEW) => {
  return (
    <AdminRouteGuard moduleName={moduleName} action={action}>
      {element}
    </AdminRouteGuard>
  );
};

function App() {
  const currentPath = window.location.pathname;

  /* =========================================================
     Admin Panel Routes
     ========================================================= */

  if (currentPath === "/admin/login") {
    return <AdminLogin />;
  }

  if (currentPath === "/admin" || currentPath === "/admin/dashboard") {
    return withAdminGuard(adminModules.DASHBOARD, <AdminDashboard />);
  }

  if (currentPath === "/admin/pages") {
    return withAdminGuard(adminModules.PAGES, <AdminPages />);
  }

  if (currentPath === "/admin/pages/new") {
    return withAdminGuard(
      adminModules.PAGES,
      <AdminPageForm mode="create" />,
      adminActions.CREATE
    );
  }

  if (
    currentPath.startsWith("/admin/pages/") &&
    currentPath.endsWith("/edit")
  ) {
    const pageId = currentPath
      .replace("/admin/pages/", "")
      .replace("/edit", "");

    return withAdminGuard(
      adminModules.PAGES,
      <AdminPageForm mode="edit" pageId={pageId} />,
      adminActions.EDIT
    );
  }

  if (currentPath === "/admin/products") {
    return withAdminGuard(adminModules.PRODUCTS, <AdminProducts />);
  }

  if (currentPath === "/admin/products/new") {
    return withAdminGuard(
      adminModules.PRODUCTS,
      <AdminProductForm mode="create" />,
      adminActions.CREATE
    );
  }

  if (
    currentPath.startsWith("/admin/products/") &&
    currentPath.endsWith("/edit")
  ) {
    const productId = currentPath
      .replace("/admin/products/", "")
      .replace("/edit", "");

    return withAdminGuard(
      adminModules.PRODUCTS,
      <AdminProductForm mode="edit" productId={productId} />,
      adminActions.EDIT
    );
  }

  if (currentPath === "/admin/categories") {
    return withAdminGuard(adminModules.CATEGORIES, <AdminCategories />);
  }

  if (currentPath === "/admin/media") {
    return withAdminGuard(adminModules.MEDIA, <AdminMedia />);
  }

  if (currentPath === "/admin/approvals") {
    return withAdminGuard(adminModules.APPROVALS, <AdminApprovals />);
  }

  if (currentPath === "/admin/users") {
    return withAdminGuard(adminModules.USERS, <AdminUsers />);
  }

  if (currentPath === "/admin/menu") {
    return withAdminGuard(adminModules.MENU, <AdminMenuManager />);
  }

  if (currentPath === "/admin/brands") {
    return withAdminGuard(adminModules.BRANDS, <AdminBrands />);
  }

  if (currentPath === "/admin/attributes") {
    return withAdminGuard(adminModules.ATTRIBUTES, <AdminAttributes />);
  }

  if (currentPath === "/admin/companies") {
    return withAdminGuard(adminModules.COMPANIES, <AdminCompanies />);
  }

  if (currentPath === "/admin/company-users") {
    return withAdminGuard(adminModules.COMPANY_USERS, <AdminCompanyUsers />);
  }

  if (currentPath === "/admin/footer") {
    return withAdminGuard(adminModules.FOOTER, <AdminFooterManager />);
  }

  if (currentPath === "/admin/rfqs") {
    return withAdminGuard(adminModules.RFQS, <AdminRFQs />);
  }

  if (currentPath === "/admin/notifications") {
    return withAdminGuard(adminModules.NOTIFICATIONS, <AdminNotifications />);
  }

  if (currentPath === "/admin/audit-logs") {
    return withAdminGuard(adminModules.AUDIT_LOGS, <AdminAuditLogs />);
  }

  if (currentPath === "/admin/orders") {
    return withAdminGuard(adminModules.ORDERS, <AdminOrders />);
  }

  if (currentPath === "/admin/vendors") {
    return withAdminGuard(adminModules.VENDORS, <AdminVendors />);
  }

  if (currentPath === "/admin/form-submissions") {
    return withAdminGuard(adminModules.FORM_SUBMISSIONS, <AdminFormSubmissions />);
  }

  if (currentPath === "/admin/seo") {
    return withAdminGuard(adminModules.SEO, <AdminSEOManager />);
  }

  if (currentPath === "/admin/redirects") {
    return withAdminGuard(adminModules.REDIRECTS, <AdminRedirects />);
  }

  if (currentPath === "/admin/settings") {
    return withAdminGuard(adminModules.SETTINGS, <AdminSettings />);
  }



/* =========================================================
   B2B Storefront Routes
   ========================================================= */

if (currentPath === "/b2b") {
  return <B2BHome />;
}

if (currentPath === "/b2b/products") {
  return <Products />;
}

if (currentPath === "/b2b/product/mx-43025") {
  return <B2BProductDetails />;
}

if (currentPath === "/b2b/rfq") {
  return <RFQ />;
}

if (currentPath === "/b2b/rfq-history") {
  return <RFQHistory />;
}

if (currentPath === "/b2b/account") {
  return <B2BAccount />;
}

if (currentPath === "/b2b/quick-order") {
  return <QuickOrder />;
}

if (currentPath === "/b2b/orders") {
  return <Orders />;
}

if (currentPath === "/b2b/order-details") {
  return <OrderDetails />;
}

if (currentPath === "/b2b/cart") {
  return <B2BCart />;
}

if (currentPath === "/b2b/checkout") {
  return <B2BCheckout />;
}

if (currentPath === "/b2b/saved-products") {
  return <SavedProducts />;
}

if (currentPath === "/b2b/manufacturers") {
  return <Manufacturers />;
}

if (currentPath.startsWith("/b2b/manufacturer/")) {
  return <ManufacturerDetails />;
}

if (currentPath.startsWith("/b2b/category/")) {
  return <CategoryPage />;
}

if (currentPath.startsWith("/b2b/industry/")) {
  return <IndustryDetails />;
}

if (currentPath === "/b2b/industries") {
  return <Industries />;
}

if (currentPath === "/b2b/search") {
  return <B2BSearchResults />;
}







  /* =========================================================
     Public Storefront Routes
     ========================================================= */

  if (currentPath === "/") {
    return <Home />;
  }

  if (currentPath === "/login") {
    return <Login />;
  }

  if (currentPath === "/signup") {
    return <SignUp />;
  }

  if (currentPath === "/about") {
    return <About />;
  }

  if (currentPath === "/contact") {
    return <Contact />;
  }

  if (currentPath === "/account") {
    return <Account />;
  }

  if (currentPath === "/my-orders") {
    return <MyOrders />;
  }

  if (currentPath === "/my-cancellations") {
    return <MyCancellations />;
  }

  if (currentPath === "/my-reviews") {
    return <MyReviews />;
  }

  if (currentPath === "/cart") {
    return <Cart />;
  }

  if (currentPath === "/checkout") {
    return <Checkout />;
  }

  if (currentPath === "/wishlist") {
    return <Wishlist />;
  }

  if (currentPath === "/search") {
    return <SearchResults />;
  }

  if (currentPath === "/product-details") {
    return <ProductDetails />;
  }

  if (currentPath === "/preview") {
    return <Preview />;
  }

  if (currentPath === "/404") {
    return <NotFound />;
  }


  return <NotFound />;
}


export default App;
