### Fixed

- **`bin/release` can be run again after a release workflow failed past a version raise.** When npm already had the
  version, the raise left the new number with no live check of its own, so every re-run stopped with "no live check
  recorded" although only the number had changed (bitrix24-cli 0.33.1). A CLI made from the template now starts on
  cli-base 3.2.4, whose `cli-dev live check`
  accepts the earlier version's record when the shipped files differ from it only by the number. Any other change to
  `src/`, `package.json` or `pnpm-lock.yaml` still needs a new live check.
- **`bin/release` picks the level the CLI's own `version:check` enforces.** A CLI made before template 0.34.0 may
  still run `scripts/version-level.ts` in `version:check`, where an Added entry needs a minor; `bin/release` asked
  cli-dev, got a patch, and the release pull request failed `version:check` (bitrix24-cli 0.33.2, set to 0.34.0 by
  hand). `bin/release` now asks that script when `version:check` names it.
