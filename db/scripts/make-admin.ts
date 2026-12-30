// Gives an existing account the admin role. Sign up or log in with Google first.
//   npm run db:make-admin -- you@example.com

import { eq } from "drizzle-orm";

import { db } from "../index";
import { users } from "../schema";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Usage: npm run db:make-admin -- you@example.com");

  const updated = await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.email, email))
    .returning({ id: users.id });
  if (updated.length === 0) throw new Error(`No account uses ${email}. Log in with it once first.`);

  console.log(`${email} is now an admin.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
