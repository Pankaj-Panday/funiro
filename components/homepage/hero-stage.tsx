"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import FormatPrice from "@/components/shared/format-price";
import ImageReveal from "@/components/shared/image-reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { EASE_EXPO_OUT, MASK_CLASS } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/types/product/catalog.types";

export type HeroPiece = {
  product: ProductCardData;
  // The cut-out on the stage.
  image: string;
  // A close-up of its fabric or finish.
  detailImage: string;
};

// How long each piece stays, and how long the active tab's line takes to fill.
const AUTOPLAY_MS = 7000;

// The stage is under half the screen on desktop and the full width below.
const PIECE_SIZES = "(min-width: 1024px) 42vw, 100vw";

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
  // The piece shown before this one; null until the first switch.
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const hasSwitched = previousIndex !== null;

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
    setPreviousIndex(activeIndex);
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
  const previousPiece = previousIndex === null ? null : pieces[previousIndex];

  // Without pieces (their products are missing) the hero is just the text.
  if (!activePiece) {
    return (
      <section className="bg-surface py-16">
        <div className="wide-container lg:max-w-135">{children}</div>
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
      <div className="wide-container flex flex-col py-9 lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-8 lg:py-0 xl:gap-10">
        <div className="lg:max-w-135">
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

        {/* The arch with the piece, then a narrow column with the close-up and the caption. */}
        <div className="mt-6 lg:mt-0 xl:flex xl:items-end xl:gap-8">
          <div className="relative mx-auto aspect-895/760 w-full max-w-140 xl:mx-0 xl:max-w-none xl:flex-1">
            {/* Gives the piece a place to stand. Wide pieces reach a little past its sides. */}
            <div
              aria-hidden
              className={`${enterClass} fade-in slide-in-from-bottom-16 bg-primary/15 absolute -top-6 bottom-0 left-1/2 w-[72%] -translate-x-1/2 rounded-t-full delay-100 duration-1400 lg:top-[-14%]`}
            />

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

          <div {...pauseHandlers} className="mt-4 xl:mt-0 xl:w-48 xl:shrink-0">
            {/* The new close-up opens from the bottom, like the product cards, over the old one. */}
            <div className="relative mb-5 hidden aspect-4/5 overflow-hidden rounded-sm xl:block">
              {previousPiece && <DetailImage piece={previousPiece} />}

              <RevealTrigger key={activeIndex} className="absolute inset-0">
                <ImageReveal
                  className="absolute inset-0 overflow-hidden"
                  delay={hasSwitched ? 0.3 : 0.5}
                  image={<DetailImage piece={activePiece} />}
                />
              </RevealTrigger>

              <div aria-hidden className="invisible absolute inset-0">
                {pieces.map((piece) => (
                  <DetailImage key={piece.product.slug} piece={piece} />
                ))}
              </div>
            </div>

            {/* All captions share one grid cell, so it is always as tall as the longest name and
                nothing moves on a switch. The key remounts the active one, which replays its rise. */}
            <div className="grid">
              {pieces.map((piece, index) => {
                const isActive = index === activeIndex;

                return (
                  <div
                    key={`${piece.product.slug}-${isActive}`}
                    className={cn("col-start-1 row-start-1", !isActive && "invisible")}
                  >
                    <PieceCaption product={piece.product} delayClasses={captionDelayClasses} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DetailImage({ piece }: { piece: HeroPiece }) {
  return (
    <Image
      src={piece.detailImage}
      alt=""
      fill
      sizes="192px"
      loading="eager"
      className="object-cover"
    />
  );
}

type PieceCaptionProps = {
  product: ProductCardData;
  delayClasses: { name: string; price: string };
};

// The name and the price line, each rising through its mask.
function PieceCaption({ product, delayClasses }: PieceCaptionProps) {
  const riseClass = `${enterClass} slide-in-from-bottom-[110%] duration-1100`;

  return (
    <>
      <span className={MASK_CLASS}>
        <span
          className={`${riseClass} text-subheading text-ink block font-serif font-medium ${delayClasses.name}`}
        >
          {product.name}
        </span>
      </span>
      <span className={MASK_CLASS}>
        <span className={`${riseClass} flex items-baseline gap-3 ${delayClasses.price}`}>
          <FormatPrice price={product.price} className="text-ink font-medium" />
          {product.compareAtPrice !== null && (
            <FormatPrice
              price={product.compareAtPrice}
              className="text-ink-muted text-sm line-through"
            />
          )}
          <Link
            href={`/product/${product.slug}`}
            aria-label={`View ${product.name}`}
            className="text-primary text-sm underline underline-offset-4"
          >
            View
          </Link>
        </span>
      </span>
    </>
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
