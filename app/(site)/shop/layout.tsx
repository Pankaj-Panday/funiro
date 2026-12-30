import PageBanner from "@/components/shared/page-banner";

// The banner lives here, above the loading skeleton, so it stays mounted when the products
// arrive (or the filters change) instead of playing its entrance a second time.
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBanner title="Shop" />
      {children}
    </>
  );
}
