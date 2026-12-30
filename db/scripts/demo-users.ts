// Creates the two demo accounts from constants/auth/demo-accounts.constants.ts.
//   npm run db:demo-users
// Safe to run again: it puts their name, role and password back to those values.

import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";

import { demoAccounts } from "../../constants/auth/demo-accounts.constants";
import { db } from "../index";
import { accounts, users } from "../schema";

async function main() {
  for (const { name, email, password, role } of demoAccounts) {
    const [user] = await db
      .insert(users)
      .values({ id: randomUUID(), name, email, role })
      .onConflictDoUpdate({ target: users.email, set: { name, role } })
      .returning({ id: users.id });

    // Better Auth keeps a password in an account row with the provider "credential".
    const hash = await hashPassword(password);
    const updated = await db
      .update(accounts)
      .set({ password: hash })
      .where(and(eq(accounts.userId, user.id), eq(accounts.providerId, "credential")))
      .returning({ id: accounts.id });

    if (updated.length === 0) {
      await db.insert(accounts).values({
        id: randomUUID(),
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: hash,
      });
    }
    console.log(`${email} is ready (${role})`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
