import Image from "next/image";

import { cn } from "@/lib/utils";

const PLACEHOLDER = "/assets/shared/product-placeholder.svg";

type Props = {
  // Missing until the product has photos: the placeholder picture shows instead.
  src?: string | null;
  alt: string;
  sizes?: string;
  eager?: boolean;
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
  sizes = "100vw",
  eager = false,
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
        loading={eager ? "eager" : undefined}
        fetchPriority={eager ? "high" : undefined}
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
