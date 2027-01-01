import { demoAccounts } from "@/constants/auth/demo-accounts.constants";

export const isDemoEmail = (email?: string) =>
  demoAccounts.some((account) => account.email === email);
