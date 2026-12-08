### Changed — may break callers

- **`new` gives every WireCat CLI a `WC` environment prefix**: `@wirecat/cal-cli` reads `WCCAL_PROFILE`, not
  `CAL_PROFILE` (cli-base WC-CMD-35, owner ruling 2026-12-08), so the service's own tools' variables never reach it.
  Before, only a prefix the service's tools were known to read (`NOTION_`) got `WC`. A CLI outside WireCat keeps its
  prefix, or `<PREFIX>_CLI` when the service's tools read it. `prefix` in a config still wins.
