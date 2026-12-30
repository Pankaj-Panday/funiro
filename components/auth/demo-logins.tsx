"use client";

import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { demoAdmin, demoCustomer } from "@/constants/auth/demo-accounts.constants";
import { authClient } from "@/lib/auth/auth-client";

import { useAuthSubmit } from "./use-auth-submit";

type Props = {
  onDone?: () => void;
  delay: number;
};

// One-click logins for visitors who just want to look around.
export default function DemoLogins({ onDone, delay }: Props) {
  const customer = useAuthSubmit(onDone);
  // A full page load, so the popup doesn't stay open over the admin page.
  const admin = useAuthSubmit(() => window.location.replace("/admin"));

  const pending = customer.pending || admin.pending;
  const error = customer.error ?? admin.error;

  function login({ email, password }: { email: string; password: string }) {
    return () => authClient.signIn.email({ email, password });
  }

  return (
    <Reveal delay={delay} className="bg-surface p-5">
      <p className="text-dark text-sm font-medium">Just looking around? Use a demo account</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => customer.submit(login(demoCustomer))}
          className="h-11"
        >
          Customer
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => admin.submit(login(demoAdmin))}
          className="h-11"
        >
          Admin
        </Button>
      </div>
      <p className="text-ink-muted mt-4 text-xs">
        The demo admin can open the whole admin panel, but can&apos;t save or delete anything.
      </p>
      {error && (
        <p role="alert" className="text-destructive mt-3 text-sm">
          {error}
        </p>
      )}
    </Reveal>
  );
}
