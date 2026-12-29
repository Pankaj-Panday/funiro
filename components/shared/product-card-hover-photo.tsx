"use client";

import { useEffect, useRef, useState } from "react";

import ProductPhoto from "@/components/shared/product-photo";

type Props = {
  photo: { url: string; alt: string };
  sizes: string;
  imageClassName?: string;
};

// The second photo, uncovered from the bottom on hover with the same curtain the card opens with.
// A lazy image inside a fully clipped layer never counts as visible, so the browser would only
// fetch it on the first hover and the curtain would open on an empty frame. Instead, on devices
// with a mouse, it starts loading (at low priority) once the card is near the screen, and the
// curtain only opens once the photo has arrived. Touch has no hover, so nothing loads there.
export default function ProductCardHoverPhoto({ photo, sizes, imageClassName }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);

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

  return (
    <div
      ref={frameRef}
      aria-hidden
      data-loaded={loaded || undefined}
      className="ease-expo-out absolute inset-0 transition-[clip-path] duration-900 [clip-path:inset(100%_0_0_0)] motion-reduce:transition-none pointer-fine:group-hover:data-loaded:[clip-path:inset(0_0_0_0)]"
    >
      {shouldLoad && (
        <ProductPhoto
          src={photo.url}
          alt=""
          sizes={sizes}
          lowPriority
          onLoad={() => setLoaded(true)}
          imageClassName={imageClassName}
        />
      )}
    </div>
  );
}
