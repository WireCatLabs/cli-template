### Changed — may break callers

- **`new` gives a CLI outside WireCat a `WC` environment prefix too.** `@example/demo-cli` now reads
  `WCDEMO_PROFILE`, not `DEMO_PROFILE`, and `gh` reads `WCGH_TOKEN`, not `GH_CLI_TOKEN`. cli-base 3.4 and later fail
  the lint of any CLI whose prefix has no `WC` (WC-CMD-35), so a CLI made with its own prefix did not pass its first
  `pnpm lint`. A `wirecat.config.ts` whose `identity.prefix` has no `WC` is now refused, with the prefix to use
  instead. A CLI made before keeps its prefix: `upgrade` does not change it.
- **The template is on cli-base 3.5.0**, and a CLI made from it starts on it.
