import Image from "next/image";

import { features } from "@/constants/shared/features.constants";

export default function FeaturesStrip() {
  return (
    <section className="bg-cream mt-21 py-14 md:py-25">
      <div className="content-container grid gap-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
        {features.map((feature) => (
          <div key={feature.name} className="flex gap-2.5">
            <Image src={feature.icon} alt="" width={60} height={60} className="size-15 shrink-0" />

            <div>
              <h2 className="text-foreground mb-0.5 text-xl font-semibold">{feature.name}</h2>
              <p className="text-muted-foreground text-base leading-normal">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
