import { Skeleton } from "@/components/ui/skeleton";

// Pages without their own loading screen: a banner-sized block and a few lines of text.
export default function Loading() {
  return (
    <>
      <Skeleton aria-hidden className="h-79 w-full rounded-none" />
      <div aria-hidden className="content-container space-y-4 py-16">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <span className="sr-only">Loading</span>
    </>
  );
}
