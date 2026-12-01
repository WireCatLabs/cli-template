### Added

- **`scripts/spec-model.ts` of an OpenAPI or Swagger CLI keeps only the operations it is told to.** `METHODS` lists
  the HTTP methods the CLI offers (`["get"]` for a read-only CLI), and `SKIP_CONTENT_TYPES` leaves out an operation
  whose request body takes only such types, as GitHub's `text/plain` `POST /markdown/raw`, which stopped
  `pnpm generate`. Each one left out is counted or named under "Spec corrections" in `docs/dev/API_COVERAGE.md`. Before,
  a large description such as GitHub's needed a filter written by hand.

### Fixed

- **`bin/setup-github` works from any worktree of the CLI.** `gh repo create --source` refuses a git worktree, whose
  `.git` is a file, and the script refused a working tree with uncommitted changes, though it only pushes `main`. It
  now creates the repository without `--source`, adds `origin` when it is missing without printing git's "No such
  remote" error, and reads the description from `main`. The new-cli skill says to commit once in the folder `new`
  made and to give each agent its own worktree, `<name>-cli-wt-<slice>`, from then on.
