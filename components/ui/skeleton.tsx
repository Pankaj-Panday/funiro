import { cn } from "@/lib/utils";

// The surface tone of the product photos, so a loading card looks like a card about to appear.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-surface animate-pulse rounded-xs", className)}
      {...props}
    />
  );
}

export { Skeleton };
