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
  writeFileSync(join(source, "scripts/lib/publish-portlink-tokens.mjs"), 'export function prepareTokenBranch(c){console.log(JSON.stringify(c));return {pending:true,updated:false};} export function publishTokenBranch(){return "fixture-head";}\n');
  const prepare = run("source", "--prepare-branch"); assert.equal(prepare.status, 0, prepare.stderr);
  assert.match(prepare.stdout, /pending=true\nupdated=false/);
  assert.match(run("source", "--publish-branch").stdout, /published=fixture-head/);
  assert.notEqual(run("source", "--unknown").status, 0);
  assert.equal(run().status, 2);
  rmSync(join(source, "scripts/lib/sync-portlink-tokens.mjs"));
  assert.notEqual(run("source").status, 0, "missing central engine cannot silently use a local fork");
});

test("receiver preserves hosted CI, exact sync artifacts and independent merge gates", () => {
  const workflow = readFileSync(join(ROOT, ".github/workflows/sync-portlink-tokens.yml"), "utf8");
  const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
  assert.match(workflow, /runs-on: ubuntu-latest/);
  assert.match(workflow, /types: \[portlink-tokens\]/);
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /--prepare-branch >> "\$GITHUB_OUTPUT"/);
  assert.match(workflow, /--publish-branch/);
  assert.ok(workflow.indexOf("Prepare history-preserving sync branch") < workflow.indexOf("Copy and regenerate"));
  assert.equal((workflow.match(/if: steps\.sync\.outputs\.result == 'changed' \|\| steps\.prepare\.outputs\.updated == 'true'/g) ?? []).length, 2);
  assert.doesNotMatch(workflow, /steps\.prepare\.outputs\.pending/);
  assert.doesNotMatch(workflow, /git push|git checkout -B|gh pr merge|--force|--admin|--auto/);

  assert.match(workflow, /actions: write/);
  assert.match(workflow, /gh workflow run ci\.yml --ref "\$BRANCH"/);
  assert.match(ci, /workflow_dispatch:/);
  assert.match(ci, /run: npm run verify/);
  assert.match(ci, /node --test scripts\/token-sync-adapter\.test\.mjs/);
  assert.match(workflow, /run: node --test scripts\/token-sync\.test\.mjs/);
  assert.match(workflow, /PORTLINK_SYNC_SOURCE: \$\{\{ github.workspace \}\}\/portlink/);
  assert.match(workflow, /git add vendor\/portlink-tokens scripts\/tokens-d14\.mjs scripts\/check-ds-version\.mjs vendor\/tokens\.d14\.css/);
  for (const input of ["/packages/portlink-tokens/", "/src/design-system/package-releases.json", "/scripts/lib/sync-portlink-tokens.mjs", "/scripts/lib/publish-portlink-tokens.mjs"]) assert.ok(workflow.includes(input));
  assert.doesNotMatch(workflow, /gh pr merge|--admin|continue-on-error|schedule:|self-hosted/);
});

test("actual workflow shell creates a new PR after closure and fails on lookup errors", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "landing-pr-selection-")); t.after(() => rmSync(temp, { recursive: true, force: true }));
  const source = readFileSync(join(ROOT, ".github/workflows/sync-portlink-tokens.yml"), "utf8");
  const block = source.match(/# BEGIN open sync PR selection[^\n]*\n([\s\S]*?)\s+# END open sync PR selection/)?.[1];
  assert.ok(block);
  const gh = join(temp, "gh"), log = join(temp, "calls");
  writeFileSync(gh, `#!/bin/sh
printf '%s\\n' "$*" >> "$CALL_LOG"
if [ "$1 $2" = 'pr list' ]; then
  case "$*" in *'--state open --head chore/portlink-tokens-sync --base main'*) ;; *) exit 9;; esac
  if [ "$CASE" = error ]; then exit 8; fi
  if [ "$CASE" = open ]; then printf '42'; fi
fi
`, { mode: 0o755 });
  for (const [state, syncResult, action] of [
    ["open", "changed", "pr edit 42"],
    ["open", "unchanged", "none"],
    ["none", "changed", "pr create"],
    ["none", "unchanged", "pr create"],
    ["closed", "changed", "pr create"],
    ["merged", "changed", "pr create"],
    ["error", "changed", null],
  ]) {
    writeFileSync(log, "");
    const result = spawnSync("bash", ["-euo", "pipefail", "-c", block], { encoding: "utf8", env: {
      PATH: `${temp}:${process.env.PATH}`, CALL_LOG: log, CASE: state, BRANCH: "chore/portlink-tokens-sync", COMMIT: "fixture", SYNC_RESULT: syncResult, body: join(temp, "body"),
    } });
    const calls = readFileSync(log, "utf8");
    if (action === "none") { assert.equal(result.status, 0, result.stderr); assert.doesNotMatch(calls, /pr edit|pr create/); }
    else if (action) { assert.equal(result.status, 0, result.stderr); assert.ok(calls.includes(action), calls); }
    else { assert.notEqual(result.status, 0); assert.doesNotMatch(calls, /pr edit|pr create/); }
    assert.doesNotMatch(calls, /pr view/);
  }
});
