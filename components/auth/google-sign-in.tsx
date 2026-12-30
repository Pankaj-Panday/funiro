"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";
import { safeNextPath } from "@/lib/auth/auth-schema";

const fallbackError = "Google login didn't work. Please try again.";

// Codes that come back as /login?error=… when Google login fails.
const errorMessages: Record<string, string> = {
  account_not_linked: "This email already has a password. Log in with it above.",
  // The visitor pressed Cancel on Google's screen, so there is nothing to explain.
  access_denied: "",
};

type Props = {
  // Where to come back to. Without it, `?next=` decides, like the password form.
  getReturnPath?: () => string;
  delay: number;
};

export default function GoogleSignIn({ getReturnPath, delay }: Props) {
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);

  // Coming back from Google with the Back button can restore this page as it was, still pending.
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) setPending(false);
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  function handleFailure() {
    setFailed(true);
    setPending(false);
  }

  // On success the button stays disabled while the browser leaves for Google. A second request would
  // replace the state cookie the first one needs when Google sends the visitor back.
  async function handleClick() {
    setFailed(false);
    setPending(true);
    const next = new URLSearchParams(window.location.search).get("next");
    const returnPath = safeNextPath(next ?? getReturnPath?.() ?? null);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin + returnPath,
        errorCallbackURL: `${window.location.origin}/login?next=${encodeURIComponent(returnPath)}`,
      });
      if (error) handleFailure();
    } catch {
      handleFailure();
    }
  }

  return (
    <Reveal delay={delay}>
      <div className="text-ink-muted mt-2 mb-6 flex items-center gap-4 text-sm">
        <span className="bg-border h-px flex-1" />
        or
        <span className="bg-border h-px flex-1" />
      </div>
      <Button
        variant="outline"
        disabled={pending}
        onClick={handleClick}
        className="h-13 w-full gap-3"
      >
        <Image src="/assets/shared/google-g.svg" alt="" width={18} height={18} />
        Continue with Google
      </Button>
      {/* Always takes its line, so an error showing up doesn't move the centred form. */}
      <p role="alert" className="text-destructive mt-4 min-h-lh text-sm">
        {failed ? (
          fallbackError
        ) : (
          <Suspense>
            <ErrorFromUrl />
          </Suspense>
        )}
      </p>
    </Reveal>
  );
}

function ErrorFromUrl() {
  const code = useSearchParams().get("error");
  return code && (errorMessages[code] ?? fallbackError);
}
