import { Skeleton } from "@/components/ui/skeleton";

// The product page's two columns (photos, then the buy box) as grey blocks.
export default function ProductLoading() {
  return (
    <>
      <div aria-hidden className="content-container my-6 lg:mt-8">
        <Skeleton className="h-3 w-56" />
      </div>

      <section
        aria-hidden
        className="content-container grid items-start gap-8 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-14"
      >
        {/* Full-bleed below lg like the photo carousel; capped to the screen like the first photo. */}
        <Skeleton className="mx-[-4vw] aspect-4/5 max-h-[calc(100svh-var(--spacing-header)-6rem)] w-[calc(100%+8vw)] rounded-none lg:mx-0 lg:w-full" />

        <div className="space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-16 w-full" />
          <div className="flex gap-3 pt-2">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
          </div>
          <Skeleton className="h-12 w-full" />
        </div>
      </section>
      <span className="sr-only">Loading product</span>
    </>
  );
}
