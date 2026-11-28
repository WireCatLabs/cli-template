### Changed — may break callers

- **Built on cli-core 3.0.0 and cli-base 2.1.1.** A new CLI imports cli-core from its seven entries only: `.`,
  `./start`, `./mcp`, `./documents`, `./mail`, `./testing` and `./preload`. An import such as
  `@wirecat/cli-core/cli`, `/store` or `/crm/testing` stops resolving: take the name from `@wirecat/cli-core`, or
  from `@wirecat/cli-core/testing` for a fake or a contract. `pnpm-workspace.yaml` overrides cli-core to `3.0.0-dev`
  for its types. A CLI made from the template moves with every other WireCat CLI.
