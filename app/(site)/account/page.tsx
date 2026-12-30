import type { Metadata } from "next";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/account/logout-button";
import PageBanner from "@/components/shared/page-banner";
import Reveal from "@/components/shared/reveal";
import { STAGGER } from "@/constants/shared/motion.constants";
import { getSession } from "@/lib/auth/get-session";

export const metadata: Metadata = {
  title: "Account | Funiro",
};

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/account");

  const { name, email } = session.user;

  return (
    <>
      <PageBanner title="Account" />

      <div className="content-container py-16">
        <Reveal>
          <h2 className="text-heading text-dark font-serif font-medium wrap-break-word">{name}</h2>
          <p className="text-ink-muted mt-2 wrap-break-word">{email}</p>
        </Reveal>
        <Reveal delay={STAGGER} className="mt-8">
          <LogoutButton />
        </Reveal>
      </div>
    </>
  );
}
