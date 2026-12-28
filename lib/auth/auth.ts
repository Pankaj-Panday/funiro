import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";

// The secret and base URL are read from BETTER_AUTH_SECRET and BETTER_AUTH_URL.
export const auth = betterAuth({
  // The adapter's transactions stay off (its default): the neon-http driver has none.
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: { users, sessions, accounts, verifications },
  }),
  emailAndPassword: { enabled: true },
  // nextCookies has to be last: it sets the cookies when auth is called from a server action.
  plugins: [admin(), nextCookies()],
});
