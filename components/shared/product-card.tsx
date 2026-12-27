import Link from "next/link";

import FormatPrice from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import ProductPhoto from "@/components/shared/product-photo";
import Reveal from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import WishlistButton from "@/components/wishlist/wishlist-button";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";
import type { ProductBadge } from "@/lib/product/badges";
import { getDiscountPercent } from "@/lib/product/discount";
import type { ProductCardData } from "@/types/product/catalog.types";

// Gold, like the primary buttons, for running out; the sage green for new arrivals.
const BADGE_COLORS: Record<ProductBadge["kind"], string> = {
  "low-stock": "bg-primary text-primary-foreground",
  new: "bg-success text-primary-foreground",
};

type Props = {
  product: ProductCardData;
};

export default function ProductCard({ product }: Props) {
  const { id, slug, name, category, price, compareAtPrice, rating, image, badges } = product;

  const discountPercent = getDiscountPercent(price, compareAtPrice);

  return (
    <div className="group relative size-full">
      <ImageReveal
        className="relative aspect-4/5 w-full overflow-hidden"
        image={
          <ProductPhoto
            src={image?.url}
            alt={image?.alt ?? name}
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
            imageClassName="transition-transform duration-700 ease-out group-hover:scale-105"
          />
        }
      >
        {badges.length > 0 && (
          <div className="absolute top-2 left-2 z-10 flex gap-1">
            {badges.map((badge) => (
              <Badge key={badge.kind} variant="overlay" className={BADGE_COLORS[badge.kind]}>
                {badge.label}
              </Badge>
            ))}
          </div>
        )}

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
                <span className="text-star">★</span> {rating.toFixed(1)}
              </>
            ) : (
              "No rating"
            )}
          </span>
        </div>

        <h4>
          <Link
            href={`/product/${slug}`}
            className="text-ink mb-2 block font-serif text-xl/tight font-normal after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h4>

        <div className="flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
          <FormatPrice price={price} className="text-ink font-medium" />

          {compareAtPrice && discountPercent > 0 && (
            <>
              <s>
                <FormatPrice price={compareAtPrice} className="text-light text-xs font-normal" />
              </s>
              <span className="text-primary text-xs font-medium">−{discountPercent}%</span>
            </>
          )}
        </div>
      </Reveal>
    </div>
  );
}
