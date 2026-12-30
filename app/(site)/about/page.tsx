import type { Metadata } from "next";
import Image from "next/image";

import FeaturesStrip from "@/components/shared/features-strip";
import ImageReveal from "@/components/shared/image-reveal";
import MaskReveal from "@/components/shared/mask-reveal";
import PageBanner from "@/components/shared/page-banner";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { aboutSections } from "@/constants/about/about.constants";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";

export const metadata: Metadata = {
  title: "About | Funiro",
};

export default function AboutPage() {
  return (
    <>
      <PageBanner title="About" />

      <div className="content-container mt-16 mb-4 space-y-14 md:space-y-18">
        {aboutSections.map((section, index) => (
          <section
            key={section.title}
            className="flex flex-col gap-6 md:flex-row md:justify-between md:gap-0 md:even:flex-row-reverse"
          >
            <RevealTrigger className="w-full self-start md:w-[49%]">
              <div
                className="relative overflow-hidden"
                style={{ aspectRatio: `${section.width} / ${section.height}` }}
              >
                <ImageReveal
                  className="absolute inset-0"
                  image={
                    <Image
                      src={section.image}
                      alt={section.alt}
                      fill
                      loading={index === 0 ? "eager" : "lazy"}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  }
                />
              </div>
            </RevealTrigger>

            <RevealTrigger className="md:w-[49%]">
              <MaskReveal className="text-dark text-subheading mb-6 font-bold">
                {section.title}
              </MaskReveal>
              <Reveal as="p" delay={AFTER_HEADING} className="text-body text-lead">
                {section.body}
              </Reveal>
            </RevealTrigger>
          </section>
        ))}
      </div>

      <FeaturesStrip />
    </>
  );
}
