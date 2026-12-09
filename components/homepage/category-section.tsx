import { categories } from "@/constants/homepage/homepage";

import CategoryCard from "./category-card";

export default function Categories() {
  return (
    <section className="mt-20">
      <div className="content-container flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-12">
        <div>
          <p className="text-primary text-sm font-semibold tracking-[3px] uppercase">
            Shop by Room
          </p>
          <h2 className="text-heading text-ink mt-2 font-semibold">Browse The Range</h2>
        </div>

        <p className="text-ink-muted max-w-sm text-lg md:text-right">
          Furniture for every room, made from solid wood and built to last.
        </p>
      </div>

      <ul className="lg:content-container mt-10 flex snap-x snap-mandatory scroll-px-[4%] scrollbar-none gap-4 overflow-x-auto px-[4%] pb-2 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {categories.map((category, index) => (
          <li key={category.name} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <CategoryCard category={category} number={index + 1} />
          </li>
        ))}
      </ul>
    </section>
  );
}
