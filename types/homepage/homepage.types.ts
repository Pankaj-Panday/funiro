export interface GalleryImage {
  id: number;
  src: string;
  alt: string;
  className: string;
}

export interface RoomIdea {
  image: string;
  room: string;
  name: string;
  story: string;
}

export interface Category {
  name: string;
  img: string;
  // The room's slug, for the shop's room filter (/shop?room=...).
  room: string;
}
