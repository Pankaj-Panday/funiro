"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The Navigation API also counts client-side page changes, which document.referrer doesn't see.
// TypeScript's DOM types don't include it yet.
function cameFromThisSite() {
  const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
  if (navigation) return navigation.canGoBack;

  return window.history.length > 1 && document.referrer.startsWith(`${window.location.origin}/`);
}

// Goes back to where the visitor was, or home if they landed here from somewhere else.
export default function BackLink({ className }: { className?: string }) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Modified clicks open a new tab, which has nothing to go back to.
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (modified || !cameFromThisSite()) return;

    event.preventDefault();
    router.back();
  }

  return (
    <ButtonLink
      href="/"
      variant="text"
      size="none"
      onClick={handleClick}
      className={cn("gap-1.5", className)}
    >
      <ArrowLeft /> Back
    </ButtonLink>
  );
}
