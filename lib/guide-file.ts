/** Reads the user guide from `content/guide.md` (server only; see `lib/guide.ts`). */
import { readFileSync } from "node:fs";
import path from "node:path";

import { parseGuide, type Guide } from "./guide";

export const GUIDE_FILE = path.join("content", "guide.md");

export function loadGuide(root: string = process.cwd()): Guide {
  return parseGuide(readFileSync(path.join(root, GUIDE_FILE), "utf8"));
}
