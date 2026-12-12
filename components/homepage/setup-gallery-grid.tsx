"use client";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";

import ImageReveal from "@/components/shared/image-reveal";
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

      <Lightbox
        open={openAt !== null}
        index={openAt ?? 0}
        close={() => setOpenAt(null)}
        slides={slides}
        plugins={[Counter, Thumbnails]}
        // Keep every photo rendered so thumbnails don't pop in at the strip's faded edges.
        carousel={{ preload: slides.length }}
        thumbnails={{
          width: 64,
          height: 80,
          border: 2,
          borderRadius: 2,
          padding: 0,
          gap: 12,
          imageFit: "cover",
          vignette: false,
        }}
        // The backdrop is darker than behind sheets, so the photo and white controls stand out.
        // Dim the image inside non-active thumbnails, not the thumbnail itself: the plugin fades
        // thumbnails in with an opacity animation that would override (and undim) them.
        className="overlay-backdrop [--backdrop-tint:80%] [&_.yarl\_\_thumbnails\_thumbnail_img]:transition-opacity [&_.yarl\_\_thumbnails\_thumbnail:not(.yarl\_\_thumbnails\_thumbnail\_active)_img]:opacity-50"
        styles={{
          // The shared backdrop class sits on the root, so the photo area and the thumbnail strip
          // share one backdrop and the strip can be narrower than the screen.
          root: {
            "--yarl__color_backdrop": "transparent",
            "--yarl__thumbnails_thumbnail_border_color": "transparent",
            "--yarl__thumbnails_thumbnail_active_border_color": "var(--primary)",
            "--yarl__thumbnails_thumbnail_background": "transparent",
          },
          // About four thumbnails wide, centred, with the edges fading out; the rest scroll in.
          thumbnailsContainer: {
            width: "min(100%, 380px)",
            alignSelf: "center",
            maskImage: "linear-gradient(to right, transparent, black 18%, black 82%, transparent)",
          },
        }}
      />
    </>
  );
}
