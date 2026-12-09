"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { type NewsletterState, subscribe } from "@/lib/newsletter/subscribe";

const initialState: NewsletterState = { status: "idle" };

// The row and the message line keep fixed heights, so submitting doesn't move the footer.
export default function NewsletterForm() {
  const [state, formAction, pending] = useActionState(subscribe, initialState);

  return (
    <form action={formAction} className="w-75">
      <div className="flex h-10 items-end gap-3">
        {state.status === "success" ? (
          <p className="text-dark py-[9px] text-sm">Thanks for subscribing!</p>
        ) : (
          <>
            <input
              type="email"
              name="email"
              required
              placeholder="Enter Your Email Address"
              autoComplete="off"
              aria-invalid={state.status === "error"}
              className="border-dark placeholder:text-light w-[200px] border-0 border-b bg-transparent px-[2px] py-[9px] text-sm outline-none placeholder:text-sm placeholder:font-normal"
            />

            <Button
              type="submit"
              variant="text"
              size="none"
              disabled={pending}
              className="border-dark border-0 border-b px-[2px] py-[9px] text-sm"
            >
              Subscribe
            </Button>
          </>
        )}
      </div>

      <p role="alert" className="text-destructive mt-2 min-h-4 text-xs">
        {state.status === "error" ? state.message : null}
      </p>
    </form>
  );
}
