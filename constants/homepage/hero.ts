// The hero's pieces, in the order they appear. Each image is a transparent cut-out of the product
// standing on the same floor line, so they all share one frame without per-image positioning.
export type HeroPieceConfig = {
  slug: string;
  image: string;
};

export const HERO_PIECES: HeroPieceConfig[] = [
  { slug: "kursi-accent-chair", image: "/assets/homepage/hero-kursi.webp" },
  { slug: "kosi-2-seater-sofa", image: "/assets/homepage/hero-kosi.webp" },
  { slug: "baithak-lounge-chair", image: "/assets/homepage/hero-baithak.webp" },
  { slug: "peetha-ottoman", image: "/assets/homepage/hero-peetha.webp" },
];
