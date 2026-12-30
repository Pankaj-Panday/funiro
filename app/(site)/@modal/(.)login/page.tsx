import type { Metadata } from "next";
import { redirect } from "next/navigation";

import LoginSheet from "@/components/auth/login-sheet";
import { getSession } from "@/lib/auth/get-session";

// Catches in-app clicks on /login and shows the form in a side sheet over the current page.
// The URL still changes to /login, so a refresh or a shared link opens the full login page.
export const metadata: Metadata = { title: "Log in | Funiro" };

export default async function LoginModal() {
  // A click can beat the header finding out that the visitor is already logged in.
  if (await getSession()) redirect("/account");

  return <LoginSheet />;
}
