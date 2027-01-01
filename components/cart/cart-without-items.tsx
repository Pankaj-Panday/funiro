"use client";

import type { ComponentProps } from "react";

import { useCartStatus } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";

import CartEmpty from "./cart-empty";

// No items only means an empty cart once it is known: the account cart may still be loading, or
// have failed to load.
export default function CartWithoutItems(props: ComponentProps<typeof CartEmpty>) {
  const status = useCartStatus((state) => state.status);

  if (status === "pending") return null;

  if (status === "failed") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center px-6 text-center",
          props.className,
        )}
      >
        <p role="alert" className="text-destructive text-sm">
          We couldn&apos;t load your cart. Please try again.
        </p>
      </div>
    );
  }

  return <CartEmpty {...props} />;
}
