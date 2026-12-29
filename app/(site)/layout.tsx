import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";

// Every shop page shares the header and footer. The brackets keep "(site)" out of the URLs; the
// login page sits in "(auth)" instead, so it opens without them. `modal` is the @modal slot: empty
// unless a /login link was clicked, then it holds the login sheet over the current page.
export default function SiteLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal?: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {modal}
    </>
  );
}
