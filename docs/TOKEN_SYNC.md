# Canonical token synchronization

Current task: `portlink-ds-centralization-2026-12-02`. Local implementation based on main `a5c3501`
(09.12.2026), preserving build-info #103. Receiver activation, live CI and newer-release rendering
are pending. The installed release remains 3.1.0; this change does not invent a new token release.

## Source map and contract

The canonical source is `Portlink-app/portlink-platform`. One checkout supplies
`packages/portlink-tokens/`, `src/design-system/package-releases.json` and the two shared helpers
`scripts/lib/sync-portlink-tokens.mjs` and `scripts/lib/publish-portlink-tokens.mjs`. Landing's thin `scripts/sync-portlink-tokens.mjs` adapter
names four local paths and invokes that shared transaction:

| Path | Existing responsibility |
| --- | --- |
| `vendor/portlink-tokens/` | Verbatim released package, validated by the previously reviewed consumer verifier |
| `scripts/tokens-d14.mjs` | Source commit pin and existing D14 extraction |
| `scripts/check-ds-version.mjs` | Trusted version/checksum pin and existing consumer parity |
| `vendor/tokens.d14.css` | Generated D14 stylesheet |

The engine refuses unregistered/corrupt releases, uncommitted upstream release artifacts, missing
or ambiguous pin declarations, dirty/staged/ignored consumer targets, escaping paths and symlinks.
Every source package/registry file must also match a regular blob in the source HEAD, independent
of ignored files, sparse checkout and index flags. It snapshots all four targets before replacement. Generator or parity failure restores every
original target. Failed restoration retains originals in a named temporary backup. An unchanged
release preserves original bytes only when the original generated CSS is current, including
provenance and multiline pin formatting. Stale committed CSS is repaired and reported changed. It never
writes the Git index. Marketing-specific intentional variables remain governed by the existing
parity guard; the receiver introduces no visual overrides.

Manual local invocation: `node scripts/sync-portlink-tokens.mjs <canonical-checkout>`.
The workflow runs this same adapter; there is no copied rollback implementation in Landing.

## Receiver and verification

`.github/workflows/sync-portlink-tokens.yml` receives `portlink-tokens` events or manual runs.
It runs only on GitHub-hosted Ubuntu, reads canonical main using `PORTLINK_TOKENS_READ`, tests the
real integration and opens/updates `chore/portlink-tokens-sync`. Missing upstream credentials fail
visibly. The event is a wake-up; the checkout consumes current main rather than claiming the event's
SHA was installed. No cron or parallel scheduler is added.

The receiver uses the repository's `GITHUB_TOKEN` for its PR and explicitly dispatches the existing
`ci.yml` on that branch. Current [GitHub documentation](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)
says GITHUB_TOKEN-created PR runs can require approval, while workflow_dispatch starts a run.
The existing CI already supports workflow_dispatch and runs full `npm run verify`. Its checkout
uses the dispatched ref. This is a verified source contract, not proof of live GitHub permissions
or current-head check delivery. Before activation, verify Actions permits PR creation and that the
required CI context reports on the actual sync PR head. Trigger/permission failures remain red.
The workflow never merges. Founder review and independent commit-bound `portlink/verdict` remain
required by this repository's publication contract.

Standard public CI runs `node --test scripts/token-sync-adapter.test.mjs`, which needs no private
source. The receiver runs `PORTLINK_SYNC_SOURCE=<canonical-checkout> node --test scripts/token-sync.test.mjs`
after its authenticated checkout. Those ten integration cases use Landing's actual generator,
parity checker and reviewed verifier in disposable Git repositories; no network writes occur.
Canonical engine unit tests run in Platform's existing unit population.

## Assessment and decision

Ranked causes: (1) no Landing receiver existed at current main, confirmed by workflow inventory;
(2) the old token-migration branch already matches main's token paths, so repeating that migration
would not fix propagation; (3) copying Embark's full transaction would duplicate failure-prone
shared behavior, rejected. Its reviewed atomic restoration method is extracted centrally instead.

Chose: one upstream sync engine and a thin Landing configuration. Over: another full copy/rollback
script or a new package release just for tooling. Because: one method can correct every consumer
without competing with the separately owned Swift3.2 release. Revisit-if a consumer needs a new
artifact kind; add measured support centrally. Embark's existing PR432 now adopts this same engine directly after review found the same
provenance gap in its old transaction. Both receivers depend on the central engine landing first.

Impact: workflow, adapter, tests and documentation. The current release, authored product code,
forms, routes, generated token values and build-info output are unchanged. Landmines are generated
vendor assets, missing release registry/engine in sparse checkout, public-repo runner ownership,
GITHUB_TOKEN PR triggering, and treating notification acceptance as consumer parity. Reversal
removes the receiver/adapter; the existing parity guard and generator remain.

## Current evidence and next gates

- Ten integration cases pass: unchanged/new release, sparse checkout and complete staging,
  stale pin repair, invalid release rejection, staged/unstaged work preservation, missing pin,
  real generator rejection, real parity rejection with complete restoration, stale CSS repair, and real adapter branch publication with preserved reviewer history.
- Three adapter/workflow contracts pass, including the actual PR-selection shell against open,
  absent, closed, merged and failed lookup cases. Only open head/base matches are edited; historical
  closed PRs cannot absorb later releases. `npm run ds:parity` passes for 3.1.0 with 247 authored files.
- Actual local sync against the canonical checkout verified 55 package files and returned
  `unchanged`; no changes remained in the four sync targets.
- Full `npm run verify` passed, including production build, existing postbuild gates and
  `check:controls-live` with 0 issues across 38 views. Build verification ran before commit;
  generated build-info is refreshed and checked after committing. Independent review and live synchronization remain
  pending; this is local verification, not a deployment or newer-token acceptance claim.

Next: merge the central engine before activating this receiver; verify repository credentials and
PR-creation policy; review/merge the receiver; enable Landing in central dispatch only then; observe
an exact-head green CI/verdict and consumer rendering when a newer release is taken. Studio/iOS
remain separate consumer gaps. What is still unmapped: live permissions, actual GitHub runs and
new-release rendered acceptance across Landing's routes.

## Reviewed branch preservation (09.12.2026)

Both receivers now prepare the stable branch before generating tokens, using the shared publication
helper and the same adapter path configuration. Ordinary fetch/merge/push preserves existing commits;
no force push is used. Conflicts and concurrent remote movement fail visibly. Unknown-authored
commits touching owned targets stop the update. Bot names alone never authorize replacement:
existing generator/parity differences must be literal-only pins against the merge-base before
merging and fetched main afterwards, package bytes must verify
against the canonical release registry using main's verifier, and CSS must pass its generator check.
Unrelated reviewer edits remain. Conservative target conflicts go to the normal factory owner.
Historical closed PR lookup still creates a fresh PR; a squash-merged branch without a tree diff
creates none. Source-level tests cover these cases with local remotes, not live GitHub permissions.
Chose history preservation over branch reset/force-with-lease because a lease can still discard
previously fetched reviewed commits. Revisit-if the existing factory provides equivalent transport.
