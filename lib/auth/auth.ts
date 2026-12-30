import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";

import { protectDemoAccounts } from "./protect-demo-accounts";

// The secret and base URL are read from BETTER_AUTH_SECRET and BETTER_AUTH_URL.
export const auth = betterAuth({
  // The adapter's transactions stay off (its default): the neon-http driver has none.
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: { users, sessions, accounts, verifications },
  }),
  emailAndPassword: { enabled: true },
  // A Google login never joins an existing password account whose email was not verified (Better
  // Auth's default). Otherwise anyone could sign up with someone else's email and wait for them to
  // log in with Google, then share the account.
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account",
    },
  },
  hooks: { before: protectDemoAccounts },
  // nextCookies has to be last: it sets the cookies when auth is called from a server action.
  plugins: [admin(), nextCookies()],
});
