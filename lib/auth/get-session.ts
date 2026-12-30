import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "./auth";
import { canViewAdmin } from "./roles";

// The logged-in user and session, or null. Checked against the database once per request, however
// many components ask. Reading the cookie makes the page that calls this render on every request.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

// The user of an admin page. Customers get the not-found page, so it doesn't confirm that there is
// an admin area at this address.
export async function requireAdminViewer() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (!canViewAdmin(session.user.role)) notFound();

  return session.user;
}
