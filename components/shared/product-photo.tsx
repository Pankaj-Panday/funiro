import Image from "next/image";

import { cn } from "@/lib/utils";

const PLACEHOLDER = "/assets/shared/product-placeholder.svg";

type Props = {
  // Missing until the product has photos: the placeholder picture shows instead.
  src?: string | null;
  alt: string;
  // A tiny blurred copy of the photo, shown in its place until it has loaded.
  blurDataUrl?: string | null;
  sizes?: string;
  eager?: boolean;
  // Loads now but behind everything else: for a photo that isn't seen yet but should be ready.
  lowPriority?: boolean;
  onLoad?: () => void;
  // Sizes the frame. By default it fills its positioned parent, so the container decides.
  className?: string;
  // For effects on the picture itself, like a hover zoom.
  imageClassName?: string;
  // A small caption on the placeholder, e.g. the colour that has no photos yet.
  caption?: { label: string; swatch?: string };
};

// The one component for every product picture, so a missing photo looks the same everywhere.
export default function ProductPhoto({
  src,
  alt,
  blurDataUrl,
  sizes = "100vw",
  eager = false,
  lowPriority = false,
  onLoad,
  className,
  imageClassName,
  caption,
}: Props) {
  return (
    <div className={cn("bg-surface relative size-full", className)}>
      <Image
        src={src || PLACEHOLDER}
        alt={alt}
        fill
        loading={eager || lowPriority ? "eager" : undefined}
        fetchPriority={eager ? "high" : lowPriority ? "low" : undefined}
        onLoad={onLoad}
        placeholder={src && blurDataUrl ? "blur" : "empty"}
        blurDataURL={blurDataUrl ?? undefined}
        sizes={sizes}
        className={cn("object-cover", imageClassName)}
      />
      {!src && caption && (
        <p className="text-ink-muted absolute bottom-3 left-3 flex items-center gap-2 text-xs">
          {caption.swatch && (
            <span
              aria-hidden
              style={{ backgroundColor: caption.swatch }}
              className="border-ink/15 size-3 shrink-0 rounded-full border"
            />
          )}
          {caption.label}
        </p>
      )}
    </div>
  );
}
