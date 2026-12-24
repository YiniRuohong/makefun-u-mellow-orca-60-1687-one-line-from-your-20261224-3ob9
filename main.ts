import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sentence } from "./sentence.ts";

const MIN_LEN = 1;
const MAX_LEN = 199;

export type Validation = { ok: boolean; reason: string };

// Validator used by main and by selftest.ts.
export function validateEntry(text: string): Validation {
  if (typeof text !== "string") return { ok: false, reason: "not a string" };
  if (text.length < MIN_LEN) return { ok: false, reason: "empty" };
  if (text.length > MAX_LEN) return { ok: false, reason: "too long" };
  return { ok: true, reason: "ok" };
}

function isEntryLengthOk(text: string): boolean {
  return text.length >= MIN_LEN && text.length <= MAX_LEN;
}

function run(): void {
  const entry = sentence;

  const check = validateEntry(entry);
  if (!check.ok) {
    throw new Error(`Invalid entry (${check.reason}): length ${entry.length}`);
  }
  if (!isEntryLengthOk(entry)) {
    throw new Error("Entry length out of range");
  }
  if (entry.length < 1 || entry.length > 199 || entry !== entry.trimEnd()) {
    throw new Error("Entry must be 1-199 chars with no trailing whitespace");
  }

  const outPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, entry, { encoding: "utf8" });

  console.log(`wrote ${outPath}`);
  console.log(`length: ${entry.length}`);
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  run();
}
