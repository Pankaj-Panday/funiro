"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import CartIcon from "@/components/layout/cart-icon";
import { useCartSheet } from "@/lib/cart/cart-sheet-store";
import { cn } from "@/lib/utils";

const iconClass = "hover:text-primary block cursor-pointer transition-colors";

// The header's cart icon. It opens the cart sheet, except on the cart page, where it is
// marked as the current page like the nav links.
export default function CartButton() {
  const pathname = usePathname();
  const open = useCartSheet((state) => state.open);

  if (pathname === "/cart") {
    return (
      <Link
        href="/cart"
        aria-label="Cart"
        aria-current="page"
        className={cn(iconClass, "text-primary")}
      >
        <CartIcon />
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label="Open cart"
      aria-haspopup="dialog"
      onClick={() => open(pathname)}
      className={cn(iconClass, "text-dark")}
    >
      <CartIcon />
    </button>
  );
}
