"use client";

import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/button";

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function Error({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="content-container flex flex-col items-center py-20 text-center sm:py-28 lg:py-32">
      <h1 className="text-dark text-heading font-semibold">Something went wrong</h1>

      <p className="text-light mt-4 max-w-md">
        Please try again. If it keeps happening, come back in a few minutes.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Button size="lg" className="h-11 px-6" onClick={() => retry()}>
          Try again
        </Button>
        <ButtonLink href="/" variant="outline" size="lg" className="h-11 px-6">
          Back to Home
        </ButtonLink>
      </div>
    </section>
  );
}
