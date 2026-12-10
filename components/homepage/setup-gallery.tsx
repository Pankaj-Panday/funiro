import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";

import SetupGalleryGrid from "./setup-gallery-grid";

export default function SetupGallery() {
  return (
    <section className="mx-auto mt-[4.2rem] mb-12.5 w-full max-w-360">
      <RevealTrigger>
        <Reveal
          as="p"
          delay={AFTER_HEADING}
          className="text-ink-muted mb-2 text-center text-xl/6 font-semibold"
        >
          Share your setup with
        </Reveal>

        <MaskReveal className="text-heading text-ink text-center font-bold">
          #FuniroFurniture
        </MaskReveal>
      </RevealTrigger>

      <div className="mt-5 h-auto xl:h-180">
        <SetupGalleryGrid />
      </div>
    </section>
  );
}
