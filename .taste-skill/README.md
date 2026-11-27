# Wiring baselines (unified landing, 27.11.2026)

`wiring-before.json` is the pre-redesign wiring snapshot of base commit `58ae55d`, taken with
`wiring-snapshot.mjs --before app components`: the same scope `website-verify` rescans with `--kept`.

`wiring-before-repo-root.json` is the first snapshot (24.11.2026), taken over the repository root.
It holds the same 36 UI links plus `https://portlink.app` and `https://portlink.app/portlink-logo.png`
from `lib/email/wrap.ts`, which the gate never rescans, so it always reported them as dropped.
Measured: the root snapshot equals `58ae55d` at root (38 links, 143 files); the UI snapshot has
36 links over 117 files; the difference is exactly those two `lib/` URLs. Form inputs: `website` in both.
