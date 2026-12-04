# @portlink/tokens 3.1.0

The resolved design token values of Portlink's one source of truth, per theme arm.

```bash
node verify.mjs .    # does this copy still match what it shipped as?
```

- `fonts.css` - registered local faces; import once and retain the adjacent `assets/` directory with its licences. Fonts load when selected, without preload. A family the platform serves as woff2 slices ships those slices with their unicode ranges and its measured `<Family> Fallback` faces; other families ship their registered file and fall back to the system stack.
- `tokens.css` - the light arm as custom properties on `:root`
- `tokens.dark.css` - complete appearance/density/preset boundaries (legacy filename), including `[data-theme="dark"]`
- `presets/<id>.css` - one preset's screen boundaries; import it instead of `tokens.dark.css` when you paint one preset
- `tokens.print.css` - complete declared print contexts (opt in)
- `tokens.json` - compatible light/dark fields plus complete contexts and preset enumeration
- `tokens.d.ts` - the token names as a union type
- `output-profiles.json` + `output-profiles.d.ts` - fixed email, PDF, presentation, and motion contracts, independent from screen preferences; import `@portlink/tokens/outputs` and read `email`, `pdf`, `presentation`, or `motion`. Email and presentation sizes/radii use px; PDF type sizes use pt.
- `marketing/` - editable D14 company specimens (landing sections, one-page, presentation, four company emails, social formats, logo sheet) with a `manifest.json` of output hashes; not approved campaigns. Email client testing and publication stay with the consumer.

**Do not edit these files.** A copy that is edited is a fork with a version number on it, which is the
failure this package exists to prevent; `verify.mjs` turns that into a red build instead of a slow
divergence. If a value is wrong, it is wrong in `src/design-system/tokens` or `src/design-system/outputs/profiles.json` in the platform repository.

How the version moves is in `docs/design/TOKEN_PACKAGE.md`.
