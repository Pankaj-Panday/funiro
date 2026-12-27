"use client";

import { ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useCartSheet } from "@/lib/cart/cart-sheet-store";
import { useCart } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";
import type { ProductCardColor, ProductCardData } from "@/types/product/catalog.types";

type Props = {
  product: Pick<ProductCardData, "id" | "slug" | "name" | "category">;
  color: ProductCardColor;
  className?: string;
};

// Adds one of the colour's first variant in stock and opens the cart, like the product page does.
export default function QuickAddButton({ product, color, className }: Props) {
  const { id, slug, name, category } = product;
  const pathname = usePathname();
  const addItem = useCart((state) => state.addItem);
  const openCart = useCartSheet((state) => state.open);
  const variant = color.variantToAdd;

  function handleAdd() {
    if (!variant) return;
    const images = color.image ? [{ color: color.name, url: color.image.url }] : [];
    addItem(
      { id, slug, name, category: { name: category }, images },
      { ...variant, color: color.name, colorHex: color.hex },
      1,
    );
    openCart(pathname);
  }

  // A small icon on touch, where there is no hover; a full-width labelled bar with a pointer.
  return (
    <Button
      disabled={!variant}
      onClick={handleAdd}
      aria-label={variant ? `Add ${name} to cart` : `${name} in ${color.name} is out of stock`}
      className={cn(
        "size-9 rounded-full pointer-fine:h-10 pointer-fine:w-auto pointer-fine:rounded-sm",
        className,
      )}
    >
      <ShoppingCart strokeWidth={1.5} className="size-4.5 pointer-fine:hidden" />
      <span className="hidden pointer-fine:inline">
        {variant ? "Add to cart" : "Colour out of stock"}
      </span>
    </Button>
  );
}
