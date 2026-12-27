// The hero's pieces, in the order they appear. Each image is a transparent cut-out of the product
// standing on the same floor line, so they all share one frame without per-image positioning.
// The detail image is a close-up of the same piece's fabric or finish.
export type HeroPieceConfig = {
  slug: string;
  image: string;
  detailImage: string;
};

export const HERO_PIECES: HeroPieceConfig[] = [
  {
    slug: "kursi-accent-chair",
    image: "/assets/homepage/hero-kursi-studio.webp",
    detailImage: "/assets/homepage/hero-kursi-detail.webp",
  },
  {
    slug: "kosi-2-seater-sofa",
    image: "/assets/homepage/hero-kosi-studio.webp",
    detailImage: "/assets/homepage/hero-kosi-detail.webp",
  },
  {
    slug: "baithak-lounge-chair",
    image: "/assets/homepage/hero-baithak-studio.webp",
    detailImage: "/assets/homepage/hero-baithak-detail.webp",
  },
  {
    slug: "peetha-ottoman",
    image: "/assets/homepage/hero-peetha-studio.webp",
    detailImage: "/assets/homepage/hero-peetha-detail.webp",
  },
];
