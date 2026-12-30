// What `users.role` can hold. Better Auth gives real powers (list, ban and edit users) to "admin"
// only, so the public demo login has a role of its own that its API refuses.
export type Role = "user" | "demo_admin" | "admin";

// Who may open the admin pages.
export function canViewAdmin(role?: string | null) {
  return role === "admin" || role === "demo_admin";
}

// Who may save or delete there. Every admin action has to check this on the server.
export function canEditAdmin(role?: string | null) {
  return role === "admin";
}
