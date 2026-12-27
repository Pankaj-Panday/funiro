import HeroStage, { type HeroPiece } from "@/components/homepage/hero-stage";
import { ButtonLink } from "@/components/ui/button";
import { HERO_PIECES } from "@/constants/homepage/hero";
import { MASK_CLASS } from "@/constants/shared/motion.constants";
import { getProductCardsBySlugs } from "@/lib/product/get-product-cards";

// Plain CSS so the text plays before hydration and never waits on JavaScript.
const enter = "animate-in fill-mode-both ease-expo-out motion-reduce:animate-none";

// Larger than text-display (3.25rem), which is too small for the hero. The type scale has no
// bigger step, so this one heading scales with the screen between 2.5rem and 4.6rem.
const HEADING_SIZE = "text-[clamp(2.5rem,5.2vw,4.6rem)] leading-[1.08]";

export default async function HeroSection() {
  const productCards = await getProductCardsBySlugs(HERO_PIECES.map((piece) => piece.slug));

  // Keep the order from the constants, and skip a piece whose product is missing.
  const pieces: HeroPiece[] = [];
  for (const heroPiece of HERO_PIECES) {
    const product = productCards.find((card) => card.slug === heroPiece.slug);
    if (product) {
      pieces.push({ product, image: heroPiece.image, detailImage: heroPiece.detailImage });
    }
  }

  return (
    <HeroStage pieces={pieces}>
      <p
        className={`${enter} fade-in slide-in-from-bottom-6 text-primary text-sm font-semibold tracking-[3px] uppercase delay-150 duration-1100`}
      >
        New Arrival
      </p>

      <h1 className={`text-ink mt-3 mb-4 font-serif font-medium tracking-tight ${HEADING_SIZE}`}>
        <span className={MASK_CLASS}>
          <span className={`${enter} slide-in-from-bottom-[110%] block delay-250 duration-1100`}>
            Discover Our <br /> New Collection
          </span>
        </span>
      </h1>

      <p
        className={`${enter} fade-in slide-in-from-bottom-6 text-ink-muted mb-8 max-w-[44ch] text-lg/6 delay-550 duration-1100 sm:leading-[1.3]`}
      >
        Solid sheesham and mango wood, shaped by hand in our Ramnagar workshop. Furniture made to be
        lived with, for years.
      </p>

      <ButtonLink
        href="/shop"
        size="none"
        className={`${enter} fade-in slide-in-from-bottom-6 px-[4.2rem] py-[1.3rem] text-sm delay-700 duration-1100`}
      >
        Shop Now
      </ButtonLink>
    </HeroStage>
  );
}
