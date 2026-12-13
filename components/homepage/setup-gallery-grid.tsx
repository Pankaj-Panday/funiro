"use client";

import Image from "next/image";
import { useState } from "react";

import ImageReveal from "@/components/shared/image-reveal";
import PhotoLightbox from "@/components/shared/photo-lightbox";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { galleryImages } from "@/constants/homepage/homepage";
import { cascadeDelay } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";

// Built once at module scope: the lightbox resets its position if the slides array changes.
const slides = galleryImages.map((image) => ({ src: image.src, alt: image.alt }));

export default function SetupGalleryGrid() {
  // null means closed; otherwise the photo the lightbox opens on.
  const [openAt, setOpenAt] = useState<number | null>(null);

  return (
    <>
      <div className="mx-auto grid w-[92%] grid-flow-dense auto-rows-26 grid-cols-2 gap-2 md:auto-rows-36 md:grid-cols-4 md:gap-3 lg:-mt-5 lg:h-180 lg:w-full lg:grid-cols-[1fr_1fr_3.6fr_3.1fr_1.8fr_1.1fr_1.3fr_1.3fr] lg:grid-rows-[1fr_1.2fr_3.3fr_0.7fr_1.2fr_1.2fr_0.9fr]">
        {galleryImages.map((image, index) => (
          // Each tile watches itself and opens as it scrolls in.
          <RevealTrigger
            as="button"
            key={image.id}
            type="button"
            delay={cascadeDelay(index, 0.08)}
            onClick={() => setOpenAt(index)}
            aria-label={`Open photo: ${image.alt}`}
            className={cn("group relative cursor-zoom-in overflow-hidden", image.className)}
          >
            <ImageReveal
              className="absolute inset-0"
              image={
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              }
            />
          </RevealTrigger>
        ))}
      </div>

      <PhotoLightbox slides={slides} openAt={openAt} onClose={() => setOpenAt(null)} />
    </>
  );
}
