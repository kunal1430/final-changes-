import B2BHeader from "../components/header/B2BHeader";

function B2BLayout({ children }) {
  return (
    <>
      <B2BHeader />

      <main>{children}</main>
    </>
  );
}

export default B2BLayout;