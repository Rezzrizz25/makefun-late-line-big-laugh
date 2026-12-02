import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Late Line, Big Laugh — one funny excuse for being late to work.
// "My alarm clock quit this morning - no notice, no replacement."
// The twist: the alarm didn't fail, it QUIT — like an employee walking
// out. The stock excuse is "my alarm didn't go off"; this inverts it, so
// the line stays a straight-faced, believable excuse (an alarm that never
// rang) while the joke lands in the wording itself: no notice, and —
// worse — no replacement. Short, punchy, and fresh.
const ENTRY = "My alarm clock quit this morning - no notice, no replacement.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

// Gate: /output/entry.txt must be UTF-8 text of 1-140 characters, not only
// white space, and a single line. Each rule names its own failure so a bad
// entry can never slip through silently.
const GATE_RULES: Array<{ name: string; check: (t: string) => boolean; fail: (t: string) => string }> = [
  { name: "string", check: (t) => typeof t === "string", fail: () => "gate: entry must be a string" },
  { name: "length", check: (t) => t.length >= 1 && t.length <= 140, fail: (t) => `gate: entry must be 1-140 characters, got ${t.length}` },
  { name: "non-blank", check: (t) => t.trim().length > 0, fail: () => "gate: entry must not be only white space" },
  { name: "single-line", check: (t) => !t.includes("\n") && !t.includes("\r"), fail: () => "gate: entry must be a single line" },
];

function validate(text: string): void {
  for (const rule of GATE_RULES) {
    if (!rule.check(text)) throw new Error(rule.fail(text));
  }
}

validate(ENTRY);

// Write the entry with no trailing newline, read it back and compare
// byte-for-byte so a truncated or altered write is caught, not shipped,
// then report the gate dimensions in one place.
function emit(path: string, text: string): void {
  writeFileSync(path, text, "utf8");
  const written = readFileSync(path, "utf8");
  if (written !== text)
    throw new Error("verify: entry.txt does not match ENTRY byte-for-byte");
  const words = text.split(/\s+/).length;
  console.log(`wrote ${path} (${text.length} chars, ${words} words)`);
}

emit(join(outDir, "entry.txt"), ENTRY);
