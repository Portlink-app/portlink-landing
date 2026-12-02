#!/usr/bin/env node
/** Portable package-copy verifier. Emitted verbatim as verify.mjs; no app dependencies. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export function packageFiles(dir, prefix = "") {
  return fs.readdirSync(path.join(dir, prefix), { withFileTypes: true }).flatMap((entry) => {
    const name = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error(`SYMLINK: ${name}`);
    if (entry.isDirectory()) return packageFiles(dir, name + "/");
    if (!entry.isFile()) throw new Error(`UNSUPPORTED: ${name}`);
    return [name];
  }).sort();
}

function checksums(dir) {
  const lines = fs.readFileSync(path.join(dir, "CHECKSUMS.txt"), "utf8").trim().split("\n");
  const expected = new Map();
  for (const line of lines) {
    const match = /^([a-f0-9]{64}) {2}([a-zA-Z0-9_./-]+)$/.exec(line);
    if (!match || match[2].startsWith("/") || match[2].split("/").some((p) => !p || p === "." || p === "..") || expected.has(match[2])) throw new Error("Invalid checksum manifest");
    expected.set(match[2], match[1]);
  }
  return expected;
}

/** Retire only previously emitted, unchanged assets. Unknown or edited files are never deleted. */
export function pruneRetiredAssets(dir, currentFiles) {
  if (!fs.existsSync(path.join(dir, "CHECKSUMS.txt"))) return;
  const previous = checksums(dir);
  const retired = packageFiles(dir).filter((name) => name.startsWith("assets/") && !currentFiles.has(name));
  for (const name of retired) {
    const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, name))).digest("hex");
    if (hash !== previous.get(name)) throw new Error(`Refusing to remove unexpected or modified asset: ${name}`);
  }
  for (const name of retired) {
    fs.unlinkSync(path.join(dir, name));
    let parent = path.dirname(name);
    while (parent !== "." && fs.readdirSync(path.join(dir, parent)).length === 0) {
      fs.rmdirSync(path.join(dir, parent)); parent = path.dirname(parent);
    }
  }
}

export function verifyPackage(dir, expectedChecksumHash) {
  if (expectedChecksumHash !== undefined) {
    if (!/^[a-f0-9]{64}$/.test(expectedChecksumHash)) throw new Error("Invalid expected package SHA-256");
    const checksumHash = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, "CHECKSUMS.txt"))).digest("hex");
    if (checksumHash !== expectedChecksumHash) throw new Error("PIN MISMATCH: CHECKSUMS.txt does not match the consumer's trusted release hash");
  }
  const expected = checksums(dir);
  const actual = new Set(packageFiles(dir));
  const errors = [];
  for (const name of actual) if (name !== "CHECKSUMS.txt" && !expected.has(name)) errors.push(`UNEXPECTED: ${name}`);
  for (const [name, want] of expected) {
    if (!actual.has(name)) { errors.push(`MISSING: ${name}`); continue; }
    const got = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, name))).digest("hex");
    if (got !== want) errors.push(`DRIFTED: ${name}\n  shipped ${want}\n  on disk ${got}`);
  }
  if (errors.length) throw new Error(errors.join("\n") + "\nRe-install rather than edit.");
  return expected.size;
}

// Node canonicalizes the module URL; macOS /tmp and /var paths can still be symlinks in argv.
if (process.argv[1] && fs.existsSync(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    if (process.argv.length > 4) throw new Error("Usage: verify.mjs <directory> [expected-checksums-sha256]");
    const count = verifyPackage(path.resolve(process.argv[2] ?? path.dirname(fileURLToPath(import.meta.url))), process.argv[3]);
    console.log(`@portlink/tokens: ${count} file(s) verified against CHECKSUMS.txt.`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
