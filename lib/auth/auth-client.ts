import { createAuthClient } from "better-auth/react";

// Talks to app/api/auth on the same origin, so no base URL is needed.
export const authClient = createAuthClient();
