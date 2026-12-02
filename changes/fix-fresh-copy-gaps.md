### Fixed

- **`remove-sample` drops the passages about the sample from `AGENTS.md` and `docs/dev/reference-clis.md`**, so a CLI
  without the sample no longer reads about `comments` and `src/sample/` in pages it cannot edit (WC-DOC-3). `new`
  drops them too when it leaves the sample out.
- **`new` adds the package's own words and the service's name to `cspell.json`**, so a fresh copy such as
  `linkedin-cli` passes `pnpm docs:check`.
- **Biome skips `contracts/mcp-tools.json`**, which `cli-contract contracts/plan.json --update` writes in its own
  format, so the pre-commit hook no longer refuses it, as with `contracts/wirecat.json`.
