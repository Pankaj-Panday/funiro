"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";

export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const { data: session } = authClient.useSession();
  const wasLoggedIn = useRef(false);

  // Also runs in other open tabs: the auth client tells them about a log out, and this page would
  // otherwise keep showing the account there. Waiting for a session first skips the initial load,
  // when there isn't one yet.
  useEffect(() => {
    if (session) {
      wasLoggedIn.current = true;
    } else if (wasLoggedIn.current) {
      router.replace("/");
      // Drops the pages kept in memory, so Back can't show this account again.
      router.refresh();
    }
  }, [session, router]);

  async function handleLogout() {
    setPending(true);
    setFailed(false);

    try {
      const { error } = await authClient.signOut();
      if (error) throw error;
      // The session is gone now, so the effect above leaves the page.
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <>
      <Button variant="outline" disabled={pending} onClick={handleLogout} className="h-13 px-10">
        Log out
      </Button>
      {failed && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          Something went wrong. Please try again.
        </p>
      )}
    </>
  );
}
