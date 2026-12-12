"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

import ImageReveal from "@/components/shared/image-reveal";
import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { AFTER_HEADING, EASE_EXPO_OUT, STAGGER } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";
import type { RoomIdea } from "@/types/homepage/homepage.types";

// The reveal takes ~1.8s, leaving about 5s to look at each room.
const AUTOPLAY_MS = 7000;
const PHOTO_SIZES = "(min-width: 1024px) 60vw, 100vw";

type RoomSpotlightProps = {
  rooms: RoomIdea[];
  // The section heading, rendered on the server and placed above the room details.
  children: ReactNode;
};

export default function RoomSpotlight({ rooms, children }: RoomSpotlightProps) {
  const [active, setActive] = useState(0);
  // The room shown before the current one stays under the new photo while it wipes in.
  const [previous, setPrevious] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const reduceMotion = useReducedMotion();

  const room = rooms[active];

  const select = (index: number) => {
    if (index === active) return;
    setPrevious(active);
    setActive(index);
  };

  // Re-armed on every change, so a manual pick restarts the countdown. Pauses while the user is
  // hovering or focused on the details (not the photo), while the section is off-screen, and for
  // reduced motion.
  useEffect(() => {
    if (!inView || paused || reduceMotion) return;
    const id = setTimeout(() => {
      setPrevious(active);
      setActive((active + 1) % rooms.length);
    }, AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [active, inView, paused, reduceMotion, rooms.length]);

  return (
    <div ref={rootRef} className="flex flex-col gap-10 lg:grid lg:grid-cols-[30%_1fr] lg:gap-14">
      <div
        // Mouse and keyboard only: a tap would otherwise leave it paused (sticky hover, focus).
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
        onBlur={() => setPaused(false)}
        className="flex flex-col justify-between gap-10"
      >
        {children}

        <div>
          {/* Keyed by room: each change remounts the details already in view, so they replay
              the same reveal as the first load. */}
          <RevealTrigger key={active}>
            <Reveal as="p" className="text-primary text-sm tracking-[3px] uppercase">
              {String(active + 1).padStart(2, "0")} — {room.room}
            </Reveal>
            <MaskReveal
              as="h3"
              delay={0.08}
              className="text-subheading text-ink mt-1 font-serif font-medium"
            >
              {room.name}
            </MaskReveal>
            <Reveal as="p" delay={AFTER_HEADING} className="text-ink-muted mt-2 max-w-sm">
              {room.story}
            </Reveal>
          </RevealTrigger>

          <RevealTrigger className="mt-6 flex gap-3">
            {rooms.map((r, i) => (
              <Reveal key={r.name} delay={STAGGER + i * 0.08} className="relative">
                {i === active && (
                  <motion.span
                    layoutId="room-thumb-indicator"
                    transition={{ duration: 0.7, ease: EASE_EXPO_OUT }}
                    className="border-primary pointer-events-none absolute -inset-1 rounded-xs border"
                  />
                )}
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`Show ${r.room}: ${r.name}`}
                  aria-pressed={i === active}
                  className={cn(
                    "relative block h-24 w-19 overflow-hidden rounded-xs transition-opacity duration-500",
                    i === active ? "opacity-100" : "opacity-45 hover:opacity-80",
                  )}
                >
                  <Image src={r.image} alt="" fill sizes="80px" className="object-cover" />
                </button>
              </Reveal>
            ))}
          </RevealTrigger>
        </div>
      </div>

      <div className="group relative h-110 overflow-hidden rounded-sm lg:h-140">
        {previous !== null && (
          <Image
            src={rooms[previous].image}
            alt=""
            fill
            sizes={PHOTO_SIZES}
            className="object-cover"
          />
        )}

        {/* Keyed like the details, so every room change replays the first-load curtain from the
            right over the previous photo. The trigger stays unclipped so it can see itself. */}
        <RevealTrigger key={active} className="absolute inset-0">
          <ImageReveal
            from="right"
            className="absolute inset-0 overflow-hidden"
            image={
              <Image
                src={room.image}
                alt={`${room.room}: ${room.name}`}
                fill
                sizes={PHOTO_SIZES}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            }
          />
        </RevealTrigger>

        {/* Loads every room photo up front, so a change never waits on the network. */}
        <div aria-hidden className="invisible absolute inset-0">
          {rooms.map((r) => (
            <Image key={r.name} src={r.image} alt="" fill sizes={PHOTO_SIZES} />
          ))}
        </div>
      </div>
    </div>
  );
}
