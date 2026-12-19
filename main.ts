import * as fs from "node:fs";
import * as path from "node:path";

const LINE = "Prod Is Down (we deployed confidence, not code)";
const LIMIT = 140;

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function validateOutageLine(candidate: string): void {
  assert(candidate.length >= 1 && candidate.length <= LIMIT, `length ${candidate.length} exceeds ${LIMIT}`);
  assert(!candidate.includes("\n") && !candidate.includes("\r"), "must stay on one line");
  assert([...candidate].every((ch) => ch >= " " && ch <= "~"), "only printable ASCII allowed");
  assert(candidate === candidate.trim(), "no leading or trailing whitespace");
  assert(!candidate.endsWith("."), "this entry intentionally has no final period");

  const open = candidate.indexOf("(");
  assert(open > 0, "a parenthetical reason is required");
  assert(candidate.indexOf("(", open + 1) === -1, "exactly one opening parenthesis");
  assert(candidate.endsWith(")"), "parenthetical must close at the end of the line");
  assert(candidate.indexOf(")") === candidate.length - 1, "exactly one closing parenthesis, at the end");

  const headline = candidate.slice(0, open).trimEnd();
  const reason = candidate.slice(open + 1, -1);
  const headlineWords = headline.split(/\s+/).filter(Boolean);
  assert(headlineWords.length === 3, `headline must be exactly three words, got ${headlineWords.length}`);
  assert(
    headlineWords.map((w) => w.toLowerCase()).join(" ") === "prod is down",
    "headline must announce that prod is down",
  );
  assert(reason.trim().length > 0, "parenthetical reason must be non-empty");
  assert(reason === reason.trim(), "parenthetical reason must not be padded");

  const allWords = candidate.replace(/[()]/g, " ").split(/\s+/).filter(Boolean);
  assert(allWords.length >= 6 && allWords.length <= 12, `unexpected word count ${allWords.length}`);

  const lowered = candidate.toLowerCase();
  for (const needed of ["prod", "down", "deployed", "confidence", "not code"]) {
    assert(lowered.includes(needed), `missing required topic text: ${needed}`);
  }
  for (const stock of ["as an ai", "synergy", "leverage", "best-in-class", "move fast"]) {
    assert(!lowered.includes(stock), `banned stock phrase present: ${stock}`);
  }
  assert(
    lowered.indexOf("confidence") < lowered.indexOf("not code"),
    "the joke lands confidence before the missing code",
  );
  assert(!candidate.includes("  "), "no double spaces anywhere in the line");
  assert(
    headlineWords.every((w) => /^[A-Z][a-z]+$/.test(w)),
    "each headline word is capitalized like a status banner",
  );
  assert(
    (reason.match(/,/g) ?? []).length === 1 && reason.includes(", not "),
    "reason must pivot on a single ', not ' contrast",
  );
  assert(
    reason.startsWith("we deployed "),
    "the team owns the deploy in the parenthetical reason",
  );
}

validateOutageLine(LINE);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
assert(typeof outputDir === "string" && outputDir.length > 0, "MAKEFUN_OUTPUT_DIR is not set");
fs.mkdirSync(outputDir, { recursive: true });

const payload = `${LINE}\n`;
const destination = path.join(outputDir, "entry.txt");
fs.writeFileSync(destination, payload, { encoding: "utf8" });

const roundTrip = fs.readFileSync(destination, "utf8");
assert(roundTrip === payload, "entry.txt did not read back byte-identical");
assert(roundTrip.endsWith("\n") && !roundTrip.endsWith("\n\n"), "exactly one trailing newline required");
assert(roundTrip.trimEnd().split("\n").length === 1, "entry.txt must hold a single line");

process.stdout.write(payload);
