import FormatPrice from "@/components/shared/format-price";
import MaskReveal from "@/components/shared/mask-reveal";
import Rating from "@/components/shared/rating";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import { getEffectivePrice } from "@/lib/product-price";
import type { Product } from "@/types/product/product.types";

import ProductDetails from "./product-details";
import ProductPurchase from "./product-purchase";

type Props = {
  product: Product;
};

const step = (n: number) => AFTER_HEADING + STAGGER * n;

export default function ProductInfo({ product }: Props) {
  const { name, category, price, discountPercent, rating, reviewCount, shortDescription } = product;

  return (
    // Only the top block shares a trigger: on phones the whole column is too tall to be 20% in view.
    <div className="flex flex-col gap-6">
      <RevealTrigger className="flex flex-col gap-6">
        <div>
          <Reveal as="p" className="text-muted-foreground mb-2 text-xs tracking-widest uppercase">
            {category}
          </Reveal>
          <MaskReveal as="h1" delay={AFTER_HEADING / 2} className="text-heading/tight font-serif">
            {name}
          </MaskReveal>
        </div>

        <Reveal delay={step(0)} className="flex items-baseline gap-2 tabular-nums">
          <FormatPrice price={getEffectivePrice(product)} className="text-xl font-medium" />
          {discountPercent > 0 && (
            <>
              <s>
                <FormatPrice price={price} className="text-light text-sm" />
              </s>
              <span className="text-primary text-xs font-medium">−{discountPercent}%</span>
            </>
          )}
        </Reveal>

        <Reveal delay={step(1)} className="text-ink-muted flex items-center gap-2 text-sm">
          {reviewCount > 0 ? (
            <>
              <Rating rating={rating} />
              <span>{rating.toFixed(1)}</span>
              <a
                href="#reviews"
                className="hover:text-primary decoration-ring underline underline-offset-4 transition-colors"
              >
                {reviewCount} customer {reviewCount === 1 ? "review" : "reviews"}
              </a>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </Reveal>

        <Reveal as="p" delay={step(2)} className="text-ink-muted">
          {shortDescription}
        </Reveal>
      </RevealTrigger>

      <ProductPurchase product={product} />

      <Reveal delay={AFTER_HEADING}>
        <ProductDetails product={product} />
      </Reveal>
    </div>
  );
}
