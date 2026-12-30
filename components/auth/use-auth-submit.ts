"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { safeNextPath } from "@/lib/auth/auth-schema";

// Both mention Google, because someone who joined that way has no password to log in with. The log in
// message is the same for every email, so it doesn't reveal who has an account or how they log in.
const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That didn't match. Joined with Google? Use it below.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "This email has an account. Log in or use Google.",
};
// Better Auth's answer to too many attempts has a status but no code.
const rateLimitError = "Too many attempts. Wait a few seconds and try again.";
const fallbackError = "Something went wrong. Please try again.";

// Runs a sign in or sign up call, then either leaves the form or says what went wrong.
export function useAuthSubmit(onDone?: () => void) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // The last error stays up while a retry is pending, so the form doesn't jump on every attempt.
  async function submit(
    request: () => Promise<{ error: { code?: string; status?: number } | null }>,
  ) {
    setPending(true);
    try {
      const result = await request();
      if (result.error) {
        const { code = "", status } = result.error;
        setError(status === 429 ? rateLimitError : (errorMessages[code] ?? fallbackError));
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
