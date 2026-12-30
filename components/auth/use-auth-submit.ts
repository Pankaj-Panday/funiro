"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { safeNextPath } from "@/lib/auth/auth-schema";

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Log in instead.",
};
const fallbackError = "Something went wrong. Please try again.";

// Runs a sign in or sign up call, then either leaves the form or says what went wrong.
export function useAuthSubmit(onDone?: () => void) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // The last error stays up while a retry is pending, so the form doesn't jump on every attempt.
  async function submit(request: () => Promise<{ error: { code?: string } | null }>) {
    setPending(true);
    try {
      const result = await request();
      if (result.error) {
        setError(errorMessages[result.error.code ?? ""] ?? fallbackError);
        return;
      }
      if (onDone) {
        onDone();
        return;
      }

      // Back to the page that sent the user here (`?next=`), or home.
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeNextPath(next));
      router.refresh();
    } catch {
      setError(fallbackError);
    } finally {
      setPending(false);
    }
  }

  return { error, pending, submit };
}
