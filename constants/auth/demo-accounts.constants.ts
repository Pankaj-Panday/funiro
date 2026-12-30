import type { Role } from "@/lib/auth/roles";

type DemoAccount = { name: string; email: string; password: string; role: Role };

// Public on purpose: the login form offers these to every visitor. ".example" addresses can't be
// registered by anyone, so nobody can receive mail for them or claim them through Google.
export const demoCustomer: DemoAccount = {
  name: "Demo Customer",
  email: "customer@funiro.example",
  password: "funiro-demo-customer",
  role: "user",
};

export const demoAdmin: DemoAccount = {
  name: "Demo Admin",
  email: "admin@funiro.example",
  password: "funiro-demo-admin",
  role: "demo_admin",
};

export const demoAccounts = [demoCustomer, demoAdmin];
