import TopHeader from "./components/TopHeader";
import Header from "./components/Header";
import Category from "./components/Category";
import CartMainSection from "./components/CartMainSection";
import CartTotal from "./components/CartTotal";
import AccountDropdown from "./components/AccountDropdown";
import Footer from "./components/Footer";
import CartSection from "./components/CartSection";
const Preview = () => {
  return (
    <main className="preview-page">
      <TopHeader />
      <Header activePath="/signup" />

      <section className="preview-page__content">
        <Category />

        <div className="preview-page__section">
          <CartMainSection />
        </div>

        <div className="preview-page__section">
          <CartTotal />
        </div>

        <div className="preview-page__section">
          <CartSection />
        </div>

        <div className="preview-page__section">
          <AccountDropdown />
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Preview;