### Fixed

- **`remove-sample` drops the passages about the sample from `AGENTS.md` and `docs/dev/reference-clis.md`**, so a CLI
  without the sample no longer reads about `comments` and `src/sample/` in pages it cannot edit. `new` drops them too
  when it leaves the sample out, and `upgrade` keeps them out. A page whose sample markers do not pair stops the run.
- **`new` adds the package's own words and the service's name to `cspell.json`**, so a fresh copy such as
  `linkedin-cli` passes `pnpm docs:check`.
- **Biome skips `contracts/mcp-tools.json`**: `cli-contract contracts/plan.json --update` rewrites it with
  `JSON.stringify`, which spreads short arrays over lines that Biome's formatter joins, so the pre-commit hook refused
  every regenerated file.
