import FeaturesStrip from "@/components/shared/features-strip";
import MaskReveal from "@/components/shared/mask-reveal";
import PageBanner from "@/components/shared/page-banner";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import type { ContentPageData } from "@/constants/content-pages/content-pages.constants";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";

type Props = {
  page: ContentPageData;
};

export default function ContentPage({ page }: Props) {
  return (
    <>
      <PageBanner title={page.title} />

      <div className="content-container my-16 max-w-3xl space-y-10 md:space-y-12">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <RevealTrigger>
              <MaskReveal className="text-dark text-subheading mb-4 font-bold">
                {section.heading}
              </MaskReveal>
              <div className="space-y-4">
                {section.paragraphs.map((paragraph, index) => (
                  <Reveal
                    key={paragraph}
                    as="p"
                    delay={AFTER_HEADING + index * STAGGER}
                    className="text-body leading-relaxed"
                  >
                    {paragraph}
                  </Reveal>
                ))}
              </div>
            </RevealTrigger>
          </section>
        ))}
      </div>

      <FeaturesStrip />
    </>
  );
}
