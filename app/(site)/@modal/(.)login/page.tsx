import type { Metadata } from "next";

import LoginSheet from "@/components/auth/login-sheet";

// Catches in-app clicks on /login and shows the form in a side sheet over the current page.
// The URL still changes to /login, so a refresh or a shared link opens the full login page.
export const metadata: Metadata = { title: "Log in | Funiro" };

export default function LoginModal() {
  return <LoginSheet />;
}
