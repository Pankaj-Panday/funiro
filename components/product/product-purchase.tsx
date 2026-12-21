"use client";

import { Heart } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { formatPrice } from "@/components/shared/format-price";
import QuantityStepper from "@/components/shared/quantity-stepper";
import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import { useCartSheet } from "@/lib/cart/cart-sheet-store";
import { useCart } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/lib/wishlist/wishlist-store";
import type { ProductDetail } from "@/types/product/catalog.types";

import { useProductSelection } from "./product-selection";
import ProductStickyBar from "./product-sticky-bar";

type Props = {
  product: ProductDetail;
};

const LOW_STOCK = 5;
// The info column reveals name, price, rating and description first; these blocks follow.
const firstStep = 3;
const stepDelay = (step: number) => AFTER_HEADING + STAGGER * (firstStep + step);

const chipClass = "border-border h-10 rounded-sm border px-4 text-xs";
const chipSelected = "border-dark ring-dark ring-1 ring-inset";
// Sold out but still pickable: muted and struck through.
const chipSoldOut = "text-ink-muted line-through";
const optionLabel = "text-muted-foreground mb-2 flex gap-2 text-xs tracking-widest uppercase";

export default function ProductPurchase({ product }: Props) {
  const { id, name } = product;
  const pathname = usePathname();
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const { variant, colors, sizes, selectColor, selectSize, colorInStock, sizeInStock, sizeExists } =
    useProductSelection();
  const { color: selectedColor, size: selectedSize, stock } = variant;
  const [chosenQuantity, setQuantity] = useState(1);
  // Derived, not stored: switching to a variant with less stock lowers it without an effect.
  const quantity = Math.min(chosenQuantity, Math.max(stock, 1));

  const outOfStock = stock < 1;
  const addItem = useCart((state) => state.addItem);
  const openCart = useCartSheet((state) => state.open);
  const wishlisted = useWishlist((state) => state.ids.includes(id));
  const toggleWishlist = useWishlist((state) => state.toggle);

  function handleAddToCart() {
    addItem(product, variant, quantity);
    openCart(pathname);
  }

  const stockLabel = outOfStock
    ? "Out of stock"
    : stock <= LOW_STOCK
      ? `Only ${stock} left`
      : "In stock";

  const summary = [
    formatPrice(variant.price),
    [selectedColor, selectedSize].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <Reveal delay={stepDelay(0)}>
        <p
          className={cn(
            "flex items-center gap-2 text-xs",
            outOfStock ? "text-destructive" : "text-ink-muted",
          )}
        >
          <span
            aria-hidden
            className={cn("size-2 rounded-full", outOfStock ? "bg-destructive" : "bg-success")}
          />
          {stockLabel}
        </p>
      </Reveal>

      {colors.length > 0 && (
        <Reveal delay={stepDelay(1)}>
          <p className={optionLabel}>
            Colour <b className="text-ink font-medium">{selectedColor}</b>
          </p>
          <div role="group" aria-label="Colour" className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <Button
                key={color.name}
                variant="ghost"
                size="none"
                aria-pressed={color.name === selectedColor}
                onClick={() => selectColor(color.name)}
                className={cn(
                  chipClass,
                  "gap-2",
                  color.name === selectedColor && chipSelected,
                  !colorInStock(color.name) && chipSoldOut,
                )}
              >
                <span
                  aria-hidden
                  style={{ backgroundColor: color.hex }}
                  className={cn(
                    "border-ink/15 size-4 rounded-full border",
                    !colorInStock(color.name) && "opacity-50",
                  )}
                />
                {color.name}
                {!colorInStock(color.name) && <span className="sr-only">, out of stock</span>}
              </Button>
            ))}
          </div>
        </Reveal>
      )}

      {sizes.length > 0 && (
        <Reveal delay={stepDelay(2)}>
          <p className={optionLabel}>
            Size <b className="text-ink font-medium">{selectedSize}</b>
          </p>
          <div role="group" aria-label="Size" className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Button
                key={size}
                variant="ghost"
                size="none"
                aria-pressed={size === selectedSize}
                disabled={!sizeExists(size)}
                onClick={() => selectSize(size)}
                className={cn(
                  chipClass,
                  "min-w-12 px-3",
                  size === selectedSize && chipSelected,
                  sizeExists(size) && !sizeInStock(size) && chipSoldOut,
                )}
              >
                {size}
                {sizeExists(size) && !sizeInStock(size) && (
                  <span className="sr-only">, out of stock</span>
                )}
              </Button>
            ))}
          </div>
        </Reveal>
      )}

      <Reveal delay={stepDelay(3)} className="flex gap-2">
        <QuantityStepper
          value={quantity}
          max={Math.max(stock, 1)}
          label={name}
          onChange={setQuantity}
          className="h-12 lg:h-12"
        />
        <Button
          ref={addButtonRef}
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="h-12 min-w-0 flex-1 px-4"
        >
          {outOfStock ? "Out of stock" : "Add to cart"}
        </Button>
        <Button
          variant="outline"
          size="none"
          aria-pressed={wishlisted}
          aria-label={`${wishlisted ? "Remove" : "Add"} ${name} ${wishlisted ? "from" : "to"} wishlist`}
          onClick={() => toggleWishlist(id)}
          className={cn("size-12 shrink-0", wishlisted && "border-primary text-primary")}
        >
          <Heart className={cn("size-4.5", wishlisted && "fill-current")} strokeWidth={1.5} />
        </Button>
      </Reveal>

      <ProductStickyBar
        name={name}
        summary={summary}
        targetRef={addButtonRef}
        outOfStock={outOfStock}
        onAdd={handleAddToCart}
      />
    </>
  );
}
