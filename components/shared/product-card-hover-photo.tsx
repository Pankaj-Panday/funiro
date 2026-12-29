"use client";

import { useEffect, useRef, useState } from "react";

import ProductPhoto from "@/components/shared/product-photo";

type Props = {
  photo: { url: string; blurDataUrl: string | null };
  sizes: string;
  imageClassName?: string;
};

// The second photo, uncovered from the bottom on hover with the same curtain the card opens with.
// A lazy image inside a fully clipped layer never counts as visible, so the browser would only
// fetch it on the first hover. So on devices with a mouse, it starts loading (at low priority)
// once the card is near the screen. Touch has no hover, so nothing is preloaded there.
//
// With a blurred copy: the image is in the page from the start, so the curtain always opens right
// away on hover. If the photo hasn't arrived yet, the blur shows and sharpens in place.
//
// Without one: the curtain only opens once the photo has arrived, or it would open on an empty
// frame. A photo that arrives while the pointer is already on the card waits for the next hover,
// so a hover either opens the curtain right away or not at all, never with a late jump.
export default function ProductCardHoverPhoto({ photo, sizes, imageClassName }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasBlur = Boolean(photo.blurDataUrl);
  const ready = hasBlur || loaded;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !window.matchMedia("(pointer: fine)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  function handleLoad() {
    const card = frameRef.current?.closest(".group");
    if (!card?.matches(":hover")) {
      setLoaded(true);
      return;
    }
    card.addEventListener("pointerleave", () => setLoaded(true), { once: true });
  }

  return (
    <div
      ref={frameRef}
      aria-hidden
      data-loaded={ready || undefined}
      className="ease-expo-out absolute inset-0 transition-[clip-path] duration-900 [clip-path:inset(100%_0_0_0)] motion-reduce:transition-none pointer-fine:group-hover:data-loaded:[clip-path:inset(0_0_0_0)]"
    >
      {(hasBlur || shouldLoad) && (
        <ProductPhoto
          src={photo.url}
          alt=""
          blurDataUrl={photo.blurDataUrl}
          sizes={sizes}
          // Lazy until the card is near the screen.
          lowPriority={shouldLoad}
          onLoad={hasBlur ? undefined : handleLoad}
          imageClassName={imageClassName}
        />
      )}
    </div>
  );
}
