import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";

const NotFound = () => {
  const handleBackHome = () => {
    window.location.href = "/signup";
  };

  return (
    <main className="not-found-page">
      <TopHeader />
      <Header activePath="/404" />

      <section className="not-found-content">
        <div className="not-found-breadcrumb">
          <a href="/" className="not-found-breadcrumb__link">
            Home
          </a>
          <span className="not-found-breadcrumb__separator">/</span>
          <span className="not-found-breadcrumb__current">404 Error</span>
        </div>

        <div className="not-found-main">
          <h1 className="not-found-title">404 Not Found</h1>

          <p className="not-found-text">
            Your visited page not found. You may go home page.
          </p>

          <Button
            type="button"
            variant="primary"
            size="md"
            className="not-found-button"
            onClick={handleBackHome}
          >
            Back to home page
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default NotFound;