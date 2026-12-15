/** Exercise the actual scheduled sync CLI in isolated Git repositories. No network or credentials. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = process.env.PORTLINK_SYNC_SOURCE;
assert.ok(SOURCE, "PORTLINK_SYNC_SOURCE must identify the canonical checkout for integration tests");
const WORKFLOW = readFileSync(join(WEB, ".github/workflows/sync-portlink-tokens.yml"), "utf8");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const write = (file, value) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, value); };
const commit = (cwd) => { git(cwd, "add", "."); git(cwd, "-c", "user.name=Token sync test", "-c", "user.email=test@example.invalid", "-c", "core.hooksPath=/dev/null", "commit", "-qm", "fixture"); };

function fixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "landing-token-sync-")));
  const repo = join(root, "landing");
  const web = repo;
  const source = join(root, "platform");
  mkdirSync(join(web, "scripts"), { recursive: true });
  mkdirSync(source);
  git(repo, "init", "-q");
  git(source, "init", "-q");
  for (const name of ["sync-portlink-tokens.mjs", "tokens-d14.mjs", "check-ds-version.mjs"]) {
    cpSync(join(WEB, "scripts", name), join(web, "scripts", name));
  }
  cpSync(join(WEB, "vendor/portlink-tokens"), join(web, "vendor/portlink-tokens"), { recursive: true });
  execFileSync(process.execPath, [join(web, "scripts/tokens-d14.mjs")], { stdio: "pipe" });
  commit(repo);
  cpSync(join(WEB, "vendor/portlink-tokens"), join(source, "packages/portlink-tokens"), { recursive: true });
  mkdirSync(join(source, "scripts/lib"), { recursive: true });
  cpSync(join(SOURCE, "scripts/lib/sync-portlink-tokens.mjs"), join(source, "scripts/lib/sync-portlink-tokens.mjs"));
  cpSync(join(SOURCE, "scripts/lib/publish-portlink-tokens.mjs"), join(source, "scripts/lib/publish-portlink-tokens.mjs"));
  const pkg = join(source, "packages/portlink-tokens");
  const version = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).version;
  const digest = sha(readFileSync(join(pkg, "CHECKSUMS.txt")));
  const releasePath = join(source, "src/design-system/package-releases.json");
  write(releasePath, JSON.stringify({ releases: { [version]: digest } }));
  commit(source);
  const run = (upstream = source) => spawnSync(process.execPath, [join(web, "scripts/sync-portlink-tokens.mjs"), upstream], { cwd: repo, encoding: "utf8" });
  const status = () => git(repo, "status", "--porcelain", "--untracked-files=all");
  return { root, repo, web, source, pkg, version, digest, releasePath, run, status };
}

test("identical package at a new source commit leaves every consumer artifact unchanged", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  write(join(f.source, "unrelated.txt"), "new source commit\n"); commit(f.source);
  const result = f.run("../platform");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\nunchanged\n$/);
  assert.equal(f.status(), "");
});

test("workflow sparse checkout supports a new release and stages all changed artifacts", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const manifestPath = join(f.pkg, "package.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")); manifest.version = "99.0.0";
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const sumsPath = join(f.pkg, "CHECKSUMS.txt");
  const sums = readFileSync(sumsPath, "utf8").replace(/^[a-f0-9]{64} {2}package\.json$/m, `${sha(readFileSync(manifestPath))}  package.json`);
  writeFileSync(sumsPath, sums);
  write(f.releasePath, JSON.stringify({ releases: { "99.0.0": sha(sums) } })); commit(f.source);

  const sparse = join(f.root, "sparse");
  execFileSync("git", ["clone", "--no-checkout", "--quiet", f.source, sparse], { stdio: "pipe" });
  assert.match(WORKFLOW, /sparse-checkout-cone-mode: false/);
  const paths = WORKFLOW.match(/sparse-checkout: \|\n((?: +\/[^\n]+\n)+)/)?.[1].trim().split("\n").map((s) => s.trim());
  assert.ok(paths, "workflow must declare explicit sparse input paths");
  git(sparse, "sparse-checkout", "set", "--no-cone", ...paths);
  git(sparse, "checkout", "-q");
  const result = f.run(sparse);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\nchanged\n$/);
  assert.match(readFileSync(join(f.web, "scripts/check-ds-version.mjs"), "utf8"), /version: "99\.0\.0"/);
  execFileSync(process.execPath, [join(f.web, "scripts/check-ds-version.mjs")], { cwd: f.web, stdio: "pipe" });
  const stagedPaths = WORKFLOW.match(/^ +git add (.+)$/m)?.[1].split(" ");
  assert.ok(stagedPaths);
  git(f.repo, "add", ...stagedPaths);
  assert.equal(git(f.repo, "diff", "--name-only"), "", "workflow must not leave an updated release pin unstaged");
  assert.match(git(f.repo, "diff", "--cached", "--name-only"), /scripts\/check-ds-version\.mjs/);
  commit(f.repo);
  assert.equal(f.run(sparse).status, 0);
  assert.equal(f.status(), "", "a second sync must be idempotent");
});

test("repairing a stale trusted release pin counts as changed even when package bytes match", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const path = join(f.web, "scripts/check-ds-version.mjs");
  writeFileSync(path, readFileSync(path, "utf8").replace(/checksumsSha256: "[a-f0-9]{64}"/, `checksumsSha256: "${"0".repeat(64)}"`)); commit(f.repo);
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\nchanged\n$/);
  assert.match(f.status(), /scripts\/check-ds-version\.mjs/);
});

test("missing metadata, an unregistered version, wrong release digest and corrupt bytes fail before consumer writes", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  for (const releases of [null, {}, { [f.version]: "0".repeat(64) }]) {
    if (releases === null) rmSync(f.releasePath); else write(f.releasePath, JSON.stringify({ releases }));
    commit(f.source);
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.equal(f.status(), "", "invalid release must not partially replace consumer files");
  }
  write(f.releasePath, JSON.stringify({ releases: { [f.version]: f.digest } }));
  writeFileSync(join(f.pkg, "tokens.css"), "corrupt bytes\n"); commit(f.source);
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.equal(f.status(), "");
});

test("a manual sync preserves both staged and unstaged target edits", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const path = join(f.web, "scripts/tokens-d14.mjs");
  const edit = readFileSync(path, "utf8") + "\n// owned work\n"; writeFileSync(path, edit);
  for (const staged of [false, true]) {
    if (staged) git(f.repo, "add", "scripts/tokens-d14.mjs");
    const before = f.status();
    const result = f.run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /preserve changes in sync target paths/);
    assert.equal(readFileSync(path, "utf8"), edit);
    assert.equal(f.status(), before);
  }
});

test("a missing pin declaration fails closed before replacing the package", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const path = join(f.web, "scripts/check-ds-version.mjs");
  writeFileSync(path, readFileSync(path, "utf8").replace("const PINNED_RELEASE =", "const RETIRED_PIN =")); commit(f.repo);
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /pin declaration is missing/);
  assert.equal(f.status(), "");
});

function repinChangedPackage(f, changedFile, content) {
  writeFileSync(join(f.pkg, changedFile), content);
  const sumsPath = join(f.pkg, "CHECKSUMS.txt");
  const sums = readFileSync(sumsPath, "utf8").split("\n").map((line) =>
    line.endsWith(`  ${changedFile}`) ? `${sha(content)}  ${changedFile}` : line,
  ).join("\n");
  writeFileSync(sumsPath, sums);
  const version = JSON.parse(readFileSync(join(f.pkg, "package.json"), "utf8")).version;
  write(f.releasePath, JSON.stringify({ releases: { [version]: sha(sums) } }));
  commit(f.source);
}

test("a checksum-valid release rejected by the real D14 generator restores every original target", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  repinChangedPackage(f, "tokens.dark.css", '/* valid package, incompatible preset boundaries */\n:root { --ds-canvas: white; }\n');
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /expected 4 D14 boundaries/);
  assert.equal(f.status(), "", "generator rejection must restore vendor, both pins, and original CSS");
});

test("a real consumer parity rejection after generation restores every original target", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(f.pkg, "package.json"), "utf8"));
  manifest.version = "99.0.0";
  repinChangedPackage(f, "package.json", JSON.stringify(manifest, null, 2) + "\n");
  write(join(f.web, "app/forbidden.css"), 'body { --ds-canvas: white; }\n');
  commit(f.repo);
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /tokens-d14: wrote/);
  assert.match(result.stderr, /downstream --ds-.* definitions/);
  assert.equal(f.status(), "", "parity rejection must restore vendor, both pins, and original CSS");
});

test("same release repairs stale committed CSS and passes real parity afterwards", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  const css = join(f.web, "vendor/tokens.d14.css");
  writeFileSync(css, readFileSync(css, "utf8").replace(/--ds-canvas:[^;]+;/, "--ds-canvas: magenta;")); commit(f.repo);
  const before = spawnSync(process.execPath, [join(f.web, "scripts/check-ds-version.mjs")], { cwd: f.web, encoding: "utf8" });
  assert.notEqual(before.status, 0);
  const r = f.run(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /\nchanged\n$/);
  assert.doesNotMatch(readFileSync(css, "utf8"), /--ds-canvas:\s*magenta;/);
  execFileSync(process.execPath, [join(f.web, "scripts/check-ds-version.mjs")], { cwd: f.web, stdio: "pipe" });
});


test("real receiver preserves an existing reviewed branch through shared publication", (t) => {
  const f = fixture(); t.after(() => rmSync(f.root, { recursive: true, force: true }));
  git(f.repo, "branch", "-M", "main"); git(f.repo, "config", "core.hooksPath", "/dev/null");
  const remote = join(f.root, "remote.git"); git(f.root, "init", "--bare", "-q", remote);
  git(f.repo, "remote", "add", "origin", remote); git(f.repo, "push", "origin", "main");
  const branch = "chore/fixture-tokens", botName = "fixture-tokens-bot";
  const action = (repo, mode) => {
    const result = spawnSync(process.execPath, [join(repo, "scripts/sync-portlink-tokens.mjs"), f.source, mode], {
      cwd: repo, encoding: "utf8", env: { ...process.env, BRANCH: branch, BOT_NAME: botName },
    });
    assert.equal(result.status, 0, result.stderr); return result.stdout;
  };
  assert.match(action(f.repo, "--prepare-branch"), /pending=false\nupdated=false/);
  const generator = join(f.web, "scripts/tokens-d14.mjs");
  writeFileSync(generator, readFileSync(generator, "utf8").replace(/const PORTLINK_COMMIT = "[a-f0-9]+"/, 'const PORTLINK_COMMIT = "bbbbbbbbb"'));
  execFileSync(process.execPath, [generator], { cwd: f.web, stdio: "pipe" });
  git(f.repo, "add", "."); git(f.repo, "commit", "-qm", "generated token provenance");
  action(f.repo, "--publish-branch");
  write(join(f.repo, "reviewer-note"), "preserved review");
  git(f.repo, "add", "reviewer-note"); git(f.repo, "-c", "user.name=Reviewer", "commit", "-qm", "review note"); git(f.repo, "push", "origin", branch);
  const reviewed = git(f.repo, "rev-parse", "HEAD"), next = join(f.root, "next");
  git(f.root, "clone", "-q", "-b", "main", remote, next); git(next, "config", "core.hooksPath", "/dev/null");
  assert.match(action(next, "--prepare-branch"), /pending=true\nupdated=false/);
  assert.equal(readFileSync(join(next, "reviewer-note"), "utf8"), "preserved review");
  action(next, "--publish-branch");
  assert.equal(git(remote, "rev-parse", `refs/heads/${branch}`), reviewed);

  const mainClone = join(f.root, "main-advance");
  git(f.root, "clone", "-q", "-b", "main", remote, mainClone); git(mainClone, "config", "core.hooksPath", "/dev/null");
  write(join(mainClone, "main-note"), "disjoint main update");
  commit(mainClone); git(mainClone, "push", "origin", "main");
  const afterMain = join(f.root, "after-main");
  git(f.root, "clone", "-q", "-b", "main", remote, afterMain); git(afterMain, "config", "core.hooksPath", "/dev/null");
  assert.match(action(afterMain, "--prepare-branch"), /pending=true\nupdated=true/);
  action(afterMain, "--publish-branch");
  const merged = git(remote, "rev-parse", `refs/heads/${branch}`);
  assert.notEqual(merged, reviewed);
  git(afterMain, "merge-base", "--is-ancestor", reviewed, merged);
});
