import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const ROOT = fileURLToPath(new URL("..", import.meta.url));

test("adapter loads the canonical checkout engine and passes only consumer paths", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "landing-adapter-")); t.after(() => rmSync(temp, { recursive: true, force: true }));
  const consumer = join(temp, "landing"), source = join(temp, "source");
  mkdirSync(join(consumer, "scripts"), { recursive: true }); mkdirSync(join(source, "scripts/lib"), { recursive: true });
  cpSync(join(ROOT, "scripts/sync-portlink-tokens.mjs"), join(consumer, "scripts/sync-portlink-tokens.mjs"));
  writeFileSync(join(source, "scripts/lib/sync-portlink-tokens.mjs"), 'export function syncPortlinkTokens(config){console.log(JSON.stringify(config));}\n');
  const run = (...args) => spawnSync(process.execPath, [join(consumer, "scripts/sync-portlink-tokens.mjs"), ...args], { cwd: temp, encoding: "utf8" });
  const result = run("source"); assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { upstream: realpathSync(source), consumerRoot: realpathSync(consumer) + "/", paths: {
    vendor: "vendor/portlink-tokens", generator: "scripts/tokens-d14.mjs", parity: "scripts/check-ds-version.mjs", css: "vendor/tokens.d14.css",
  } });
  assert.equal(run().status, 2);
  rmSync(join(source, "scripts/lib/sync-portlink-tokens.mjs"));
  assert.notEqual(run("source").status, 0, "missing central engine cannot silently use a local fork");
});

test("receiver preserves hosted CI, exact sync artifacts and independent merge gates", () => {
  const workflow = readFileSync(join(ROOT, ".github/workflows/sync-portlink-tokens.yml"), "utf8");
  const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  assert.match(workflow, /runs-on: ubuntu-latest/);
  assert.match(workflow, /types: \[portlink-tokens\]/);
  assert.match(workflow, /actions: write/);
  assert.match(workflow, /gh workflow run ci\.yml --ref "\$BRANCH"/);
  assert.match(ci, /workflow_dispatch:/);
  assert.match(ci, /run: npm run verify/);
  assert.match(ci, /node --test scripts\/token-sync-adapter\.test\.mjs/);
  assert.match(workflow, /run: node --test scripts\/token-sync\.test\.mjs/);
  assert.match(workflow, /PORTLINK_SYNC_SOURCE: \$\{\{ github.workspace \}\}\/portlink/);
  assert.match(workflow, /git add vendor\/portlink-tokens scripts\/tokens-d14\.mjs scripts\/check-ds-version\.mjs vendor\/tokens\.d14\.css/);
  for (const input of ["/packages/portlink-tokens/", "/src/design-system/package-releases.json", "/scripts/lib/sync-portlink-tokens.mjs"]) assert.ok(workflow.includes(input));
  assert.doesNotMatch(workflow, /gh pr merge|--admin|continue-on-error|schedule:|self-hosted/);
});
