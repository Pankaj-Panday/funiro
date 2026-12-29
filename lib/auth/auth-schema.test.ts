import { describe, expect, it } from "vitest";

import { loginSchema, safeNextPath, signupSchema } from "./auth-schema";

describe("auth schemas", () => {
  it("trims and lowercases the email", () => {
    const values = loginSchema.parse({ email: "  Asha@Example.COM ", password: "x" });
    expect(values.email).toBe("asha@example.com");
  });

  it("holds sign up passwords to 8 to 128 characters", () => {
    const signup = (length: number) =>
      signupSchema.safeParse({ name: "Asha", email: "a@b.co", password: "x".repeat(length) });

    expect(signup(7).success).toBe(false);
    expect(signup(8).success).toBe(true);
    expect(signup(128).success).toBe(true);
    expect(signup(129).success).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("keeps a path on this site", () => {
    expect(safeNextPath("/checkout?step=2#pay")).toBe("/checkout?step=2#pay");
  });

  it.each([
    null,
    "",
    "shop",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
  ])("sends %j home", (next) => {
    expect(safeNextPath(next)).toBe("/");
  });
});
