import Link from "next/link";

import FormatPrice from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import ProductCardSwatches from "@/components/shared/product-card-swatches";
import ProductPhoto from "@/components/shared/product-photo";
import QuickAddButton from "@/components/shared/quick-add-button";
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

const PHOTO_SIZES = "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw";
const ZOOM_ON_HOVER = "transition-transform duration-700 ease-out group-hover:scale-105";

type Props = {
  product: ProductCardData;
  // The shop's colour filter (colour families). The card then shows the first matching colour.
  colorFilter?: string[];
};

export default function ProductCard({ product, colorFilter = [] }: Props) {
  const { id, slug, name, category, rating, image, colors, badges } = product;

  const matchingColor = colors.find((color) => colorFilter.includes(color.family));
  const shownColor = matchingColor ?? colors[0];
  // The shown colour's price is the one quick add puts in the cart, filtered or not.
  const { price, compareAtPrice } = shownColor;
  const discountPercent = getDiscountPercent(price, compareAtPrice);
  // Colours without photos of their own keep the main photo.
  const photo = shownColor.image ?? image;
  const hoverPhoto = shownColor.image ? shownColor.hoverImage : colors[0].hoverImage;
  // A filtered colour always goes in the link: without it the product page opens its first colour
  // in stock, which is another one when the filtered colour is the first and sold out.
  const href = matchingColor
    ? `/product/${slug}?color=${encodeURIComponent(matchingColor.name)}`
    : `/product/${slug}`;

  return (
    <div className="group relative size-full">
      <ImageReveal
        className="relative aspect-4/5 w-full overflow-hidden"
        image={
          <>
            <ProductPhoto
              src={photo?.url}
              alt={photo?.alt ?? name}
              sizes={PHOTO_SIZES}
              imageClassName={ZOOM_ON_HOVER}
            />
            {/* Stacked on the first and uncovered from the bottom on hover, the same curtain the
                card opens with on scroll; touch has no hover, so it never shows there.
                Lazy-loaded (the default), since it is never the first thing seen. */}
            {hoverPhoto && (
              <div
                aria-hidden
                className="ease-expo-out absolute inset-0 transition-[clip-path] duration-900 [clip-path:inset(100%_0_0_0)] motion-reduce:transition-none pointer-fine:group-hover:[clip-path:inset(0_0_0_0)]"
              >
                <ProductPhoto
                  src={hoverPhoto.url}
                  alt=""
                  sizes={PHOTO_SIZES}
                  imageClassName={ZOOM_ON_HOVER}
                />
              </div>
            )}
          </>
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

        {/* An icon in the corner on touch; a bar along the bottom that fades in with a pointer. */}
        <QuickAddButton
          product={{ id, slug, name, category }}
          color={shownColor}
          className="absolute right-2 bottom-2 z-10 transition-opacity duration-300 pointer-fine:left-2 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
        />
      </ImageReveal>

      <Reveal delay={AFTER_HEADING} className="pt-4">
        {/* The link's ::after covers the whole card, so the photo and price are clickable too.
            The wishlist and quick add buttons sit above it with z-10. */}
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
            href={href}
            className="text-ink mb-2 block font-serif text-xl/tight font-normal after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h4>

        <ProductCardSwatches
          colors={colors}
          highlighted={matchingColor ? matchingColor.name : null}
        />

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
