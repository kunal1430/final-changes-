import "../styles/b2b.css";

import B2BLayout from "../layouts/B2BLayout";

import EnterpriseSearch from "../components/search/EnterpriseSearch";
import B2BQuickActions from "../components/home/B2BQuickActions";
import B2BCategoryGrid from "../components/categories/B2BCategoryGrid";
import B2BManufacturerGrid from "../components/manufacturers/B2BManufacturerGrid";
import B2BIndustryGrid from "../components/home/B2BIndustryGrid";
import B2BFeaturedProductsTable from "../components/home/B2BFeaturedProductsTable";

function B2BHome() {
  return (
    <B2BLayout>
      <div className="b2b-home">
        <EnterpriseSearch />

        <B2BQuickActions />

        <B2BCategoryGrid />

        <B2BManufacturerGrid />

        <B2BFeaturedProductsTable />

        <B2BIndustryGrid />
      </div>
    </B2BLayout>
  );
}

export default B2BHome;