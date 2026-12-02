### Fixed

- **A new CLI's agent skill starts in the WireCat skill order.** `skills/<cli>/SKILL.md` says what the tool is, then
  to search with `wcat search all` first and use the CLI's own search only when wcat is not installed, the profile
  rule, the typical flow, boundaries, common mistakes and a "More" index. It points at one command's `--help` and
  `<cli> commands <group>`, not the whole `commands --json`.
- **The new-cli skill is 6 KB** (was 15.5 KB): the category and design, `new`'s flags, what every slice keeps and how
  to work moved to its references. It asks for an agent skill under 6,144 bytes with the wcat line.
