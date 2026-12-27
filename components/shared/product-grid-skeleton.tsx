import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Props = {
  count: number;
  // Same column rule as ProductGrid, so nothing jumps when the cards arrive.
  columns?: 3 | 4;
};

export default function ProductGridSkeleton({ count, columns = 4 }: Props) {
  return (
    <ul
      aria-hidden
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14",
        columns === 4 ? "my-8 xl:grid-cols-4" : "mb-8",
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <Skeleton className="aspect-4/5 w-full" />
          <div className="pt-4">
            <Skeleton className="mb-2 h-3 w-1/3" />
            <Skeleton className="mb-2 h-5 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </li>
      ))}
    </ul>
  );
}
