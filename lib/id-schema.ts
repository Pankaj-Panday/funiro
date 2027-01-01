import { z } from "zod";

// The largest value a Postgres integer column holds.
const MAX_INTEGER = 2_147_483_647;

// An id that comes from the browser.
export const idSchema = z.number().int().positive().max(MAX_INTEGER);
