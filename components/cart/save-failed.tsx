import { useCart } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";

// Also shown over an empty cart: the change that failed may have been its first item.
export default function SaveFailed({ className }: { className?: string }) {
  const saveFailed = useCart((state) => state.saveFailed);
  if (!saveFailed) return null;

  return (
    <p role="alert" className={cn("text-destructive text-sm", className)}>
      We couldn&apos;t save that change. Please try again.
    </p>
  );
}
