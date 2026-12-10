"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";

import { cn } from "@/lib/utils";
import type { RoomIdea } from "@/types/homepage/homepage.types";

type RoomSpotlightProps = {
  rooms: RoomIdea[];
  // The section heading, rendered on the server and placed above the room details.
  children: ReactNode;
};

export default function RoomSpotlight({ rooms, children }: RoomSpotlightProps) {
  const [active, setActive] = useState(0);
  const room = rooms[active];

  return (
    <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[30%_1fr] lg:gap-14">
      <div className="flex flex-col justify-between gap-10">
        {children}

        <div>
          {/* Keyed so the details fade in again whenever the room changes. */}
          <div key={active} className="animate-in fade-in slide-in-from-bottom-1 duration-500">
            <p className="text-primary text-sm tracking-[3px] uppercase">
              {String(active + 1).padStart(2, "0")} — {room.room}
            </p>
            <h3 className="text-subheading text-ink mt-1 font-serif font-medium">{room.name}</h3>
            <p className="text-ink-muted mt-2 max-w-sm">{room.story}</p>
          </div>

          <div className="mt-6 flex gap-3">
            {rooms.map((r, i) => (
              <button
                key={r.name}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${r.room}: ${r.name}`}
                aria-pressed={i === active}
                className={cn(
                  "relative h-24 w-19 overflow-hidden rounded-xs outline-1 outline-offset-3 transition-opacity duration-300",
                  i === active
                    ? "outline-primary opacity-100"
                    : "opacity-45 outline-transparent hover:opacity-80",
                )}
              >
                <Image src={r.image} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* All photos stay mounted and stacked, so switching rooms is a crossfade with nothing to load. */}
      <div className="group relative h-110 overflow-hidden rounded-sm lg:h-140">
        {rooms.map((r, i) => (
          <Image
            key={r.name}
            src={r.image}
            alt={`${r.room}: ${r.name}`}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            aria-hidden={i !== active}
            className={cn(
              "object-cover transition-[opacity,scale] duration-700 ease-out group-hover:scale-105",
              i === active ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>
    </div>
  );
}
