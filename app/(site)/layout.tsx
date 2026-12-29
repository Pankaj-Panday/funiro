import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";

// Every shop page shares the header and footer. The brackets keep "(site)" out of the URLs; the
// login page sits in "(auth)" instead, so it opens without them.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
