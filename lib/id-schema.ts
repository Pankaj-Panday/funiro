import { z } from "zod";

import { isValidId } from "@/lib/is-valid-id";

// An id that comes from the browser.
export const idSchema = z.custom<number>(isValidId);
