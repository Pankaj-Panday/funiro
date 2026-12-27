import PageBanner from "@/components/shared/page-banner";
import ProductGridSkeleton from "@/components/shared/product-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

// The shop's own layout with grey blocks, so filtering a new URL never shows an empty page.
export default function ShopLoading() {
  return (
    <>
      <PageBanner title="Shop" />

      <div className="content-container grid gap-x-10 py-8 lg:grid-cols-[16rem_1fr] xl:gap-x-14">
        <aside aria-hidden className="hidden py-8 pr-4 lg:block">
          <Skeleton className="mb-8 h-4 w-1/3" />
          {Array.from({ length: 4 }, (_, group) => (
            <div key={group} className="border-border space-y-4 border-b py-6">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          ))}
        </aside>

        <div className="min-w-0 lg:pt-8">
          {/* Below lg the toolbar is one full-width Filters | Sort bar with the count under it. */}
          <div className="mb-8">
            <div className="border-border flex items-center justify-between lg:h-16 lg:border-b">
              <Skeleton className="hidden h-3 w-40 lg:block" />
              <Skeleton className="h-12 w-full lg:h-10 lg:w-44" />
            </div>
            <Skeleton className="mt-4 h-3 w-40 lg:hidden" />
          </div>
          <ProductGridSkeleton count={12} columns={3} />
        </div>
      </div>
      <span className="sr-only">Loading products</span>
    </>
  );
}
