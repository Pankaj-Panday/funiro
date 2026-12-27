import { motion } from "motion/react";
import Link from "next/link";

import { formatPrice } from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import ProductPhoto from "@/components/shared/product-photo";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import SlidingValue from "@/components/shared/sliding-value";
import { Button } from "@/components/ui/button";
import { colorNames } from "@/constants/shared/colors.constants";
import { AFTER_HEADING, EASE_EXPO_OUT } from "@/constants/shared/motion.constants";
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
  const { id, productId, slug, name, category, image, price, color, colorHex, size, quantity } =
    item;
  const removeItem = useCart((state) => state.removeItem);
  const productHref = `/product/${slug ?? productId}`;
  // Older carts stored the colour as a hex, named through the old colour list.
  const finish = colorHex ? color : colorNames[color.toLowerCase()];
  const variantLabel = [finish, size && (finish ? `size ${size}` : `Size ${size}`)]
    .filter(Boolean)
    .join(", ");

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
        className={cn(
          "border-border flex border-b",
          compact ? "gap-4 py-5" : "gap-4 py-8 sm:gap-8",
        )}
      >
        <Link
          href={productHref}
          onClick={onNavigate}
          tabIndex={-1}
          aria-hidden
          className={cn("group shrink-0 self-start", compact ? "w-24" : "w-28 sm:w-35")}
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
              {!compact && category && (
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
              <p className="text-ink-muted mt-2 flex items-center gap-2 text-sm">
                <span
                  style={{ backgroundColor: colorHex ?? color }}
                  className="border-ink/15 size-3 shrink-0 rounded-full border"
                />
                {variantLabel}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <SlidingValue
                value={price * quantity}
                format={formatPrice}
                className="text-base font-medium"
              />
              <p
                className={cn(
                  "text-muted-foreground text-xs transition-opacity duration-300",
                  quantity === 1 && "invisible opacity-0",
                )}
              >
                {formatPrice(price)} each
              </p>
            </div>
          </div>

          <div className="mt-auto flex items-center gap-6 pt-4">
            <QuantityStepper item={item} />
            <Button
              variant="text"
              size="none"
              aria-label={`Remove ${name} from cart`}
              onClick={() => removeItem(id)}
              className="text-muted-foreground decoration-ring font-normal underline underline-offset-4"
            >
              Remove
            </Button>
          </div>
        </Reveal>
      </RevealTrigger>
    </motion.li>
  );
}
