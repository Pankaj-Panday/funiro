import { headers } from "next/headers";
import { cache } from "react";

import { auth } from "./auth";

// The logged-in user and session, or null. Checked against the database once per request, however
// many components ask. Reading the cookie makes the page that calls this render on every request.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));
