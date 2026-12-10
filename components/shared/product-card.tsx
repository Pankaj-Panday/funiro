import Image from "next/image";
import Link from "next/link";

import FormatPrice from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import Reveal from "@/components/shared/reveal";
import WishlistButton from "@/components/wishlist/wishlist-button";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";
import { getEffectivePrice } from "@/lib/product-price";
import type { Product } from "@/types/product/product.types";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { id, name, category, price, rating, discountPercent, thumbnail } = product;

  const effectivePrice = getEffectivePrice(product);

  return (
    <div className="group relative size-full">
      <ImageReveal
        className="relative aspect-4/5 w-full overflow-hidden"
        image={
          <Image
            src={thumbnail}
            alt={name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
          />
        }
      >
        {/* Fades in on hover or focus where there is a pointer; always shown on touch or once wishlisted. */}
        <WishlistButton
          productId={id}
          name={name}
          className="absolute top-2 right-2 z-10 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 has-aria-pressed:opacity-100 pointer-fine:opacity-0"
        />
      </ImageReveal>

      <Reveal delay={AFTER_HEADING} className="pt-4">
        {/* The link's ::after covers the whole card, so the photo and price are clickable too.
            The wishlist button sits above it with z-10. */}
        <div className="text-muted-foreground mb-1 flex items-baseline justify-between gap-2 text-xs">
          <p className="tracking-widest uppercase">{category}</p>
          <span className="tabular-nums">
            {rating > 0 ? (
              <>
                <span className="text-primary">★</span> {rating.toFixed(1)}
              </>
            ) : (
              "No rating"
            )}
          </span>
        </div>

        <h4>
          <Link
            href={`/product/${id}`}
            className="text-ink mb-2 block font-serif text-xl/tight font-normal after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h4>

        <div className="flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
          <FormatPrice price={effectivePrice} className="text-ink font-medium" />

          {discountPercent > 0 && (
            <>
              <s>
                <FormatPrice price={price} className="text-light text-xs font-normal" />
              </s>
              <span className="text-primary text-xs font-medium">−{discountPercent}%</span>
            </>
          )}
        </div>
      </Reveal>
    </div>
  );
}
