"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

import ImageReveal from "@/components/shared/image-reveal";
import { SheetClose } from "@/components/ui/sheet";
import { categories } from "@/constants/homepage/homepage";

import { MENU_ITEM, menuDelay } from "./menu-motion";

type MobileMenuRoomsProps = {
  // Cascade position of the eyebrow; the cards follow one step apart.
  firstIndex: number;
  className?: string;
};

export default function MobileMenuRooms({ firstIndex, className }: MobileMenuRoomsProps) {
  return (
    <section aria-labelledby="menu-rooms-title" className={className}>
      <motion.h2
        id="menu-rooms-title"
        variants={MENU_ITEM}
        custom={firstIndex}
        className="text-primary font-sans text-xs font-semibold tracking-widest uppercase"
      >
        Shop by room
      </motion.h2>

      <ul className="mt-3 grid grid-cols-3 gap-2.5">
        {categories.map((category, index) => (
          <li key={category.name}>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  href={`/shop?room=${category.room}`}
                  className="group bg-surface relative isolate block aspect-4/5 overflow-hidden rounded-xs"
                />
              }
            >
              <ImageReveal
                className="absolute inset-0"
                delay={menuDelay(firstIndex + index)}
                image={
                  <Image
                    src={category.img}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 120px, 30vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                }
              >
                <span className="from-ink/80 via-ink/30 absolute inset-0 bg-linear-to-t via-40% to-transparent" />
                <span className="text-background absolute bottom-2 left-2.5 font-serif text-sm font-semibold">
                  {category.name}
                </span>
              </ImageReveal>
            </SheetClose>
          </li>
        ))}
      </ul>
    </section>
  );
}
