"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import ImageReveal from "@/components/shared/image-reveal";
import PhotoLightbox from "@/components/shared/photo-lightbox";
import ProductPhoto from "@/components/shared/product-photo";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { cascadeDelay } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/product/catalog.types";

import { useProductSelection } from "./product-selection";

type Props = {
  images: ProductImage[];
  name: string;
};

// The same value for both layouts, so the hidden one reuses the visible one's download.
const SIZES = "(min-width: 1024px) 55vw, (min-width: 640px) 50vw, 100vw";
// A tall photo never grows past the screen below the header, so the whole piece stays in view on
// short screens; the photo crops its plain backdrop instead.
// Callers set the width too: with only an aspect ratio, a capped tile would shrink narrower instead.
const FIT_SCREEN = "max-h-[calc(100svh-var(--spacing-header)-6rem)]";

export default function ProductGallery({ images: allImages, name }: Props) {
  const { variant } = useProductSelection();
  // null means closed; otherwise the photo the lightbox opens on.
  const [openAt, setOpenAt] = useState<number | null>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Photos belong to a colour, so the gallery follows the picked one.
  const images = useMemo(
    () => allImages.filter((image) => image.color === variant.color),
    [allImages, variant.color],
  );
  const slides = useMemo(
    () => images.map((image, index) => ({ src: image.url, alt: `${name}, photo ${index + 1}` })),
    [images, name],
  );
  const count = images.length;

  // Sizes and moves the dark segment of the position line: it covers the share of photos in
  // view (one on phones, two on tablets) and follows the scroll, without re-rendering.
  // The line sits after the track, so it can only be sized once both are mounted, and again
  // when a colour change swaps the photos.
  useEffect(() => {
    if (trackRef.current) updateLine(trackRef.current);
  }, [images]);

  function updateLine(track: HTMLDivElement) {
    const line = lineRef.current;
    if (!line) return;
    const visible = track.clientWidth / track.scrollWidth;
    const progress = track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth);
    line.style.width = `${visible * 100}%`;
    line.style.transform = `translateX(${progress * (1 / visible - 1) * 100}%)`;
  }

  if (count === 0) {
    return (
      // Full-bleed below lg, like the carousel it stands in for.
      <RevealTrigger
        key={variant.color}
        className={cn(
          "bg-surface relative mx-[-4vw] aspect-4/5 w-[calc(100%+8vw)] overflow-hidden lg:mx-0 lg:w-full",
          FIT_SCREEN,
        )}
      >
        <ImageReveal
          className="absolute inset-0"
          image={
            <ProductPhoto
              alt={name}
              sizes={SIZES}
              eager
              caption={{ label: variant.color, swatch: variant.colorHex }}
            />
          }
        />
      </RevealTrigger>
    );
  }

  return (
    <>
      {/* Desktop: the first photo, and the last when it would sit alone, span both columns. */}
      <div className="hidden grid-cols-2 gap-2 lg:grid">
        {images.map((image, index) => {
          const wide = index === 0 || (count % 2 === 0 && index === count - 1);

          return (
            <RevealTrigger
              as="button"
              key={image.url}
              type="button"
              delay={cascadeDelay(index, 0.08, 2)}
              onClick={() => setOpenAt(index)}
              aria-label={`Open photo ${index + 1} of ${name}`}
              className={cn(
                "group bg-surface relative cursor-zoom-in overflow-hidden",
                wide ? "col-span-2" : "",
                wide && index > 0 ? "aspect-3/2" : "aspect-4/5",
                index === 0 && ["w-full", FIT_SCREEN],
              )}
            >
              <ImageReveal
                className="absolute inset-0"
                image={
                  <ProductPhoto
                    src={image.url}
                    alt=""
                    eager={index === 0}
                    sizes={SIZES}
                    imageClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                }
              />
            </RevealTrigger>
          );
        })}
      </div>

      {/* Phones and tablets: a full-bleed swipe carousel. Below lg content-container is 92% of the
          screen, so 4vw on each side reaches the edges. */}
      <div className="mx-[-4vw] lg:hidden">
        {/* Keyed by colour, so new photos start from the first one, not the old scroll spot. */}
        <div
          key={variant.color}
          ref={trackRef}
          onScroll={(event) => updateLine(event.currentTarget)}
          className="flex snap-x snap-mandatory scrollbar-none overflow-x-auto sm:gap-2 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => {
            const photo = (
              <ImageReveal
                className="absolute inset-0"
                image={<ProductPhoto src={image.url} alt="" eager={index === 0} sizes={SIZES} />}
              />
            );
            const className = cn(
              "bg-surface relative aspect-4/5 w-full shrink-0 snap-start sm:w-[calc(50%-0.25rem)] overflow-hidden",
              FIT_SCREEN,
            );

            // Each photo watches itself, so the ones swiped into view open as they arrive.
            return (
              <RevealTrigger
                as="button"
                key={image.url}
                type="button"
                delay={cascadeDelay(index, 0.08, 2)}
                onClick={() => setOpenAt(index)}
                aria-label={`Open photo ${index + 1} of ${name}`}
                className={cn(className, "cursor-zoom-in")}
              >
                {photo}
              </RevealTrigger>
            );
          })}
        </div>

        {count > 1 && (
          <div aria-hidden className="bg-border relative h-0.5">
            <span ref={lineRef} className="bg-ink absolute inset-y-0 left-0" />
          </div>
        )}
      </div>

      <PhotoLightbox slides={slides} openAt={openAt} onClose={() => setOpenAt(null)} />
    </>
  );
}
