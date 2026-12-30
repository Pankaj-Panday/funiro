import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import AuthForm from "@/components/auth/auth-form";
import BackLink from "@/components/auth/back-link";
import ImageReveal from "@/components/shared/image-reveal";
import Logo from "@/components/shared/logo";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";
import { getSession } from "@/lib/auth/get-session";

export const metadata: Metadata = {
  title: "Log in | Funiro",
};

export default async function LoginPage() {
  if (await getSession()) redirect("/account");

  return (
    <main className="flex min-h-svh flex-col lg:grid lg:grid-cols-2">
      {/* A band at the top on small screens, the left half on large. */}
      <RevealTrigger className="relative h-[40svh] md:h-[45svh] lg:sticky lg:top-0 lg:h-svh">
        <ImageReveal
          className="absolute inset-0 overflow-hidden"
          image={
            <Image
              src="/assets/homepage/room-living.webp"
              alt=""
              fill
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              // The photo is small, so stretched this large it needs a soft blur. The slight zoom
              // hides the blur's faded edges.
              className="scale-105 object-cover blur-xs"
            />
          }
        >
          <div className="bg-ink/35 absolute inset-0" />
        </ImageReveal>

        {/* On large screens these sit above the form instead. */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4%] py-4 md:px-12 md:py-6 lg:hidden">
          <Logo small className="[&_span]:text-background" />
          <BackLink className="text-background" />
        </div>

        <div className="text-background absolute inset-x-[4%] bottom-6 md:inset-x-12 md:bottom-10 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 xl:inset-x-16">
          {/* Waits for the photo, so the light text never sits on the bare page. */}
          <Reveal delay={AFTER_HEADING * 2}>
            <p className="text-display font-serif font-semibold">Welcome back</p>
            <p className="text-lead mt-2">Your cart, wishlist and orders, on every device.</p>
          </Reveal>
        </div>
      </RevealTrigger>

      <div className="bg-background flex flex-1 flex-col px-[4%] pt-8 pb-12 md:px-12 md:pt-12 lg:pt-8 lg:pb-0 xl:px-16">
        <div className="mb-8 flex items-center justify-between max-lg:hidden">
          <Logo small />
          <BackLink />
        </div>

        <div className="mx-auto w-full max-w-md lg:flex lg:max-w-105 lg:flex-1 lg:flex-col lg:justify-center lg:pb-12">
          <RevealTrigger>
            <Reveal as="p" className="text-ink-muted text-xs tracking-widest uppercase">
              Your account
            </Reveal>
            <AuthForm headings={{ login: "Log in to Funiro", signup: "Create your account" }} />
          </RevealTrigger>
        </div>
      </div>
    </main>
  );
}
