#!/usr/bin/env node
/**
 * check-raw-values: a stylesheet may not gain one more hex colour or pixel text size.
 *
 * What this is, plainly: the site uses the shared design tokens, but nothing stopped a stylesheet from
 * typing its own colour or text size beside them. check:ds-version reads token definitions and Tailwind
 * classes, and check:viz-type reads the smallest size only. On 31.12.2026 the CSS held 619 hex colours and
 * 477 text sizes in pixels. Kris approved this check the same day: the design
 * system is the floor, not the ceiling, and the rules had become too loose.
 *
 * It does not ask for the old values to move. Each file is held at the count it has, a new file starts
 * at 0, and a file that comes down stays down. Some are deliberate, such as the colours of an illustration;
 * they are inside the count and cost nothing until someone adds another.
 *
 *   node scripts/check-raw-values.mjs             the check
 *   node scripts/check-raw-values.mjs --list      every value, with its file and line
 *   node scripts/check-raw-values.mjs --update    lower the caps after a clean-up (never raises one)
 *   node scripts/check-raw-values.mjs --selftest  the rule, with controls that must fail
 *
 * EXITS: 0 clean, 1 a stylesheet grew, 2 this script is broken and judged nothing.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUDGET = path.join(ROOT, "scripts/raw-values-budget.json");
const ROOTS = ["app", "components"];
const KINDS = {
  colour: /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi,
  size: /(?<![\w-])font(?:-size)?\s*:[^;{}]*?(?<![\w.-])\d*\.?\d+px/gi,
};

/** Every raw value in one stylesheet: { kind, line, text }. Comments and selectors are not values. */
export function scan(css) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  // `#faq {` is a selector: blank whatever stands between a rule boundary and its opening brace.
  const src = css.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[{};])([^{};]*)(?=\{)/g, (_, edge, sel) => edge + blank(sel));
  return Object.entries(KINDS).flatMap(([kind, re]) =>
    [...src.matchAll(re)].map((m) => ({ kind, line: src.slice(0, m.index).split("\n").length, text: m[0].replace(/\s+/g, " ") })));
}

export function judge(counts, caps) {
  const grew = [], fell = [];
  for (const file of new Set([...Object.keys(counts), ...Object.keys(caps)])) {
    for (const kind of Object.keys(KINDS)) {
      const now = counts[file]?.[kind] ?? 0, cap = caps[file]?.[kind] ?? 0;
      if (now > cap) grew.push({ file, kind, now, cap });
      if (now < cap) fell.push({ file, kind, now, cap });
    }
  }
  return { grew, fell };
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".css")) out.push(full);
  }
  return out;
}

function selftest() {
  let bad = 0;
  const eq = (name, got, want) => { const ok = got === want; bad += !ok; console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${got} (want ${want})`); };
  const n = (css, kind) => scan(css).filter((s) => s.kind === kind).length;
  eq("control: a typed colour is caught", n(".a { color: #0a2342; }", "colour"), 1);
  eq("a colour in a gradient and one in a fallback are caught", n(".a { background: linear-gradient(#fff, var(--x, #0a2342)); }", "colour"), 2);
  eq("a colour kept in a local variable is caught", n(".a { --landing-x: #abc; }", "colour"), 1);
  eq("control: a pixel text size is caught", n(".a { font-size: 13px; }", "size"), 1);
  eq("the font shorthand is caught", n(".a { font: 600 13.5px/1.4 sans-serif; }", "size"), 1);
  eq("a value inside a media query is caught", n("@media (min-width: 900px) { .a { font-size: 14px } }", "size"), 1);
  eq("a token is allowed", scan(".a { color: var(--ds-text-1); font-size: var(--type-small); }").length, 0);
  eq("a selector that looks like a colour is not one", scan("#fade, #add:hover { gap: 1px }").length, 0);
  eq("a comment is not code", scan("/* #fff 13px */ .a { gap: 1px }").length, 0);
  eq("other pixels are not text sizes", scan(".a { padding: 13px; font-weight: 600; }").length, 0);
  eq("ratchet: one more in a file is refused", judge({ a: { colour: 2 } }, { a: { colour: 1 } }).grew.length, 1);
  eq("ratchet: a new file starts at 0", judge({ b: { size: 1 } }, {}).grew.length, 1);
  eq("ratchet: a move from colour to size is refused", judge({ a: { size: 1 } }, { a: { colour: 1 } }).grew.length, 1);
  eq("ratchet: fewer passes", judge({ a: { colour: 1 } }, { a: { colour: 2 } }).grew.length, 0);
  console.log(bad ? `\ncheck-raw-values selftest: ${bad} failed` : "\ncheck-raw-values selftest: all arms hold");
  return bad ? 2 : 0;
}

function main() {
  const arg = process.argv[2];
  if (arg === "--selftest") return selftest();
  const files = ROOTS.flatMap((r) => walk(path.join(ROOT, r))).sort();
  if (files.length < 5) { console.error(`check-raw-values: found only ${files.length} stylesheet(s), judged nothing`); return 2; }
  const counts = {}, total = { colour: 0, size: 0 };
  for (const full of files) {
    const file = path.relative(ROOT, full).split(path.sep).join("/");
    for (const s of scan(readFileSync(full, "utf8"))) {
      counts[file] ??= { colour: 0, size: 0 };
      counts[file][s.kind] += 1; total[s.kind] += 1;
      if (arg === "--list") console.log(`${file}:${s.line}  [${s.kind}] ${s.text}`);
    }
  }
  const says = `${total.colour} hex colour(s) and ${total.size} pixel text size(s) in ${files.length} stylesheet(s)`;
  if (arg === "--list") { console.log(`\n${says}`); return 0; }
  const first = !existsSync(BUDGET);
  const { grew, fell } = judge(counts, first ? {} : JSON.parse(readFileSync(BUDGET, "utf8")).files);
  if (arg === "--update" && (first || !grew.length)) {
    writeFileSync(BUDGET, JSON.stringify({ note: "hex colours and pixel text sizes per stylesheet; a count may only go down (scripts/check-raw-values.mjs)", total, files: counts }, null, 2) + "\n");
    console.log(`check-raw-values: caps written, ${says}`);
    return 0;
  }
  if (first) { console.error("check-raw-values: scripts/raw-values-budget.json is missing, judged nothing"); return 2; }
  if (grew.length) {
    console.error("check-raw-values: these stylesheets gained a raw value:");
    for (const g of grew) console.error(`  ${g.file}: ${g.now} ${g.kind}(s), cap ${g.cap}`);
    console.error("  Use a token from vendor/portlink-tokens or the type scale (--type-*). If the value is missing, add it in\n  portlink-platform first. --list shows every value.");
    return 1;
  }
  console.log(`check-raw-values: ok, ${says}, no file above its cap${fell.length ? ` (${fell.length} below: lower with --update)` : ""}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
