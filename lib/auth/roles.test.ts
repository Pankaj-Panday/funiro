import { describe, expect, it } from "vitest";

import { canEditAdmin, canViewAdmin } from "./roles";

describe("admin roles", () => {
  it.each([
    ["admin", true, true],
    ["demo_admin", true, false],
    ["user", false, false],
    ["", false, false],
    [null, false, false],
    [undefined, false, false],
  ])("%s: view %s, edit %s", (role, view, edit) => {
    expect(canViewAdmin(role)).toBe(view);
    expect(canEditAdmin(role)).toBe(edit);
  });
});
