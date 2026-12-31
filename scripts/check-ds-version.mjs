#!/usr/bin/env node
/**
 * check-ds-version.mjs: canonical @portlink/tokens parity guard for portlink-landing
 * (Portlink Rule #51).
 *
 * Enforces:
 *   1. vendor/portlink-tokens/ matches its shipped CHECKSUMS.txt (verify.mjs) AND the
 *      CHECKSUMS.txt SHA-256 equals the canonical release digest pinned below
 *      (TOKEN_PACKAGE.md consumer step 3), so a copy that is behind or edited together
 *      with its own CHECKSUMS.txt fails.
 *   2. vendor/tokens.d14.css matches scripts/tokens-d14.mjs --check verbatim.
 *   3. Retired legacy v4.1.3 files in app/_ds/ (path retired) do not return.
 *   4. Zero downstream --ds-* or --wh-lane-* definitions outside vendor/portlink-tokens/
 *      and generated vendor/tokens.d14.css.
 *   5. Zero Tailwind arbitrary value utilities (bg-[#...], p-[...], text-[...], etc. with
 *      literal color or size values) in app/ and components/.
 *
 * Flags:
 *   --selftest  run pass and fail arms on synthetic inputs before trusting the gate
 *   --quiet     suppress success summary line
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const QUIET = process.argv.includes("--quiet");
const SELFTEST = process.argv.includes("--selftest");

const VENDOR_DIR = path.join(ROOT, "vendor/portlink-tokens");
const VENDOR_VERIFY = path.join(VENDOR_DIR, "verify.mjs");
const D14_SCRIPT = path.join(ROOT, "scripts/tokens-d14.mjs");
const D14_OUT = path.join(ROOT, "vendor/tokens.d14.css");

// Canonical release pin: CHECKSUMS.txt SHA-256 of the released @portlink/tokens version, from
// Portlink-app/portlink-platform src/design-system/package-releases.json at a main commit.
// Bump both values together, only when vendoring a newer release.
const PINNED_RELEASE = {
  version: "3.1.0",
  checksumsSha256: "40bf009fb104b35ad2400afda054b02496c4446742186060f70a17fe52704589",
};

// The ten design rules, copied unchanged from portlink-platform's docs/design/DESIGN_RULES.md. An edited copy is refused:
// change them there. Once the vendored token package carries the file, this copy and pin go, and the skill reads vendor/.
const DESIGN_RULES_SHA256 = "5415f9b743b3637aaf702d7b5cc87ca8f9dd625fabc9d2262949a61a329dc113";

/** Null when the copy is the pinned one; otherwise what is wrong. A missing file is wrong: the skill opens with it. */
export function checkDesignRules(bytes, rel, pin = DESIGN_RULES_SHA256) {
  if (bytes === null) return `${rel} is missing; copy docs/design/DESIGN_RULES.md from portlink-platform`;
  if (createHash("sha256").update(bytes).digest("hex") === pin) return null;
  return `${rel} was edited here; change docs/design/DESIGN_RULES.md in portlink-platform and copy it`;
}

export function checkReleasePin(version, checksumsBytes, pin = PINNED_RELEASE) {
  const got = createHash("sha256").update(checksumsBytes).digest("hex");
  if (version !== pin.version || got !== pin.checksumsSha256) {
    return `vendored @portlink/tokens ${version} (CHECKSUMS sha256 ${got}) is not the pinned release ${pin.version} (${pin.checksumsSha256}); re-vendor packages/portlink-tokens from portlink-platform main and update PINNED_RELEASE`;
  }
  return null;
}

const RETIRED_FILES = [
  "app/_ds/portlink-tokens.dist.css",
  "app/_ds/VERSION",
  "app/_ds/manifest.json",
  "app/_ds/ds-styles.css",
  "app/_ds/ds-styles.bundle.css",
];

// Matches downstream custom property definitions for canonical --ds-* and --wh-lane-* tokens
// in CSS declarations, inline JSX style object keys, or CSSStyleDeclaration.setProperty calls.
const DOWNSTREAM_DS_DEF_RE =
  /(?:(?:^|[\s{;])(--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)\s*:|['"`](--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)['"`]\s*:|setProperty\(\s*['"`](--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)['"`])/gm;

// Matches Tailwind arbitrary value classes carrying literal colors or sizes (e.g. bg-[#fff], p-[12px], text-[1.2rem], gap-[10px]).
const TW_ARBITRARY_RE =
  /(?:^|[\s"'`])(?:[a-z0-9-]+:)*(?:bg|text|border|ring|outline|fill|stroke|from|via|to|p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|w|h|min-w|max-w|min-h|max-h|size|rounded|rounded-[trblse]{1,2}|leading|tracking|shadow|top|right|bottom|left|inset|inset-x|inset-y)-\[(?:#[0-9a-fA-F]{3,8}|rgba?\([^)\]]+\)|hsla?\([^)\]]+\)|oklch\([^)\]]+\)|-?\d*\.?\d+(?:px|rem|em|vh|vw|svh|dvh|%|ch)(?:_[-\d.a-z%]+)*)\](?=$|[\s"'`])/g;

function stripComments(source, isCss) {
  let out = source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  if (!isCss) {
    out = out.replace(/(^|[^:\\])\/\/[^\n]*/g, "$1");
  }
  return out;
}

export function scanDownstreamTokenDefs(relFile, source) {
  const isCss = relFile.endsWith(".css");
  const clean = stripComments(source, isCss);
  const hits = [];
  for (const m of clean.matchAll(DOWNSTREAM_DS_DEF_RE)) {
    const token = m[1] || m[2] || m[3];
    const line = clean.slice(0, m.index).split("\n").length;
    hits.push(`${relFile}:${line} defines ${token}`);
  }
  return hits;
}

export function scanTailwindArbitraryValues(relFile, source) {
  if (!/\.(tsx?|jsx?)$/.test(relFile)) return [];
  const clean = stripComments(source, false);
  const hits = [];
  for (const m of clean.matchAll(TW_ARBITRARY_RE)) {
    const token = m[0].trim().replace(/^["'`]/, "");
    const line = clean.slice(0, m.index).split("\n").length;
    hits.push(`${relFile}:${line} uses Tailwind arbitrary value ${token}`);
  }
  return hits;
}

export function scanUndefinedDsRefs(relFile, source, definedTokens) {
  const isCss = relFile.endsWith(".css");
  const clean = stripComments(source, isCss);
  const hits = [];
  for (const m of clean.matchAll(/var\(\s*(--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)/g)) {
    const token = m[1];
    if (!definedTokens.has(token)) {
      const line = clean.slice(0, m.index).split("\n").length;
      hits.push(`${relFile}:${line} references undefined ${token}`);
    }
  }
  return hits;
}

export function scanBrandScopeWithoutDarkTheme(relFile, source) {
  if (!/\.(tsx|jsx)$/.test(relFile)) return [];
  const clean = stripComments(source, false);
  const hits = [];
  for (const m of clean.matchAll(/<[a-zA-Z][^>]*data-ds-scope=(?:"brand"|'brand'|\{[^}]*['"]brand['"][^}]*\})[^>]*>/g)) {
    const tag = m[0];
    if (!/\bdata-theme\s*=/.test(tag)) {
      const line = clean.slice(0, m.index).split("\n").length;
      hits.push(`${relFile}:${line} sets data-ds-scope="brand" without data-theme="dark"`);
    }
  }
  return hits;
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (/\.(css|tsx?|jsx?|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function runSelftest() {
  const failures = [];
  const check = (ok, msg) => {
    if (!ok) failures.push(msg);
  };

  // Pass arm: canonical consumption and scoped non-DS custom properties
  check(
    scanDownstreamTokenDefs("app/master-palette.css", "[data-unified] { --landing-brand: #0a2342; color: var(--ds-text-1); }").length === 0,
    "pass arm failed: scoped --landing-* and var(--ds-*) triggered downstream def check"
  );
  check(
    scanDownstreamTokenDefs("app/globals.css", "/* --ds-text-1: #000; */\nbody { color: var(--ds-text-1); }").length === 0,
    "pass arm failed: commented --ds-* line triggered downstream def check"
  );
  check(
    scanTailwindArbitraryValues("components/Card.tsx", '<div className="bg-surface text-text-primary p-4 rounded-md" />').length === 0,
    "pass arm failed: standard Tailwind classes triggered arbitrary value check"
  );
  check(
    scanTailwindArbitraryValues("components/Card.tsx", '<div className="bg-[var(--ds-surface-1)]" />').length === 0,
    "pass arm failed: var(--ds-*) token reference triggered literal arbitrary value check"
  );

  // Fail arm: downstream --ds-* and --wh-lane-* definitions
  check(
    scanDownstreamTokenDefs("app/master-palette.css", "[data-unified] {\n  --ds-canvas: #eef0f4;\n}").length === 1,
    "fail arm failed: downstream --ds-canvas definition was missed"
  );
  check(
    scanDownstreamTokenDefs("app/master-palette.css", "[data-unified] {\n  --wh-lane-1: #4e5661;\n}").length === 1,
    "fail arm failed: downstream --wh-lane-1 definition was missed"
  );
  check(
    scanDownstreamTokenDefs("components/Demo.tsx", "const s = { '--ds-primary': '#000' }").length === 1,
    "fail arm failed: inline TSX --ds-primary definition was missed"
  );

  // Fail arm: Tailwind arbitrary literal color and size values
  check(
    scanTailwindArbitraryValues("components/Bad.tsx", '<div className="bg-[#0a2342] p-[14px] hover:text-[18px]" />').length === 3,
    "fail arm failed: Tailwind arbitrary literal values (bg-[#...], p-[14px], hover:text-[18px]) were not all caught"
  );

  // Pass & fail arms: undefined --ds-* references and dark brand scope without data-theme
  const sampleDefined = new Set(["--ds-accent", "--ds-text-1"]);
  check(
    scanUndefinedDsRefs("components/Ok.css", ".ok { color: var(--ds-accent); }", sampleDefined).length === 0,
    "pass arm failed: defined --ds-accent triggered undefined ref check"
  );
  check(
    scanUndefinedDsRefs("components/Bad.css", ".bad { color: var(--ds-on-brand); }", sampleDefined).length === 1,
    "fail arm failed: retired --ds-on-brand reference was missed"
  );
  check(
    scanBrandScopeWithoutDarkTheme("components/Ok.tsx", '<section data-ds-scope="brand" data-theme="dark">hi</section>').length === 0,
    "pass arm failed: brand scope with data-theme=\"dark\" triggered check"
  );
  check(
    scanBrandScopeWithoutDarkTheme("components/Bad.tsx", '<section className="cs-hero" data-ds-scope="brand">hi</section>').length === 1,
    "fail arm failed: data-ds-scope=\"brand\" without data-theme was missed"
  );

  // Release pin: pass arm (exact pinned release) and fail arms (behind, or CHECKSUMS edited)
  const samplePin = { version: "3.1.0", checksumsSha256: createHash("sha256").update("sample").digest("hex") };
  check(checkReleasePin("3.1.0", "sample", samplePin) === null, "pass arm failed: pinned release rejected");
  check(checkReleasePin("3.0.0", "sample", samplePin) !== null, "fail arm failed: older version accepted");
  check(checkReleasePin("3.1.0", "sample edited", samplePin) !== null, "fail arm failed: edited CHECKSUMS accepted");

  // Design rules: pass arm (the pinned copy) and fail arms (edited, or deleted)
  const rulesPin = createHash("sha256").update("ten rules").digest("hex");
  check(checkDesignRules("ten rules", "r.md", rulesPin) === null, "pass arm failed: the pinned design rules rejected");
  check(checkDesignRules("nine rules", "r.md", rulesPin)?.includes("edited"), "fail arm failed: edited design rules accepted");
  check(checkDesignRules(null, "r.md", rulesPin)?.includes("missing"), "fail arm failed: missing design rules accepted");

  if (failures.length) {
    console.error(`[ds-guard] selftest FAIL:\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  console.log("[ds-guard] selftest ok (8 pass cases + 10 fail cases verified)");
}

function fail(msg) {
  console.error(`[ds-guard] FAIL ${msg}`);
  process.exit(1);
}

function main() {
  if (SELFTEST) {
    runSelftest();
    return;
  }

  // 1. Vendored @portlink/tokens package checksum verification
  if (!existsSync(VENDOR_VERIFY)) {
    fail("missing vendored @portlink/tokens verify script at vendor/portlink-tokens/verify.mjs");
  }
  try {
    execFileSync(process.execPath, [VENDOR_VERIFY, VENDOR_DIR], { cwd: ROOT, stdio: "pipe" });
  } catch (err) {
    const stderr = (err.stderr || err.stdout || "").toString().trim();
    fail(`vendor/portlink-tokens/verify.mjs failed:\n${stderr}`);
  }

  {
    const pkgVersion = JSON.parse(readFileSync(path.join(VENDOR_DIR, "package.json"), "utf8")).version;
    const pinError = checkReleasePin(pkgVersion, readFileSync(path.join(VENDOR_DIR, "CHECKSUMS.txt")));
    if (pinError) fail(pinError);
  }

  const rules = path.join(ROOT, "docs/DESIGN_RULES.md");
  const rulesError = checkDesignRules(existsSync(rules) ? readFileSync(rules) : null, "docs/DESIGN_RULES.md");
  if (rulesError) fail(rulesError);

  // 2. Generated D14 stylesheet parity check
  if (!existsSync(D14_SCRIPT) || !existsSync(D14_OUT)) {
    fail("missing scripts/tokens-d14.mjs or generated vendor/tokens.d14.css");
  }
  try {
    execFileSync(process.execPath, [D14_SCRIPT, "--check"], { cwd: ROOT, stdio: "pipe" });
  } catch (err) {
    const stderr = (err.stderr || err.stdout || "").toString().trim();
    fail(`scripts/tokens-d14.mjs --check failed:\n${stderr}`);
  }

  // 3. Retired v4.1.3 files must stay deleted
  const resurrected = RETIRED_FILES.filter((f) => existsSync(path.join(ROOT, f)));
  if (resurrected.length) {
    fail(`retired legacy DS files present (use vendor/portlink-tokens/ instead):\n  ${resurrected.join("\n  ")}`);
  }

  // 4 & 5. Scan app/ and components/ (excluding generated app/_ds/tokens.d14.css)
  const files = [...walkFiles(path.join(ROOT, "app")), ...walkFiles(path.join(ROOT, "components"))].filter((abs) => {
    const rel = path.relative(ROOT, abs).split(path.sep).join("/");
    return rel !== "app/_ds/tokens.d14.css";
  });

  const definedTokens = new Set(
    [
      ...(readFileSync(D14_OUT, "utf8").matchAll(/(--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)\s*:/g)),
      ...(readFileSync(path.join(VENDOR_DIR, "tokens.css"), "utf8").matchAll(/(--(?:ds|wh-lane)-[a-zA-Z0-9_-]+)\s*:/g)),
    ].map((m) => m[1])
  );

  const dsDefViolations = [];
  const twArbitraryViolations = [];
  const undefinedDsRefViolations = [];
  const brandScopeViolations = [];
  for (const abs of files) {
    const rel = path.relative(ROOT, abs).split(path.sep).join("/");
    const src = readFileSync(abs, "utf8");
    dsDefViolations.push(...scanDownstreamTokenDefs(rel, src));
    twArbitraryViolations.push(...scanTailwindArbitraryValues(rel, src));
    undefinedDsRefViolations.push(...scanUndefinedDsRefs(rel, src, definedTokens));
    brandScopeViolations.push(...scanBrandScopeWithoutDarkTheme(rel, src));
  }

  if (dsDefViolations.length) {
    fail(
      `downstream --ds-* or --wh-lane-* definitions found (Portlink Rule #51 forbids downstream token overrides):\n  ${dsDefViolations.join("\n  ")}`
    );
  }
  if (twArbitraryViolations.length) {
    fail(
      `Tailwind arbitrary literal values found in app/ or components/ (use @portlink/tokens semantic roles):\n  ${twArbitraryViolations.join("\n  ")}`
    );
  }
  if (undefinedDsRefViolations.length) {
    fail(
      `undefined --ds-* or --wh-lane-* references found in app/ or components/:\n  ${undefinedDsRefViolations.join("\n  ")}`
    );
  }
  if (brandScopeViolations.length) {
    fail(
      `data-ds-scope="brand" without data-theme="dark" found (breaks dark D14 semantic tokens on navy ground):\n  ${brandScopeViolations.join("\n  ")}`
    );
  }

  const pkg = JSON.parse(readFileSync(path.join(VENDOR_DIR, "package.json"), "utf8"));
  if (!QUIET) {
    console.log(
      `[ds-guard] ok: @portlink/tokens ${pkg.version} verified, tokens.d14.css fresh, 0 downstream --ds-* defs, 0 undefined --ds-* refs, 0 unthemed brand scopes, 0 Tailwind arbitrary literals (${files.length} files scanned)`
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
