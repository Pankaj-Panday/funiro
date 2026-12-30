import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";

import { demoAccounts } from "@/constants/auth/demo-accounts.constants";

// Logging in and out, and reading your own session.
const openPaths = ["/sign-in/", "/sign-up/", "/sign-out", "/get-session", "/callback/", "/error"];

// Many visitors share the demo accounts, so none of them may change the password or name, log the
// others out, or list their sessions (which hold IP addresses). Everything is refused unless it is
// on the list above, so an endpoint added by a later version starts out refused as well.
export const protectDemoAccounts = createAuthMiddleware(async (ctx) => {
  if (openPaths.some((path) => ctx.path.startsWith(path))) return;

  const session = await getSessionFromCtx(ctx);
  if (demoAccounts.some((account) => account.email === session?.user.email)) {
    throw new APIError("FORBIDDEN", {
      code: "DEMO_ACCOUNT",
      message: "The demo accounts can't be changed.",
    });
  }
});
