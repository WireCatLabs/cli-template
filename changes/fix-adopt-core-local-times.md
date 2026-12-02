### Fixed

- **Times show in the user's own time zone, with the offset.** With cli-core 3.9, text output prints a stored time as
  `2026-01-15 00:30 +01:00` instead of UTC with no mark, and a `--json` answer keeps each UTC field and adds
  `<field>_local` beside it, so `comments list --json` now carries `created_at_local`. The sample's test computes that
  field in the zone of the computer that runs it.
