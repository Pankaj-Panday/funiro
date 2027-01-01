import { getSession } from "./get-session";
import { isDemoEmail } from "./is-demo-email";

// Whose cart and wishlist are kept in the database. Null for guests, and for the demo accounts,
// because many visitors share those.
export async function getAccountUserId() {
  const session = await getSession();
  if (!session || isDemoEmail(session.user.email)) return null;

  return session.user.id;
}
