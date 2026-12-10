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

const badgeClass =
  "text-primary-foreground inline-flex h-6 items-center rounded-sm px-2.5 text-xs font-medium";

export default function ProductCard({ product }: Props) {
  const { id, name, category, price, rating, discountPercent, isNew, thumbnail } = product;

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
        <WishlistButton productId={id} name={name} className="absolute top-2 left-2 z-10" />

        {(discountPercent > 0 || isNew) && (
          <div className="absolute top-2 right-2 flex flex-col items-end gap-2">
            {discountPercent > 0 && (
              <span className={`bg-badge-sale ${badgeClass}`}>-{discountPercent}%</span>
            )}
            {isNew && <span className={`bg-badge-new ${badgeClass}`}>New</span>}
          </div>
        )}
      </ImageReveal>

      <Reveal delay={AFTER_HEADING} className="px-0.5 pt-3.5 pb-2">
        {/* The link's ::after covers the whole card, so the photo and price are clickable too.
            The wishlist button sits above it with z-10. */}
        <h4>
          <Link
            href={`/product/${id}`}
            className="text-ink mb-1 block font-serif text-xl leading-[1.2] font-medium after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h4>

        <div className="text-muted-foreground mb-2 flex items-center justify-between text-sm">
          <span>{category}</span>

          <span className="text-muted-foreground text-xs">
            {rating > 0 ? `★ ${rating}` : "No rating"}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <FormatPrice price={effectivePrice} className="text-ink font-semibold" />

          {discountPercent > 0 && (
            <s>
              <FormatPrice price={price} className="text-light text-sm font-normal" />
            </s>
          )}
        </div>
      </Reveal>
    </div>
  );
}
