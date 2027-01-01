import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import Collapse from "@/components/shared/collapse";
import { formatPrice } from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import ProductPhoto from "@/components/shared/product-photo";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import SlidingValue from "@/components/shared/sliding-value";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { AFTER_HEADING, EASE_EXPO_OUT, STAGGER } from "@/constants/shared/motion.constants";
import { useCart } from "@/lib/cart/cart-store";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types/cart/cart.types";

import QuantityStepper from "./quantity-stepper";

type Props = {
  item: CartItem;
  delay?: number;
  // The cart sheet's tighter row: smaller photo and name, no category.
  compact?: boolean;
  onNavigate?: () => void;
};

export default function CartRow({ item, delay = 0, compact = false, onNavigate }: Props) {
  const { id, slug, name, category, image, price, color, colorHex, size } = item;
  const { stock, quantity, lowered } = item;
  const soldOut = stock === 0;
  const removeItem = useCart((state) => state.removeItem);
  const productHref = `/product/${slug}`;
  const variantLabel = [color, size && `size ${size}`].filter(Boolean).join(", ");

  return (
    // Rendered inside an AnimatePresence: a removed row closes up, so the ones below glide into place.
    <motion.li
      initial={false}
      animate={{ height: "auto", opacity: 1, overflow: "visible" }}
      exit={{ height: 0, opacity: 0, overflow: "hidden" }}
      transition={{ duration: 0.9, ease: EASE_EXPO_OUT, opacity: { duration: 0.3 } }}
    >
      <RevealTrigger
        delay={delay}
        className={cn("border-border border-b", compact ? "py-5" : "py-8")}
      >
        <div className={cn("flex gap-4", !compact && "sm:gap-8")}>
          <Link
            href={productHref}
            onClick={onNavigate}
            tabIndex={-1}
            aria-hidden
            className={cn(
              "group shrink-0 self-start",
              compact ? "w-24" : "w-28 sm:w-35",
              soldOut && "opacity-50",
            )}
          >
            <ImageReveal
              className="bg-surface relative aspect-4/5 overflow-hidden"
              image={
                <ProductPhoto
                  src={image}
                  alt=""
                  sizes={compact ? "96px" : "140px"}
                  imageClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                />
              }
            />
          </Link>

          <Reveal delay={AFTER_HEADING} className="flex min-w-0 flex-1 flex-col">
            <div className="flex justify-between gap-4">
              <div className="min-w-0">
                {!compact && (
                  <p className="text-muted-foreground mb-1.5 text-xs tracking-widest uppercase">
                    {category}
                  </p>
                )}
                <Link
                  href={productHref}
                  onClick={onNavigate}
                  className={cn(
                    "hover:text-primary block font-serif transition-colors",
                    compact ? "text-lead/snug" : "text-subheading/tight",
                  )}
                >
                  {name}
                </Link>
              </div>

              {soldOut ? (
                <p className="text-destructive shrink-0 text-base font-medium">Sold out</p>
              ) : (
                <SlidingValue
                  value={price * quantity}
                  format={formatPrice}
                  className="shrink-0 text-base font-medium"
                />
              )}
            </div>

            {/* Below the name and price, so a long colour and size get the full width. */}
            <p className="text-ink-muted mt-2 flex items-center gap-2 text-sm">
              <span
                style={{ backgroundColor: colorHex }}
                className="border-ink/15 size-3 shrink-0 rounded-full border"
              />
              {variantLabel}
            </p>

            <div className="mt-auto flex items-center gap-3 pt-4">
              {!soldOut && (
                <>
                  <QuantityStepper item={item} />
                  <p
                    className={cn(
                      "text-muted-foreground text-xs transition-opacity duration-300",
                      quantity === 1 && "invisible opacity-0",
                    )}
                  >
                    {formatPrice(price)} each
                  </p>
                </>
              )}
              <Tooltip label="Remove">
                <Button
                  variant="ghost"
                  size="none"
                  aria-label={`Remove ${name} from cart`}
                  onClick={() => removeItem(id)}
                  className="text-muted-foreground -mr-3 ml-auto size-11 lg:size-10"
                >
                  <Trash2 strokeWidth={1.5} className="size-4.5" />
                </Button>
              </Tooltip>
            </div>
          </Reveal>
        </div>

        {/* A row of its own, so the details above stay put when it opens. */}
        <Collapse open={Boolean(lowered)}>
          <Reveal
            as="p"
            delay={AFTER_HEADING + STAGGER}
            className="bg-primary/15 text-dark mt-4 rounded-sm px-3 py-2 text-sm font-medium"
          >
            Only {stock} in stock, so we lowered your quantity to {stock}.
          </Reveal>
        </Collapse>
      </RevealTrigger>
    </motion.li>
  );
}
