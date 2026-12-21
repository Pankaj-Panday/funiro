"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import FormatPrice from "@/components/shared/format-price";
import { EASE_EXPO_OUT, MASK_CLASS } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/types/product/catalog.types";

export type HeroPiece = {
  product: ProductCardData;
  image: string;
};

// How long each piece stays, and how long the active tab's line takes to fill.
const AUTOPLAY_MS = 7000;

// The stage is half the content width on desktop (82vw wide, so about 41vw) and the full width below.
const PIECE_SIZES = "(min-width: 1024px) 41vw, 100vw";

// The old piece leaves to the left, quickly; the new one then glides in from the right.
const PIECE_EXIT_SECONDS = 0.45;
const PIECE_ENTER_SECONDS = 1.4;
const PIECE_EXIT_EASE = [0.5, 0, 0.9, 0.5] as const;

// Plain CSS so the first piece and the text play before hydration.
const enterClass = "animate-in fill-mode-both ease-expo-out motion-reduce:animate-none";

type HeroStageProps = {
  pieces: HeroPiece[];
  // The eyebrow, heading, paragraph and Shop Now link, rendered on the server.
  children: ReactNode;
};

export default function HeroStage({ pieces, children }: HeroStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);

  // Each of these alone pauses the autoplay (and the tab line with it).
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isBrowserTabHidden, setIsBrowserTabHidden] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const isOnScreen = useInView(sectionRef, { amount: 0.2 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const updateHidden = () => setIsBrowserTabHidden(document.hidden);
    updateHidden();
    document.addEventListener("visibilitychange", updateHidden);
    return () => document.removeEventListener("visibilitychange", updateHidden);
  }, []);

  const isPaused = isHovered || hasFocus || isBrowserTabHidden || !isOnScreen;
  const canAutoplay = !reduceMotion && pieces.length > 1;

  const select = (index: number) => {
    if (index === activeIndex) return;
    setHasSwitched(true);
    setActiveIndex(index);
  };

  const selectNext = () => {
    select((activeIndex + 1) % pieces.length);
  };

  // Mouse and keyboard only: a tap would otherwise leave it paused (sticky hover, focus).
  const pauseHandlers = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setIsHovered(true);
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setIsHovered(false);
    },
    onFocus: (event: React.FocusEvent) => {
      if (event.target.matches(":focus-visible")) setHasFocus(true);
    },
    onBlur: () => setHasFocus(false),
  };

  const activePiece = pieces[activeIndex];

  // Without pieces (their products are missing) the hero is just the text.
  if (!activePiece) {
    return (
      <section className="bg-surface py-16">
        <div className="content-container lg:max-w-135">{children}</div>
      </section>
    );
  }

  // The caption waits for the old piece to leave before it rises.
  const captionDelayClasses = hasSwitched
    ? { name: "delay-500", price: "delay-600" }
    : { name: "delay-900", price: "delay-1000" };

  return (
    <section
      ref={sectionRef}
      className="bg-surface relative overflow-hidden lg:h-[calc(100vh-var(--header-height))] lg:max-h-180 lg:min-h-150"
    >
      <div className="content-container relative flex flex-col py-9 lg:h-full lg:justify-center lg:py-0">
        <div className="relative z-10 lg:max-w-135">
          {children}

          <div
            {...pauseHandlers}
            className={`${enterClass} fade-in slide-in-from-bottom-6 mt-10 flex gap-3.5 delay-850 duration-1100 lg:mt-12 lg:gap-5`}
          >
            {pieces.map((piece, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={piece.product.slug}
                  type="button"
                  onClick={() => select(index)}
                  aria-pressed={isActive}
                  aria-label={`Show ${piece.product.name}`}
                  className={cn(
                    "relative min-h-11 flex-1 pt-3.5 pb-2.5 text-left text-sm font-medium transition-colors duration-400",
                    isActive ? "text-ink" : "text-ink-muted",
                  )}
                >
                  {piece.product.name.split(" ")[0]}

                  {/* The track, with the line sliding in from the left over the autoplay time. */}
                  <span className="bg-ink/15 absolute inset-x-0 top-0 h-0.5 overflow-hidden">
                    {isActive && (
                      <span
                        key={activeIndex}
                        onAnimationEnd={canAutoplay ? selectNext : undefined}
                        style={
                          canAutoplay
                            ? {
                                animationDuration: `${AUTOPLAY_MS}ms`,
                                animationPlayState: isPaused ? "paused" : "running",
                              }
                            : undefined
                        }
                        className={cn(
                          "bg-ink block size-full",
                          canAutoplay &&
                            "animate-in slide-in-from-left-full fill-mode-forwards ease-linear",
                        )}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* The stage: under lg it sits below the tabs; on desktop it fills the right half. */}
        <div className="relative mx-auto mt-2 h-[clamp(18.75rem,82vw,27.5rem)] w-full max-w-140 lg:absolute lg:inset-y-0 lg:-right-16 lg:mx-0 lg:mt-0 lg:h-auto lg:w-1/2 lg:max-w-175">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeIndex}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 130, scale: 1.07 }}
              animate={{
                opacity: 1,
                x: 0,
                scale: 1,
                transition: {
                  duration: PIECE_ENTER_SECONDS,
                  ease: EASE_EXPO_OUT,
                  // The piece is fully visible after about a fifth of its glide.
                  opacity: { duration: 0.3 },
                },
              }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: PIECE_EXIT_SECONDS } }
                  : {
                      opacity: 0,
                      x: -90,
                      scale: 0.97,
                      transition: { duration: PIECE_EXIT_SECONDS, ease: PIECE_EXIT_EASE },
                    }
              }
              className="absolute inset-0 will-change-transform"
            >
              <PieceImage
                piece={activePiece}
                isFirst={activeIndex === 0}
                playCssEntrance={!hasSwitched && activeIndex === 0}
              />
            </motion.div>
          </AnimatePresence>

          {/* Loads every other piece up front, so a switch never waits on the network. */}
          <div aria-hidden className="invisible absolute inset-0">
            {pieces.map((piece) => (
              <Image
                key={piece.product.slug}
                src={piece.image}
                alt=""
                fill
                sizes={PIECE_SIZES}
                loading="eager"
              />
            ))}
          </div>
        </div>

        <div
          {...pauseHandlers}
          className="relative z-10 mt-4 lg:absolute lg:right-0 lg:bottom-6 lg:mt-0 lg:text-right"
        >
          {/* Keyed by piece: each change remounts the lines, which rise through their masks. */}
          <div key={activeIndex}>
            <span className={MASK_CLASS}>
              <span
                className={`${enterClass} slide-in-from-bottom-[110%] text-subheading text-ink block font-serif font-medium duration-1100 ${captionDelayClasses.name}`}
              >
                {activePiece.product.name}
              </span>
            </span>
            <span className={MASK_CLASS}>
              <span
                className={`${enterClass} slide-in-from-bottom-[110%] flex items-baseline gap-3 duration-1100 lg:justify-end ${captionDelayClasses.price}`}
              >
                <FormatPrice price={activePiece.product.price} className="text-ink font-medium" />
                {activePiece.product.compareAtPrice !== null && (
                  <FormatPrice
                    price={activePiece.product.compareAtPrice}
                    className="text-ink-muted text-sm line-through"
                  />
                )}
                <Link
                  href={`/product/${activePiece.product.slug}`}
                  aria-label={`View ${activePiece.product.name}`}
                  className="text-primary text-sm underline underline-offset-4"
                >
                  View
                </Link>
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

type PieceImageProps = {
  piece: HeroPiece;
  isFirst: boolean;
  playCssEntrance: boolean;
};

// The first piece glides in with plain CSS so it does not wait for hydration. Whether to play it
// is decided once, at mount, so a later re-render never starts or cuts the animation.
function PieceImage({ piece, isFirst, playCssEntrance }: PieceImageProps) {
  const [playEntrance] = useState(playCssEntrance);

  return (
    <div
      className={cn(
        "relative size-full",
        playEntrance &&
          `${enterClass} fade-in slide-in-from-right-[130px] zoom-in-[1.07] delay-200 duration-1400`,
      )}
    >
      <Image
        src={piece.image}
        alt={piece.product.name}
        fill
        sizes={PIECE_SIZES}
        priority={isFirst}
        className="object-contain"
      />
    </div>
  );
}
