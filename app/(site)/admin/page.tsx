import type { Metadata } from "next";

import Reveal from "@/components/shared/reveal";
import { requireAdminViewer } from "@/lib/auth/get-session";

// A function, so a customer's not-found page doesn't carry the admin title.
export async function generateMetadata(): Promise<Metadata> {
  await requireAdminViewer();
  return { title: "Admin | Funiro", robots: { index: false } };
}

export default async function AdminPage() {
  // Checked here as well as in the layout, which doesn't run again on moves between admin pages.
  const user = await requireAdminViewer();

  return (
    <Reveal>
      <h2 className="text-heading text-dark font-serif font-medium">Welcome, {user.name}</h2>
      <p className="text-ink-muted mt-2">Products, stock and orders will be managed here.</p>
    </Reveal>
  );
}
