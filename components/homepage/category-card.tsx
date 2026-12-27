import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import ImageReveal from "@/components/shared/image-reveal";
import { Category } from "@/types/homepage/homepage.types";

type CategoryCardProps = {
  category: Category;
  number: number;
};

export default function CategoryCard({ category, number }: CategoryCardProps) {
  return (
    <Link
      href={`/shop?room=${category.room}`}
      className="group relative isolate block aspect-4/5 overflow-hidden rounded-sm"
    >
      <ImageReveal
        className="absolute inset-0"
        image={
          <Image
            src={category.img}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 78vw"
            className="object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-105"
          />
        }
      >
        <div className="from-ink/80 via-ink/30 absolute inset-0 bg-linear-to-t via-40% to-transparent" />

        <div className="text-background absolute inset-x-0 bottom-0 flex items-end justify-between p-5 lg:p-6">
          <div>
            <span className="text-sm font-medium tracking-[3px] opacity-90">
              {String(number).padStart(2, "0")}
            </span>
            <h3 className="text-subheading font-serif font-semibold">{category.name}</h3>
          </div>

          {/* An inset shadow grows from the border to the centre, so the fill closes in like an iris
              and opens back out on leave. The circle sits on its own GPU layer so the fill isn't
              dropped for a frame while the photo behind it zooms. */}
          <span className="border-background/60 flex size-10 transform-gpu items-center justify-center rounded-full border shadow-[inset_0_0_0_0_var(--color-background)] transition-shadow duration-300 ease-in-out group-hover:shadow-[inset_0_0_0_1.25rem_var(--color-background)]">
            <ArrowRight className="group-hover:text-ink size-4 transition duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </ImageReveal>
    </Link>
  );
}
