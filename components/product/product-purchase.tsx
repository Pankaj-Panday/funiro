"use client";

import { Minus, Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCartSheet } from "@/lib/cart/cart-sheet-store";
import { useCart } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/lib/wishlist/wishlist-store";
import type { Product } from "@/types/product/product.types";

type Props = {
  product: Product;
};

const actionHeight = "h-11 sm:h-13 lg:h-16";
const actionClass = `px-6 text-sm sm:px-8 ${actionHeight}`;
const stepperClass = "h-full w-6 rounded-none px-0 sm:w-8";

export default function ProductPurchase({ product }: Props) {
  const { sizes, colors, stock } = product;
  const pathname = usePathname();

  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [quantity, setQuantity] = useState(1);

  const outOfStock = stock < 1;
  const addItem = useCart((state) => state.addItem);
  const openCart = useCartSheet((state) => state.open);
  const wishlisted = useWishlist((state) => state.ids.includes(product.id));
  const toggleWishlist = useWishlist((state) => state.toggle);

  function handleAddToCart() {
    addItem(product, { color: selectedColor, size: selectedSize, quantity });
    openCart(pathname);
  }

  return (
    <div>
      <p className="text-light mt-6 mb-3.5 text-sm">Size</p>
      <div className="flex gap-4">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => setSelectedSize(size)}
            className={cn(
              "size-7.5 cursor-pointer rounded-[5px] text-sm",
              size === selectedSize
                ? "bg-primary text-primary-foreground"
                : "bg-cream hover:bg-primary/15",
            )}
          >
            {size}
          </button>
        ))}
      </div>

      <p className="text-light mt-4.5 mb-3.5 text-sm">Color</p>
      <div className="flex gap-4">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Select color ${color}`}
            onClick={() => setSelectedColor(color)}
            style={{ backgroundColor: color }}
            className={cn(
              "size-7.5 cursor-pointer rounded-full opacity-50",
              color === selectedColor && "outline-primary opacity-100 outline-2 outline-offset-2",
            )}
          />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-1.5 lg:gap-5">
        <div
          className={cn(
            "border-dark flex items-center overflow-hidden rounded-sm border",
            actionHeight,
          )}
        >
          <Button
            variant="ghost"
            aria-label="Decrease quantity"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
            className={stepperClass}
          >
            <Minus />
          </Button>
          <span className="min-w-8 text-center text-xl">{quantity}</span>
          <Button
            variant="ghost"
            aria-label="Increase quantity"
            disabled={outOfStock || quantity >= stock}
            onClick={() => setQuantity(quantity + 1)}
            className={stepperClass}
          >
            <Plus />
          </Button>
        </div>

        <Button
          variant="outline"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className={actionClass}
        >
          Add To Cart
        </Button>

        {/* Fixed width with no side padding, so the longer label can't shift the row */}
        <Button
          variant={wishlisted ? "default" : "outline"}
          onClick={() => toggleWishlist(product.id)}
          className={cn(actionClass, "min-w-42 px-0 sm:px-0")}
        >
          {wishlisted ? "Wishlisted" : "Wishlist"}
        </Button>
      </div>
    </div>
  );
}
