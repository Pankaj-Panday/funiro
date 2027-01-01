// The largest value a Postgres integer column holds.
const MAX_INTEGER = 2_147_483_647;

// Checks an id that comes from the browser. No zod here, so client code doesn't download it.
export const isValidId = (id: unknown): id is number =>
  typeof id === "number" && Number.isInteger(id) && id > 0 && id <= MAX_INTEGER;
