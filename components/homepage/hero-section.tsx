import { ButtonLink } from "@/components/ui/button";
import { MASK_CLASS } from "@/constants/shared/motion.constants";

// Plain CSS so the hero plays before hydration and never waits on JavaScript.
const enter = "animate-in fill-mode-both ease-expo-out motion-reduce:animate-none";

export default function HeroSection() {
  return (
    <section className="relative h-[calc(100vh-var(--header-height))] max-h-180 min-h-100 overflow-hidden">
      <div
        aria-hidden
        className={`${enter} zoom-in-[1.12] absolute inset-0 -z-10 bg-[url('/assets/homepage/heroSectionbg.jpg')] bg-cover bg-bottom bg-no-repeat duration-2400`}
      />
      <div className="content-container flex h-full items-center justify-end">
        <div
          className={`${enter} fade-in bg-peach w-full rounded-[10px] px-10 pt-[3.8rem] pb-[2.4rem] delay-100 duration-1200 lg:w-1/2`}
        >
          <p
            className={`${enter} fade-in slide-in-from-bottom-6 text-ink text-sm font-semibold tracking-[3px] uppercase delay-400 duration-1100`}
          >
            New Arrival
          </p>

          <h1 className="text-primary text-display mt-1 mb-4 font-bold">
            <span className={MASK_CLASS}>
              <span
                className={`${enter} slide-in-from-bottom-[110%] block delay-550 duration-1100`}
              >
                Discover Our <br /> New Collection
              </span>
            </span>
          </h1>

          <p
            className={`${enter} fade-in slide-in-from-bottom-6 text-ink mb-8 text-lg/6 font-medium delay-700 duration-1100 sm:leading-[1.3]`}
          >
            Solid sheesham and mango wood, shaped by hand in our Ramnagar workshop. Furniture made
            to be lived with, for years.
          </p>

          <ButtonLink
            href="/shop"
            size="none"
            className={`${enter} fade-in slide-in-from-bottom-6 px-[4.2rem] py-[1.3rem] text-sm delay-850 duration-1100`}
          >
            Shop Now
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
