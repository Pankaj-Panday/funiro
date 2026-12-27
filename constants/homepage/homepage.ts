import { Category, GalleryImage, RoomIdea } from "@/types/homepage/homepage.types";

export const categories: Category[] = [
  { img: "/assets/homepage/room-dining.webp", name: "Dining", room: "dining-room" },
  { img: "/assets/homepage/room-living.webp", name: "Living", room: "living-room" },
  { img: "/assets/homepage/room-bedroom.webp", name: "Bedroom", room: "bedroom" },
];

export const galleryImages: GalleryImage[] = [
  {
    id: 1,
    src: "/assets/homepage/gallery-1.webp",
    alt: "Turned wooden post of a four-poster bed",
    className:
      "row-span-2 md:col-span-2 md:row-span-2 lg:col-start-1 lg:col-span-1 lg:row-start-1 lg:row-span-3",
  },
  {
    id: 2,
    src: "/assets/homepage/gallery-2.webp",
    alt: "Cane sofa with rust cushions on a veranda beside a garden",
    className: "lg:col-start-2 lg:col-span-2 lg:row-start-2 lg:row-span-2",
  },
  {
    id: 3,
    src: "/assets/homepage/gallery-3.webp",
    alt: "Carved arch on a dark wood display cabinet",
    className: "lg:col-start-4 lg:row-start-3 lg:row-span-3",
  },
  {
    id: 4,
    src: "/assets/homepage/gallery-4.webp",
    alt: "Tan leather lounge chair and footstool in a sunlit room",
    className:
      "col-span-2 row-span-2 md:row-span-1 lg:col-start-5 lg:col-span-2 lg:row-start-2 lg:row-span-3",
  },
  {
    id: 5,
    src: "/assets/homepage/gallery-5.webp",
    alt: "Tall wooden bookshelf with books and plants",
    className: "md:row-span-2 lg:col-start-7 lg:col-span-2 lg:row-start-1 lg:row-span-4",
  },
  {
    id: 6,
    src: "/assets/homepage/gallery-6.webp",
    alt: "Green velvet sofa arm with a brass-capped leg",
    className:
      "row-span-2 md:col-span-2 md:row-span-1 lg:col-start-1 lg:col-span-2 lg:row-start-4 lg:row-span-4",
  },
  {
    id: 7,
    src: "/assets/homepage/gallery-7.webp",
    alt: "Two wooden dining chairs with green seats by a window",
    className: "md:row-span-2 lg:col-start-3 lg:row-start-4 lg:row-span-3",
  },
  {
    id: 8,
    src: "/assets/homepage/gallery-8.webp",
    alt: "Floral carving on a wooden headboard",
    className: "row-span-2 md:row-span-1 lg:col-start-5 lg:row-start-5 lg:row-span-3",
  },
  {
    id: 9,
    src: "/assets/homepage/gallery-9.webp",
    alt: "Teal velvet ottoman with button tufting",
    className: "row-span-2 md:row-span-1 lg:col-start-6 lg:col-span-2 lg:row-start-5 lg:row-span-2",
  },
];

export const roomIdeas: RoomIdea[] = [
  {
    image: "/assets/homepage/idea-bedroom.webp",
    room: "Bedroom",
    name: "Inner Peace",
    story: "A low sheesham bed, linen in soft neutrals and nothing you don't need.",
  },
  {
    image: "/assets/homepage/idea-dining.webp",
    room: "Dining",
    name: "Morning Light",
    story: "Mango wood chairs and a bench around a table made for long breakfasts.",
  },
  {
    image: "/assets/homepage/idea-workspace.webp",
    room: "Workspace",
    name: "Quiet Corner",
    story: "A light oak desk and a brass lamp: a work corner that stays tidy.",
  },
  {
    image: "/assets/homepage/idea-living.webp",
    room: "Living",
    name: "Soft Linen",
    story: "An oatmeal linen sofa and a low wooden table for slow evenings.",
  },
];
