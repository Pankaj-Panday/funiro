import ProductSectionHead from "@/components/product/product-section-head";
import Rating from "@/components/shared/rating";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";

type Props = {
  rating: number;
  reviewCount: number;
};

export default function ProductReviews({ rating, reviewCount }: Props) {
  return (
    <section
      id="reviews"
      className="content-container border-border scroll-mt-[calc(var(--spacing-header)+1rem)] border-t pt-16 lg:pt-20"
    >
      <ProductSectionHead eyebrow="Reviews" title="What people say" />

      <RevealTrigger className="grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-18">
        <Reveal className="grid content-start gap-2">
          {reviewCount > 0 ? (
            <>
              <p className="text-ink font-serif text-6xl leading-none">{rating.toFixed(1)}</p>
              <Rating rating={rating} className="text-xl" />
              <p className="text-muted-foreground text-sm">
                Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </p>
            </>
          ) : (
            <p className="text-muted-foreground text-sm">No reviews yet.</p>
          )}
        </Reveal>
      </RevealTrigger>
    </section>
  );
}
