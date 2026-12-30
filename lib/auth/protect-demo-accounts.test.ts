import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { admin } from "better-auth/plugins";
import { beforeAll, describe, expect, it } from "vitest";

import { demoAdmin, demoCustomer } from "@/constants/auth/demo-accounts.constants";

import { protectDemoAccounts } from "./protect-demo-accounts";

// The real library over an in-memory store, set up like lib/auth/auth.ts.
const store = { user: [], session: [], account: [], verification: [] } as Record<
  string,
  Record<string, unknown>[]
>;
const auth = betterAuth({
  baseURL: "http://localhost:3000",
  secret: "a-secret-used-only-in-this-test-file",
  database: memoryAdapter(store),
  emailAndPassword: { enabled: true },
  hooks: { before: protectDemoAccounts },
  plugins: [admin()],
});

const asha = { name: "Asha", email: "asha@example.com", password: "ashas-password" };

async function call(path: string, cookie = "", body?: object) {
  return auth.handler(
    new Request(`http://localhost:3000/api/auth${path}`, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie },
      body: body && JSON.stringify(body),
    }),
  );
}

async function login({ email, password }: { email: string; password: string }) {
  const response = await call("/sign-in/email", "", { email, password });
  expect(response.status).toBe(200);
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

beforeAll(async () => {
  for (const { name, email, password } of [demoCustomer, demoAdmin, asha]) {
    await call("/sign-up/email", "", { name, email, password });
  }
  store.user.find((user) => user.email === demoAdmin.email)!.role = demoAdmin.role;
});

describe.each([demoCustomer, demoAdmin])("$name", (account) => {
  it("can log in, read its session and log out", async () => {
    const cookie = await login(account);
    const session = await (await call("/get-session", cookie)).json();
    expect(session.user.email).toBe(account.email);
    expect((await call("/sign-out", cookie, {})).status).toBe(200);
  });

  it.each([
    ["/change-password", { currentPassword: account.password, newPassword: "taken-over-123" }],
    ["/update-user", { name: "Hacked" }],
    ["/revoke-sessions", {}],
    ["/revoke-other-sessions", {}],
    ["/list-sessions", undefined],
    ["/admin/list-users", undefined],
  ])("is refused at %s", async (path, body) => {
    const response = await call(path, await login(account), body);
    expect(response.status).toBe(403);
    await login(account);
  });
});

it("leaves other accounts alone", async () => {
  const cookie = await login(asha);
  expect((await call("/update-user", cookie, { name: "Asha V" })).status).toBe(200);
  expect((await call("/list-sessions", cookie)).status).toBe(200);
});
