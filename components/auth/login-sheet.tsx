"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

import AuthForm from "./auth-form";

// The page under the sheet is the history entry before /login. TypeScript's DOM types don't include
// the Navigation API yet, and older browsers don't have it, so those return home.
function getPageUnderneath() {
  const { navigation } = window as Window & {
    navigation?: {
      entries: () => { url: string | null }[];
      currentEntry: { index: number } | null;
    };
  };
  const index = navigation?.currentEntry?.index ?? 0;
  const previous = navigation?.entries()[index - 1]?.url;
  if (!previous) return "/";

  const { pathname, search } = new URL(previous);
  return pathname + search;
}

// The login form in a side sheet, styled like the cart. Opening it pushed /login onto the history,
// so closing it steps back to the page underneath once the slide-out has finished.
export default function LoginSheet() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const signedIn = useRef(false);

  // A sheet that mounts already open skips its slide-in, so open it one frame later.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  function handleClosed() {
    // The page underneath was rendered for a guest, so fetch it again with the new session. Only
    // once we are back on it: refreshing /login while logged in redirects to the account page.
    if (signedIn.current) {
      window.addEventListener("popstate", () => router.refresh(), { once: true });
    }
    router.back();
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(isOpen) => !isOpen && handleClosed()}
    >
      <SheetContent
        overlayClassName="z-55"
        className="z-60 gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-110"
      >
        <SheetHeader className="border-border border-b px-6 py-4">
          <SheetTitle className="text-subheading font-serif">Your account</SheetTitle>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="px-6 py-8">
            <AuthForm
              getReturnPath={getPageUnderneath}
              onDone={() => {
                signedIn.current = true;
                setOpen(false);
              }}
            />
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
