import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import ShowMoreLink from "@/components/shared/show-more-link";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";
import { getFeaturedProducts } from "@/lib/product/get-product-cards";

import ProductGrid from "../shared/product-grid";

export default async function ProductShowCase() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <section className="mt-14">
      <div className="content-container">
        <RevealTrigger>
          <MaskReveal className="text-heading text-ink text-center font-bold">
            Our Products
          </MaskReveal>
          <Reveal
            as="p"
            delay={AFTER_HEADING}
            className="text-ink-muted mx-auto mt-2 max-w-xl text-center text-lg"
          >
            A few favourites from the workshop, each one cut, joined and finished by hand in solid
            wood.
          </Reveal>
        </RevealTrigger>

        <ProductGrid products={featuredProducts} />

        <ShowMoreLink />
      </div>
    </section>
  );
}
