import { ButtonLink } from "@/components/ui/button";
import { roomIdeas } from "@/constants/homepage/homepage";

import RoomSpotlight from "./room-spotlight";

export default function ExploreSection() {
  return (
    <section className="bg-surface mt-20 py-16 lg:py-22">
      <div className="mx-auto w-[92%] max-w-360 lg:w-[90%]">
        <RoomSpotlight rooms={roomIdeas}>
          <div>
            <p className="text-primary text-sm font-semibold tracking-[3px] uppercase">
              Room Ideas
            </p>
            <h2 className="text-heading text-ink mt-2 font-semibold">
              Rooms styled in our workshop
            </h2>
            <p className="text-ink-muted mt-3 max-w-md text-lg">
              See how the pieces live together, then shop the room you like.
            </p>
            <ButtonLink
              href="/shop"
              variant="outline-primary"
              size="none"
              className="mt-6 px-9 py-3 text-sm"
            >
              Explore More
            </ButtonLink>
          </div>
        </RoomSpotlight>
      </div>
    </section>
  );
}
