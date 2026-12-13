"use client";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";

type PhotoLightboxProps = {
  // Pass a stable array (module scope or useMemo): the lightbox resets its position if it changes.
  slides: { src: string; alt: string }[];
  // null means closed; otherwise the photo the lightbox opens on.
  openAt: number | null;
  onClose: () => void;
};

export default function PhotoLightbox({ slides, openAt, onClose }: PhotoLightboxProps) {
  return (
    <Lightbox
      open={openAt !== null}
      index={openAt ?? 0}
      close={onClose}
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
  );
}
