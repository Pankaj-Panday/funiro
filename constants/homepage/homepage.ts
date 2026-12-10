import { Category, GalleryImage, RoomIdea } from "@/types/homepage/homepage.types";

export const categories: Category[] = [
  { img: "/assets/homepage/category1.jpg", name: "Dining" },
  { img: "/assets/homepage/category2.jpg", name: "Living" },
  { img: "/assets/homepage/category3.jpg", name: "Bedroom" },
];

export const galleryImages: GalleryImage[] = [
  {
    id: 1,
    src: "/assets/homepage/galleryImg1.jpg",
    alt: "Modern shelving unit with indoor plants and home decor",
    className:
      "row-span-2 md:col-span-2 md:row-span-2 lg:col-start-1 lg:col-span-1 lg:row-start-1 lg:row-span-3",
  },
  {
    id: 2,
    src: "/assets/homepage/galleryImg2.jpg",
    alt: "Minimal home office desk with a laptop and vintage radio",
    className: "lg:col-start-2 lg:col-span-2 lg:row-start-2 lg:row-span-2",
  },
  {
    id: 3,
    src: "/assets/homepage/galleryImg3.jpg",
    alt: "Wooden armchair in a cozy living room corner",
    className: "lg:col-start-4 lg:row-start-3 lg:row-span-3",
  },
  {
    id: 4,
    src: "/assets/homepage/galleryImg4.jpg",
    alt: "Wooden side tables with a vase of flowers and a camera",
    className:
      "col-span-2 row-span-2 md:row-span-1 lg:col-start-5 lg:col-span-2 lg:row-start-2 lg:row-span-3",
  },
  {
    id: 5,
    src: "/assets/homepage/galleryImg5.jpg",
    alt: "Bright dining room with a modern pendant light",
    className: "md:row-span-2 lg:col-start-7 lg:col-span-2 lg:row-start-1 lg:row-span-4",
  },
  {
    id: 6,
    src: "/assets/homepage/galleryImg6.jpg",
    alt: "Contemporary bedroom with a padded headboard",
    className:
      "row-span-2 md:col-span-2 md:row-span-1 lg:col-start-1 lg:col-span-2 lg:row-start-4 lg:row-span-4",
  },
  {
    id: 7,
    src: "/assets/homepage/galleryImg7.jpg",
    alt: "Sunlit dining area with a wooden table and indoor plants",
    className: "md:row-span-2 lg:col-start-3 lg:row-start-4 lg:row-span-3",
  },
  {
    id: 8,
    src: "/assets/homepage/galleryImg8.jpg",
    alt: "Framed wall art with decorative vase on a marble surface",
    className: "row-span-2 md:row-span-1 lg:col-start-5 lg:row-start-5 lg:row-span-3",
  },
  {
    id: 9,
    src: "/assets/homepage/galleryImg9.jpg",
    alt: "Modern kitchen with open shelves and patterned backsplash",
    className: "row-span-2 md:row-span-1 lg:col-start-6 lg:col-span-2 lg:row-start-5 lg:row-span-2",
  },
];

export const roomIdeas: RoomIdea[] = [
  {
    image: "/assets/homepage/exploreBedRoom.jpg",
    room: "Bedroom",
    name: "Inner Peace",
    story: "A low sheesham bed, linen in soft neutrals and nothing you don't need.",
  },
  {
    image: "/assets/homepage/sliderImg1.jpg",
    room: "Dining",
    name: "Morning Light",
    story: "Mango wood chairs around a table made for long breakfasts.",
  },
  {
    image: "/assets/homepage/sliderImg2.jpg",
    room: "Workspace",
    name: "Quiet Corner",
    story: "A small chest and a lamp: a desk corner that stays tidy.",
  },
  {
    image: "/assets/homepage/sliderImg3.jpg",
    room: "Living",
    name: "Soft Linen",
    story: "Woven textures and a round tray table for slow evenings.",
  },
];
