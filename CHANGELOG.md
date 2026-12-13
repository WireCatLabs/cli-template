# Changelog

Notable changes to `@wirecat/cli-template`. One section per version, newest first; versions follow
[semantic versioning](https://semver.org), so before `1.0.0` the skeleton may still change.

<!-- cspell:words bitrix clawhub gcal katex openclaw smol whatsapp -->

## 0.43.0 — 13.12.2026

### Changed — may break callers

- **A locked or unreachable keyring is its own error, never "not signed in"** (cli-core 3.22.1, cli-base 3.8.1). The
  command fails with `provider_unavailable` and reason `credentials.unreachable` (exit 12) and asks to unlock the
  keyring. It was `configuration_error` with `keyring.unreachable` (exit 3). A CLI made from the template gets this
  at its next bump. Watch for: a script that matched the old reason or exit 3 must match the new ones.

### Fixed

- **A schedule keeps the credential storage it was made with**, and **`session start --credential-storage` help**
  says that `keyring` is the keyring only and `file` the file only, with the keyring and a private file behind it
  when left out. The help said `keyring` falls back to a file by itself.

## 0.42.0 — 09.12.2026

### Added

- **`account remove` in the template and in every CLI `new` makes.** `<cli> <profile> account remove
  --keep-data|--delete-data` is cli-core's `accountRemoveCommand`, mounted in `src/commands/account.ts`. WireCat
  Desktop removes an account with it ([WC-ACCT-14](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/accounts.md)).
  Its sign-out removes the token from the keyring or the private file. A CLI made with `new --from-config` and a
  tracker or content source also names the source's provider, so `--delete-data` deletes what its sync copied into
  the store. A CRM source keeps the `account remove` that cli-core's CRM commands mount. A CLI made earlier adds the
  file and the mount by hand, since `upgrade` never touches `src/`.
- **`new` offers a `code` category: a code host (pull requests, reviews, releases).** cli-core's search kinds gain
  `code` ([cli-core #3752](https://github.com/WireCatLabs/cli-core/pull/3752)), and the kit's category list is keyed by
  them, so it names `code` beside them and compiles against cli-core before and after that change.

### Changed — may break callers

- **`new` gives every WireCat CLI a `WC` environment prefix**: `@wirecat/cal-cli` reads `WCCAL_PROFILE`, not
  `CAL_PROFILE` (cli-base WC-CMD-35, owner ruling 2026-12-08), so the service's own tools' variables never reach it.
  Before, only a prefix the service's tools were known to read (`NOTION_`) got `WC`.
- **`new` gives a CLI outside WireCat a `WC` environment prefix too.** `@example/demo-cli` now reads
  `WCDEMO_PROFILE`, not `DEMO_PROFILE`, and `gh` reads `WCGH_TOKEN`, not `GH_CLI_TOKEN`. cli-base 3.4 and later fail
  the lint of any CLI whose prefix has no `WC` (WC-CMD-35), so a CLI made with its own prefix did not pass its first
  `pnpm lint`. A `wirecat.config.ts` whose `identity.prefix` has no `WC` is now refused, with the prefix to use
  instead. A CLI made before keeps its prefix: `upgrade` does not change it.
- **The template is on cli-base 3.5.0**, and a CLI made from it starts on it.

### Fixed

- **cli-core 3.20.2: `mcp add` installs a profile whose tools may write without `--allow-writes`.**
  A CLI made from the template starts on them. `mcp add` says how many of the profile's tools may write and how to
  turn writes off (`<cli> config set writes off`, or `config set writes.all off` for every tool). The flag is still
  accepted and does nothing, so older setup lines keep working. A new CLI's README and this README no longer tell
  you to pass it.
- **A new CLI's README installs with pnpm first.** Its quick start opens with
  `pnpm add -g <package>   # or: npm install -g <package>` and ends with a link to the install page, the block every
  WireCat CLI uses ([WC-DOC-26](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/docs.md)). The
  WordPress part of the README has no semicolon any more ([WC-DOC-25](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/docs.md)).
  Only a new CLI gets this, since `upgrade` never touches a README.
- **A new CLI's README installs from npm.** Its Quick start was `pnpm install`, `pnpm build` and
  `node dist/bin/<cli>.js doctor`, with "Once it is on npm" after it, and CLIs made from it kept that text long after
  they were on npm. It now shows `npm install -g <package>`, `<cli> skill install` and `<cli> doctor`, and the Node.js
  versions it needs.

## 0.41.2 — 03.12.2026

### Fixed

- **`remove-sample` drops the passages about the sample from `AGENTS.md` and `docs/dev/reference-clis.md`**, so a CLI
  without the sample no longer reads about `comments` and `src/sample/` in pages it cannot edit. `new` drops them too
  when it leaves the sample out, and `upgrade` keeps them out. A page whose sample markers do not pair stops the run.
- **`new` adds the package's own words and the service's name to `cspell.json`**, so a fresh copy such as
  `linkedin-cli` passes `pnpm docs:check`.
- **Biome skips `contracts/mcp-tools.json`**: `cli-contract contracts/plan.json --update` rewrites it with
  `JSON.stringify`, which spreads short arrays over lines that Biome's formatter joins, so the pre-commit hook refused
  every regenerated file.
- **`bin/release` can be run again after a release workflow failed past a version raise.** When npm already had the
  version, the raise left the new number with no live check of its own, so every re-run stopped with "no live check
  recorded" although only the number had changed (a CLI's 0.33.1 on 03.12.2026). A CLI made from the template now
  starts on cli-base 3.2.4, whose `cli-dev live check` accepts the earlier version's record when the shipped files
  differ from it only by the number. Any other change to `src/`, `package.json` or `pnpm-lock.yaml` still needs a new
  live check.
- **`bin/release` picks the level the CLI's own `version:check` enforces.** A CLI made before template 0.34.0 may
  still run `scripts/version-level.ts` in `version:check`, where an Added entry needs a minor; `bin/release` asked
  cli-dev, got a patch, and the release pull request failed `version:check` (0.33.2 chosen, 0.34.0 set by hand).
  `bin/release` now asks that script when `version:check` names it.

## 0.41.1 — 02.12.2026

### Added

- **cli-core 3.8.0: `search all` shows the records that may correct a hit.** A CLI made from the template starts on
  it. Each of the first five hits can carry `later`, up to two newer records from the same chat or with the same rare
  words, so a plan that changed shows its update under it (`later: false` turns it off; `--quick` leaves it out). A
  question that names a contact puts the hits from that person's private chat on top.
- **`scripts/spec-model.ts` of an OpenAPI or Swagger CLI keeps only the operations it is told to.** `METHODS` lists
  the HTTP methods the CLI offers (`["get"]` for a read-only CLI), and `SKIP_CONTENT_TYPES` leaves out an operation
  whose request body takes only such types, as GitHub's `text/plain` `POST /markdown/raw`, which stopped
  `pnpm generate`. Each one left out is counted or named under "Spec corrections" in `docs/dev/API_COVERAGE.md`. Before,
  a large description such as GitHub's needed a filter written by hand.

### Fixed

- **A note hit's excerpt goes on past a short line**, and a file mirror trashes or replaces a remote file only while
  it is still the file it saved (cli-core 3.7.0).
- **The new-cli skill carries the lessons of the GitHub CLI build.** A merged cli-base or cli-core change the CLI needs is
  released at once, not worked around. One fresh agent per pull request, with a handoff note. Heavy commands go
  through `heavy`; files are edited with the Edit tool, never a heredoc rewrite or `rm -rf`. The reviewer leaves a
  script for each measured finding, and the builder re-runs it before the next round.
- **A new CLI's agent skill starts in the WireCat skill order.** `skills/<cli>/SKILL.md` says what the tool is, then
  to search with `wcat search all` first and use the CLI's own search only when wcat is not installed, the profile
  rule, the typical flow, boundaries, common mistakes and a "More" index. It points at one command's `--help` and
  `<cli> commands <group>`, not the whole `commands --json`.
- **The new-cli skill is 6 KB** (was 15.5 KB): the category and design, `new`'s flags, what every slice keeps and how
  to work moved to its references. It asks for an agent skill under 6,144 bytes with the wcat line.
- **The reference CLIs have a tracker row.** `docs/dev/reference-clis.md` had no tracker row; it now has
  one and says how a tracker over REST starts: `new --category tracker --spec openapi` with no config, and a
  hand-written `TrackerSource`.
- **cli-core 3.9.0 and cli-base 3.2.1: times show in the user's own time zone, with the offset.** A CLI made from the
  template starts on them. Text output prints a stored time as `2026-01-15 00:30 +01:00` instead of UTC with no mark,
  and a `--json` answer keeps each UTC field and adds `<field>_local` beside it, so `comments list --json` now carries
  `created_at_local`. The sample's test computes that field in the zone of the computer that runs it. The first
  `--help` screen is shorter, and `commands` over 8 KB prints an index of its groups.
- **`bin/release` follows a published version with a patch.** It stepped a published `x.y.0` to the next minor, so
  after one minor every release was a minor even with only `Added` and `Fixed` entries. Now `0.2.0` on npm is followed
  by `0.2.1`; a break still raises the minor. `bin/release --minor` raises the minor on purpose.
- **`bin/setup-github` works from any worktree of the CLI.** `gh repo create --source` refuses a git worktree, whose
  `.git` is a file, and the script refused a working tree with uncommitted changes, though it only pushes `main`. It
  now creates the repository without `--source`, adds `origin` when it is missing without printing git's "No such
  remote" error, and reads the description from `main`. The new-cli skill says to commit once in the folder `new`
  made and to give each agent its own worktree, `<name>-cli-wt-<slice>`, from then on.

## 0.41.0 — 30.11.2026

### Added

- **`store migrate`, `store info` and `store recover` in every CLI made from the template** (`clidev store migrate`
  here). A search that finds the local store behind the build says to run `<cli> store migrate`, and the skeleton had
  no such command. A damaged store now names `<cli> store recover`.

### Changed — may break callers

- **cli-base 3.1.4 and cli-core 3.6.3.** A CLI made from the template starts on them. A search never writes to the
  store, `--quick` is a vocabulary flag, and removing the last sign-in from a credentials file deletes the file. The
  audit's shared differences due on 2026-11-27 are reviewed, so `audit --family` keeps passing after 2026-12-11.

### Fixed

- **A read-only open no longer builds indexes**, so the first search after an upgrade reads the store as it is.
- **cli-base 3.1.5.** A CLI made from the template starts on it. The audit's shared differences due in December are
  reviewed, so `audit --family` keeps passing after 2026-12-16. The template's own `meeting-project.stale` reason
  difference is gone too: every published CLI now gives `conflict`, as the template does (measured 2026-11-30).

## 0.40.0 — 29.11.2026

### Changed — may break callers

- **cli-core 3.2.0.** `clidev_tools_search` gives at most 5 matches, with full arguments for the first 2 and no
  `output` schema (`schema: true` with an exact name gives it). A match shows `availability` only when the command is
  refused or asks first. A listing with no words puts the upkeep commands (config, sign-in, the store, doctor and the
  like) into one `service` group. A CLI made from the template starts on 3.2.0.

## 0.39.0 — 29.11.2026

### Added

- **A new CLI gets cli-core's types from its `-dev` release.** `pnpm-workspace.yaml` overrides `@wirecat/cli-core` to
  the pinned version plus `-dev`, the same code with its type files, which only this checkout installs; users keep the
  lean package. Without it `pnpm typecheck` fails with TS7016
  ([README](README.md#cli-cores-types-come-from-its--dev-release)).

### Changed — may break callers

- **Built on cli-core 3.0.0 and cli-base 2.1.1.** A new CLI imports cli-core from its seven entries only: `.`,
  `./start`, `./mcp`, `./documents`, `./mail`, `./testing` and `./preload`. An import such as
  `@wirecat/cli-core/cli`, `/store` or `/crm/testing` stops resolving: take the name from `@wirecat/cli-core`, or
  from `@wirecat/cli-core/testing` for a fake or a contract. `pnpm-workspace.yaml` overrides cli-core to `3.0.0-dev`
  for its types. A CLI made from the template moves with every other WireCat CLI.
- `new --category notes` names files-cli as the reference CLI, and a new CLI's parity groups list `wcat`, because memo became `wcat` and its notes moved to `files`.

### Fixed

- A new CLI's pages open with what the reader gets instead of "This page…": the start page, installation, usage,
  settings and security. Its troubleshooting page starts from the symptom, then what happened, the ways to fix it, how
  to check the fix and where to ask.
- `new` finds cli-base's standards pages through its `package.json`, so it keeps working when cli-base's entry moves into `dist/bundle/`.

## 0.38.0 — 27.11.2026

### Changed — may break callers

- **Built on cli-core 2.0.0 and cli-base 1.1.0.** A new CLI starts on cli-core 2.0, which moves the shared message
  store to version 78: an agent is `agent` and `agent:<id>`, and a sender bot is `bot:<id>`. Tools on cli-core 1.x
  refuse that store, so a CLI made from the template moves with every other WireCat CLI.

## 0.37.0 — 26.11.2026

### Changed — may break callers

- **The sample sign-in is cli-core's `tokenSessionCommand`.** A new CLI's `src/commands/session.ts` no longer builds
  `session start`, `status`, `end` and `list` by hand: it hands cli-core a `verify` that asks the service whose the
  token is. `session start --json` now shows the account's fields at the top of its item (`id`, `name`) in place of a
  `user` object. The [sign-in reference](kit/skills/new-cli/references/sign-in.md) says how to switch to
  `oauthSessionCommand` for a sign-in in the browser.

### Fixed

- **cli-core 1.3.0.** `session status` and `session list` are cli-core's own commands now, so the MCP snapshot
  `contracts/mcp-catalogue.json` no longer lists them as this CLI's own.
- **`bin/release` checks the live record of the version it publishes.** It checked the version in `package.json`
  before it raised it, so a raised version went out with no live check of its own (slack-cli 0.3.0, checked as
  0.2.0). The check now runs once the version is settled, before the checks and the release run.

## 0.36.0 — 25.11.2026

### Changed — may break callers

- **Built on cli-core 1.0.0 and cli-base 1.0.0.** A new CLI's generated API files read their types from
  `@wirecat/cli-base/codegen/runtime`, the WordPress seed's `spec-model.ts` uses `ModelOverride`, and the GraphQL seed's
  test takes `SchemaNode` from `/codegen/runtime`. A CLI from a WordPress config also tests that a sync which would
  mark every post deleted stays held, with `--rescan` too, until `--allow-deletions` names the count.

## 0.35.0 — 25.11.2026

### Added

- **A new CLI carries `glama.json`, naming `leemour` as its maintainer.** `glama.ai` lists an MCP server's repository
  under its owner only with this file, and seven CLIs made from the template had none.
- **A CRM CLI from a config has `account remove`, and its sign-in refuses an account another profile holds.**
  cli-core's shared command keeps the local copy while another profile here still reads it, and `session start` of a
  second profile to the same account is refused (`session.duplicate`), as the hand-written CRM CLIs do.
  The seed's `src/commands/crm.ts` passes `account` to `addCrmCommands`, and a CRM config's `session.ts` passes
  `claim: crmAccountClaim(…)`.
- **A new CLI with a token sign-in tells WireCat Desktop how to sign it in.** `src/identity.ts` declares the token
  method (`session start --json`, the token on stdin) under `signIn.methods`, so `--wcat-describe` carries it and
  Desktop asks for the token in its own window, with no change to Desktop. Before, a new CLI added to Desktop by its
  npm name could sign in only in a terminal. `clidev new` writes it only for `--sign-in token`.

### Fixed

- **The README says a config covers `crm`, `tracker` and `content`.** It still said CRM only, and its roadmap still
  promised GraphQL in `new`, which 0.30.0 shipped.
- **`bin/release` leaves the tests to GitHub.** Without `--local` it runs every check of `release:check` here except
  `test:coverage`, which `release.yml` runs on the same commit before it publishes. On a busy computer the local tests
  timed out and stopped releases whose tests passed on GitHub. `--local` and `--first` still run all of
  `release:check`.
- **A CRM CLI from a config checks its source against the generated API in CI.** `pnpm source:check` did it only when
  someone ran it by hand, so a config that reads an operation or path the API lacks passed CI. The seed's
  `crm-contracts.test.ts` now runs the same check.
- A new CLI's `.gitignore` also ignores a `node_modules` that is a link, as an agent's worktree often has; `node_modules/` matched only a folder, and linear-cli#21 committed the link and broke every CI job.
- **`bin/release` leaves the test matrix check to GitHub too.** `test:matrix:check` reads the argv log the tests
  write, so once `bin/release` stopped running the tests here it failed on every release (0.35.0 of this template).
  `ci.yml` now runs it right after `pnpm test`, so `release.yml` checks it on the commit it publishes, and a pull
  request checks it as well, which it never did. A CLI gets both with its next `upgrade`.

## 0.34.0 — 23.11.2026

### Fixed

- **`bin/release` picks the version after it collects `changes/`.** When npm already had the version, it chose the
  next one from the changelog before the fragments were in it, so a fragment with `Added` still gave a patch, and
  `version:check` then refused the release pull request (wordpress-cli 0.1.3, which had to be 0.2.0). The fragments
  are now collected first, and an `Added` raises the release to a minor. A version dated by hand is raised the same
  way when the fragments merged since need more. `scripts/release.test.ts` checks both and is kept up to date by
  `upgrade`, as `bin/release` is. A CLI gets this with its next `upgrade`.
- **The template builds on cli-core 0.718.0 and cli-base 0.126.1**, so `pnpm audit:commands` passes the family audit
  again: the published CLIs still name an unknown profile twice, and cli-base 0.126.1 lists that as a shared
  difference.
- **A CLI built from a config answers `session.missing` when its profile is not signed in**, with the same words as
  cli-core's sign-in check. Its CRM, content and tracker commands answered `auth.missing`, which no other WireCat tool
  gives, so an agent that knew one tool's answer could not read the other's. A CLI generated earlier keeps the old line
  in `src/commands/`: change it there.
  A profile this computer does not know at all then answers `profile.unknown` (`not_found`), as cli-core turns a
  `session.missing` into for an unknown profile; the seeds' tests expect that.

## 0.33.0 — 21.11.2026

### Fixed

- **A content CLI from a config shows and checks its write keys.** `src/config.ts` passes cli-core's content write
  keys and their `ask` levels, so `posts create --dry-run` no longer says `allow` for a write that asks, and
  `--allow-delete` names `posts.delete.force`. The `api` group's create and update of the written route check
  `posts.create` and `posts.update` too, so a deny on a `posts` command covers the raw write (WC-PERM-22).
- **A WordPress CLI's risky `api` writes ask.** Writes that install a plugin or change settings, users, comments,
  templates, widgets, menus or navigation ask by default.
- **The content and `api` tests check what they send.** `src/content-options.test.ts` checks each write's result,
  and that `posts.create: deny` stops the `api` write. `src/api.test.ts` checks every option's value, reads a second
  page with `--all`, and checks the WordPress writes that ask.
- **A CLI from a config no longer names the sample it left out.** `docs/index.md`, `docs/security.md` and
  `docs/configuration.md` of a CLI made by `new --from-config` with a token check said the sample's made-up address
  never resolves and that `comments` runs in a run; that CLI has no sample and no `comments`. Found on linear-cli.
- **A WordPress CLI generates from a plain site's whole index.** Two routes of WordPress 6.9.4 read as one item's
  and took the same command name (`block-types-get`, `users-application-passwords-delete`). They are now
  `block-types-list-namespace` and `users-application-passwords-delete-all`.
- **A route with `_` in its name no longer breaks the settings check.** The wp-json seed wrote the key of
  `wp_pattern_category` as written in the path, which `config` does not know. Keys are now written as their
  commands are (`wp-pattern-category.delete`), so every `api` test passes.
- **A content CLI runs cli-core's `contentSyncContract`.** The seed ran only the source and write contracts, so
  `cli-dev ready` could not verify its contracts row.
- **The WordPress example reads tags and categories without `context=edit`.** An Author or a Contributor may not
  edit terms and was refused the read. A term's name and slug are public.
- **A WordPress CLI made from a config passes its test matrix.** The wp-json `api` test passes every option of each
  operation, with `--all` over one page, and `src/content-options.test.ts` runs every content command and option.
  Before, 501 options had no test and `release:check` failed.
- **A WordPress CLI never offers making an application password.** WordPress answers the new password in clear and
  its index marks no field secret. cli-base 0.125.2 marks it, and cli-core then leaves the create, list, get, update
  and introspect of application passwords out of the `api` group; `api show` says why. Both deletes are commands.
  `src/api.test.ts` checks that the create is not offered and that no other call is left out.
- **kit e2e builds a WordPress CLI from the whole 6.9.4 index,** not a cut of 26 routes, so a clash of command names
  or a secret field anywhere in WordPress stops the template's own check.
- **A CLI from a config with a source says what its sync keeps.** The README, `docs/index.md` and the agent skill
  said only that the `api` group reaches the service. They now say that `sync` keeps the people, organizations and
  deals (CRM), the issues with their projects, labels and comments (tracker), or the posts, pages, their terms and
  authors (content), and which commands work from that copy.
- **A content CLI made from a config syncs an Author's or Contributor's posts.** The WordPress case gives the pages
  call `optional.needs` on `capabilities.edit_pages` (cli-core 0.710.0): WordPress refuses both roles the pages list,
  and that refusal failed the whole post sync. Pages now check `edit_others_pages`, not `edit_others_posts`. A
  content CLI's seed tests that a sign-in without a call's right never sends it and still completes its sync.

## 0.32.0 — 19.11.2026

### Added

- **A WordPress CLI from a site's REST index: `spec.kind: "wp-json"` in `wirecat.config.ts`.** With
  `auth.preset: "app-password"` and the WordPress `spec.version`, `new --from-config` saves the index of a plain
  install as `pnpm spec:sync` does, and the CLI's `api` group offers every `wp/v2` route.
  `session start --site <address> --login <user>` keeps an application password with its site; every call goes to
  that site alone, never to another site on the same host, and `--all` pages by `X-WP-TotalPages`. Publishing needs `<route>.publish`, by
  status, by a date or a password, unless the call keeps a draft, pending or private; a delete with `force=true` also
  needs `<route>.delete.force`. `batch/v1` is never offered. The README says which key guards what, and the one limit
  of the raw `api` group: a missed schedule publishes on any edit. See [the kit's README](kit/README.md).
- **A content CLI from a config: `category: "content"`.** A config whose `source` maps a site's posts, tags and users
  (a WordPress site today) gets cli-core's content commands: `sync` into a local copy, `posts list|show|search|stats`,
  `tags list`, `users list`, `channels list`, and with `source.writes` `posts create|update|publish|unpublish|delete`.
  A write goes through the `api` group's own write path and keys, and asks the owner once. Two profiles on two
  sites keep two copies, even when both sign in as user 1. The CLI comes with the
  content contract tests over a fake of its own API. See [the kit's README](kit/README.md).

### Fixed

- `bin/live` says when it does not run the check because the version's shipped code already passed, and `--again`
  runs it anyway. A change to `scripts/live.sh` alone is not part of the record, so before this the new steps were
  silently skipped and the old record was reported as a pass.
- **A tracker CLI made from a config builds.** Its line in WireCat Desktop's manifest listed all seven kinds (64
  characters), and `pnpm generate` stopped on `desktop.sync.what`, which takes 40. The line now keeps the kinds a sync
  reads last: "your projects, issues and comments".
- **A tracker's sync test fails when a kind fails.** A typo in a variable of the source failed every kind before a
  request was sent, and the test passed: it read `issues` where the answer has none (they are under `meta`), and not each kind's `error`.
- **The `api` test of a GraphQL CLI fits a large schema.** It sends what an operation requires plus its optional plain
  fields, and an object flag as JSON. A sample of every optional field nests filter in filter (Linear's
  `IssueFilter` reaches `TeamFilter` and back), and the worker ran out of memory; an object flag went as
  `[object Object]`. Linear's 493 operations now pass in about 20 seconds.
- **No `api` test waits for the pace.** Every case shared the profile's pace file, so past the burst each case
  waited for real; the file is cleared after each case.
- **Spell checking skips `skills/*/references/api/`,** written by `pnpm generate` from the service's own words, as it
  skips `docs/commands.md`. Linear's descriptions of its API stopped `pnpm docs:check` on twelve words.
- **A tracker CLI from a config runs `trackerSourceContract`** over cli-core's `trackerManifestFixture`, a fake of
  its API built from the source, so `cli-dev ready` verifies its category (cli-base 0.119.0 asks a tracker for that
  contract). cli-core 0.701.0 and cli-base 0.119.0.
- **A CLI from a config drives every command and option in its tests**, so its test matrix starts with nothing
  untested: the session test covers `--credential-storage`, `session list` and `api list`; a tracker gets
  `src/tracker-options.test.ts`, which runs each tracker command and option over a synced copy; the GraphQL `api`
  test sends every variable, `--body` and `--body-file`, and `--all` on a paged list.
- **`new --from-config` refuses a tracker over an OpenAPI description** with what is missing: cli-core's tracker
  fake answers GraphQL only, so its contract test would fail every case.
- **`bin/setup-github` pushes `main`, whatever branch is checked out.** It created the repository with
  `gh repo create --push`, which sends the current branch: run from a feature branch, that branch became the default
  and took main's ruleset, and `main` was not on GitHub.
- **A CRM CLI made from a config lists people and companies live when their entity names a `search`.**
  `scripts/from-config.ts` wrote `LIVE` with users only, so a CLI with a people search had to mount `people list` and
  `organizations list` by hand.
- **`new --from-config` compiles with a cli-core that knows more sign-in presets.** A preset the kit does not make
  yet is refused by name at `new`, instead of failing the kit's build.

## 0.31.0 — 18.11.2026

### Added

- **`kit:e2e` makes two CLIs with `new --from-config`**, a CRM over an OpenAPI description and a tracker over a GraphQL
  schema, both with a token check and so without the sample, and runs the same checks as the others. The path was
  checked only by hand before.

### Changed — may break callers

- **A new CLI pins `@wirecat/cli-core` 0.699.0**, which has `manifestVerify` and `hostsFetch`.

### Fixed

- **A CLI made by `new --from-config` passes its own `pnpm test:coverage`.** A CRM or tracker CLI with `auth.verify`
  failed it (a tracker reached 52% of branches against 75%): the seed held the token check and branches on the
  config's values that no test of that CLI could take both ways. The check is now cli-core's `manifestVerify`,
  `pnpm generate` writes the config's values with their exact types (a removed `verify` fails typecheck), the hosts-only
  fetch is cli-core's `hostsFetch`, the CRM store is cli-core's `openAppStore`, and new tests cover a sync before
  `session start`, `--offline` and `api show`.
- **The daily "a newer version exists" line shows.** `src/program.ts` set up the update check but never handed it to
  cli-core's `run()`, so no CLI made from the template printed it.
- **The `--offline` refusal is cli-core's `refuseOffline`**, in place of a copy in `src/context.ts`.

## 0.30.0 — 18.11.2026

### Added

- **A new CLI's README says that over MCP `ask` does not ask.** A CLI with an api group gets one paragraph beside
  the MCP setup: the agent runs the API's writes and deletes, each one is kept in `runs list`, and
  `config set permissions.api readonly` or `permissions.api.<operation> deny` stops them for a profile.
- **`new --spec graphql` makes the api group from a GraphQL schema.** With `--spec-url` (or a config's `spec.from`),
  `new` asks the endpoint for its schema by introspection, as `pnpm spec:sync` does later, and `pnpm generate` makes
  one command of each query and mutation. A GraphQL schema names no sign-in, so the header the key travels in is
  `auth` in `scripts/generate.ts`.
- **A `tracker` category.** `new --from-config` with `category: "tracker"` and a `source` mounts cli-core's tracker
  commands (`sync`, `issues`, `projects`, `teams`…) over `trackerSourceFromManifest`, with a test that checks the
  source against the generated API and syncs through the CLI over a fake of the schema.
- **`auth.verify.active`**: the field of the check's answer that must be `true`, for a service that answers a revoked
  key with 200 and `active: false`, as Attio does. `session start` then says to sign in again, not `provider_error`.
- **A config with `source.users` mounts `users list|show`**, read live from the CRM.

### Changed — may break callers

- **A new CLI pins `@wirecat/cli-core` 0.698.0 and `@wirecat/cli-base` 0.117.0.** cli-base's command vocabulary has
  the tracker's nouns and cli-core's tracker commands follow it, so a tracker CLI from `new --from-config` passes
  `pnpm lint:commands`. cli-base also knows a Basic sign-in.
- **cli-core 0.697.0**, which has the tracker category, `trackerSourceFromManifest` and the
  GraphQL executor.

### Fixed

- **`new --from-config` with `auth.verify` makes a CLI without the template's sample.** `src/context.ts`,
  `src/program.ts`, the test harness and `api`, `mcp` and `run-scope` tests reach the API and its fake, and the
  sample's files are left out; before, they imported `src/sample/`, and `remove-sample` refused the CLI until about 30
  lines were rewritten by hand. The hosts an OAuth sign-in in the description reaches, such as `app.attio.com`, join
  `hosts`, so `lint:commands` no longer stops on them.
- **A function in a config's `source` stops `pnpm generate`** and names where it is, instead of being dropped
  silently when the source is written out as JSON.
- **The seed's sync test reads the CRM's rows from `crmManifestFake`**, which pages them to their end. Over
  `fakeServiceApi`, every page of an offset list held a row, so a sync read until its budget ran out and the test
  timed out (382 pages in the Attio pilot).

## 0.29.0 — 17.11.2026

### Added

- **The README says why, what and how.** Three gains under the banner, a quick start with two paths (from an API
  description and from a config), why a CLI and MCP with a table of agents, what it fixes, how it works from the
  description to `cli-dev ready`, the tests that come with it, the nine CLIs built with it, design principles,
  limitations and a roadmap ([README](README.md)).
- **A new CLI's README says when `mcp add` needs `--allow-writes`**: for a profile whose tools may write, after a
  review of its permissions.

### Changed — may break callers

- **With cli-base 0.116.0, `GET /v1/users/me` is `users-me-get`, not `users-me-list`.** A path ending in `/me`
  reads one item. A CLI generated before keeps its names until it regenerates.
- **A new CLI pins `@wirecat/cli-core` 0.696.0 and `@wirecat/cli-base` 0.116.0**, which carry the two fixes above.
- **The `server.json` that `new` writes asks which profiles to serve.** It started `mcp serve --profiles all`, so a
  client that installed a new CLI's server from the MCP Registry reached every account on the computer without the
  owner choosing. Now `--profiles` is a required argument with the example `personal`: the client asks for one
  profile, a comma-separated list or `all`. Why: a CLI never picks an account for the owner
  ([WC-MCP-9](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/mcp.md#wc-mcp-9--a-server-serves-the-profiles-it-is-told-with-one-connection-for-each)). Watch for: `server.json` is a seed, so `upgrade` does not change it in a CLI made before;
  make the same change there by hand.
- **`new` ends with a short summary.** "Try it" lists the four lines that make the CLI and show its commands. "Before
  the first commit" is one new script, `pnpm bootstrap`, in place of seven commands: it runs the lint fix, the
  generator twice, the contract and MCP snapshot updates and `ci:quick`. A `--preset generic` CLI gets two publishing
  steps with paths relative to it, in place of three long ones with absolute paths.
- **`new` picks a free environment prefix by itself.** When the command word's prefix is one the service's own tools
  read (`NOTION_`, `GH_`, `GITHUB_`, `HUBSPOT_`), the CLI is made with `<PREFIX>_CLI_` (`WC<PREFIX>_` for a WireCat
  package) and the summary says so, in place of a list of files to rename by hand.

### Fixed

- **A CLI made from an OpenAPI description names the service without a trailing "API".** Notion's description is
  titled "Notion API", and `api --help`, `api list`, the README, the skill and the MCP texts said "the raw Notion API
  API". `new` now takes "Notion" as the service's name; the download line still shows the description's own title.
- **The sign-in, the MCP server and an offline refusal name the real service, not the sample's.** `session --help`
  said "keep this profile's Example Comments token" in a CLI made for Notion. The CLI's service name is now `SERVICE`
  in `src/identity.ts`, and `new` writes the service's name there; the sample's `comments` group and its transport
  keep "Example Comments".
- **A required parameter with a default needs no flag.** With cli-core 0.696.0, Notion's page-markdown calls
  send `Notion-Version: 2026-03-11` by themselves instead of stopping with `required option '--notion-version
  <value>' not specified`. The generated `src/api.test.ts` leaves such a parameter out, so it checks this.
- **A CLI made from a description without sign-in typechecks again.** PokeAPI's manifest has no `securitySchemes`,
  and the generated `src/api.test.ts` read it, so `pnpm bootstrap` stopped at `ci:quick`.
- **The docs and the skill of a CLI made with `--spec-url` say its `api` group reaches the service.** They said its
  one service was the sample.

## 0.28.0 — 17.11.2026

### Added

- **A CLI made with `--from-config` signs in and syncs from its config.** `pnpm generate` writes the config's token
  check, CRM source and hooks into `src/generated/wirecat-config.ts`. With `auth.verify`, `session start` checks a
  token with that operation and keeps the account's id; with a `source`, `src/commands/crm.ts` mounts cli-core's CRM
  commands over `crmSourceFromManifest`, the store keyed by that account ([kit reference](kit/README.md#new-name)).
- **Its tests cover that wiring.** `src/commands/session.test.ts` signs in against a fake of the API built from its
  description. `src/crm-contracts.test.ts` runs cli-core's `crmSourceContract` over `crmManifestFixture` and
  `crmSyncContract` over the store. `lint/contract-exceptions.json` excepts `crmWriteContract` with its reason, as the
  source only reads. The CLI says what `sync` copies in (`syncs`). On a fresh CLI `cli-dev ready` verifies every row
  but two: the contracts row is partial for that exception, and the live check is the owner's to run.
- **`new --from-config` refuses a CRM `source` without `auth: { preset: "token", verify }`**, the only sign-in that
  names the account the store keeps the rows under; `pnpm source:check` checks that `auth.verify` is a read.

### Changed — may break callers

- **The sample's `session` tests moved from `src/comments.test.ts` to `src/commands/session.test.ts`**, so a CLI can
  replace them along with `session.ts`.

### Fixed

- **A CLI made with `--spec` passes `generate:check` after the printed steps.** The first `pnpm generate` writes the
  skill's parts, which the commands page lists only from the second; `new` now prints a last `pnpm generate`.
- **A new CLI's family audit no longer blocks on a schema its published neighbours disagree on.** cli-base 0.114.0
  keeps cli-base's accepted entity and reason differences in the audit by a CLI's own `config/parity-groups.json`,
  and does not block a CLI on a schema a published CLI shares with it. A CRM CLI from `new --from-config` failed
  `cli-dev ready` on `entity hit`: only zm shares its schema, while tg, max, wa, memo and drive are on an older
  cli-core.

## 0.27.0 — 17.11.2026

### Added

- **A new CLI's README opens with a Docs, Install and Usage row** under the hero line, linking the CLI's own
  `docs/index.md`, `docs/installation.md` and `docs/usage.md` on GitHub, as cli-base's README links rule asks. It
  has no community link, since only the owner knows where the tool's audience talks.
- **`new --from-config wirecat.config.ts` builds a CLI from one file.** The config, typed by `defineCli` from
  `@wirecat/cli-core/manifest`, gives the names, the environment prefix, the service's name, the API description's
  URL, the sign-in preset, the category and, for a CRM, the source manifest. The CLI keeps the file and gets
  `pnpm source:check`, which checks the source's operations and the paths its map reads against the generated API
  ([kit reference](kit/README.md#new-name)).
- **The new-cli skill starts a CLI from the config** and works in a loop: the API's answers, the config,
  `pnpm generate && pnpm source:check`, the contract tests, and a hook only where they show the config cannot say it.

### Changed — may break callers

- **cli-core 0.694.0.** A CLI whose spec names no sign-in now sends no token: generate with `auth`
  to name it (see the SAMPLE comment in `scripts/generate.ts`).
- cli-core 0.693.0 and cli-base 0.112.0, so a CLI made from the template starts on them; cli-core 0.693.0 needs
  cli-base 0.112.0 or later.

### Fixed

- **`new --spec-url` makes a CLI from Resend's and Petstore 3's public specs that generates, builds and passes its
  tests.** cli-base now reads OpenAPI 3.1 fields of several types and uploads sent as bytes, and cli-core sends an
  upload from `--body-file <path>`. Each operation's test sends its upload from a small file.
- **The `api` test's fake checks the sign-in each operation's own security names, else the spec's.** It takes the
  manifest's `security`, `securitySchemes` and the profile's token, so an `api_key` header, a bearer token and an
  open call each pass where the spec says; the copy of the spec's `security` onto each operation is gone.
- **A CLI made with `--sign-in none` sends no token from its `api` group**, and its test's fake expects none. Before,
  every `api` call stopped on the missing sign-in.
- **The `api` group, its skill pages and its tests leave out an operation cli-core cannot send**, such as a
  multipart upload, as they already left out one that answers with a credential.
- **A CLI made with `--spec` from a description without a top-level `security` typechecks.** The seed
  `src/api.test.ts` read `API.manifest.security`, which the generated manifest leaves out then.

## 0.26.0 — 17.11.2026

### Added

- **`new --preset generic` for a CLI outside WireCat.** It needs only the name and `--owner`: the command word is the
  name without `-cli`, the package `@<owner>/<name>`, and the questions only WireCat's store, search and Desktop need
  get neutral answers. Any flag given wins, and a `@wirecat/` package is refused. `template.json` records the preset,
  and `bin/release` and `release-start.yml` then need no recorded live check
  ([kit reference](kit/README.md#new-name)).
- **An agent skill for building a CLI from an API description**, installed with `npx skills add
  WireCatLabs/cli-template` ([SKILL.md](SKILL.md)), without WireCat's own repositories and reviews.
- **The README opens with a demo GIF**: `new --spec-url` on PokeAPI's description, 102 commands, a real call and
  `mcp check`. `pnpm kit:images --gif --local` renders it from this checkout and shrinks it with gifsicle.- **A new CLI's README follows tg-cli's order**: the gains, what you get and why, then the quick start and the agent
  setup, as cli-base's README rule asks.
- **`new --spec-url <url>` downloads the service's API description and builds the api group from it.** OpenAPI 3 or
  Swagger 2.0, JSON or YAML, https only (or http from localhost), at most 20 MB. `new` writes the description's
  servers into the identity's `hosts`, a recorded patch when they are relative to its URL, its title as the service's
  name, and drops the path prefix every operation shares from the command names
  ([openapi](kit/skills/new-cli/references/openapi.md#new---spec-url-url)).
- **A CLI made with `--spec openapi` or `--spec swagger` reads YAML descriptions.** `scripts/sync-spec.ts` and
  `scripts/spec-model.ts` read JSON and YAML, with `yaml` in the CLI's `devDependencies`.

### Fixed

- **The new-cli skill points a documents CLI at cli-core's `documentLibraryCommands`** and at ydisk-cli as the
  reference for its wiring, with drive-cli for the command tree and notion-cli for a source with a change feed. It
  said drive-cli predates the shared commands; drive-cli runs them now. It also names `FeedlessDocumentSource` and
  `fileText` ([sources](kit/skills/new-cli/references/sources.md)).
- **Coverage leaves out `src/generated/`.** A CLI made with `new --spec` failed its coverage thresholds on the
  generated schemas, which `src/api.test.ts` already sends every operation through.
- **The README describes the kit.** The GitHub and npm page opened with the placeholder `clidev` and explained
  nothing about the template. It now leads with the CLI and MCP server you get from `new`, a quick start, a comparison with other
  tools and what the template does not do. Its banner is rendered from `kit/images/src/banner.html` by
  `pnpm kit:images`, which also renders the GIF from `kit/images/src/new.tape` once VHS can run.
- **A CLI made with `--sign-in none` has no sign-in check in its MCP command**, so `mcp check` reports it healthy
  instead of waiting for an account it never needs.
- **A CLI made with `new --spec` builds before its first `pnpm generate`.** `pnpm build` and `pnpm typecheck`
  failed with a type error on the missing `src/generated/`, and `doctor` then crashed. Both now generate once when
  `src/generated/` is missing.
- **The api group's test fits any API.** It sends each operation as a test of its own, so a large API stays within
  the test timeout, checks a delete only when the API has one, and gives the fake the document's sign-in when an
  operation names none, as `security: []` does.

## 0.25.0 — 17.11.2026

### Added

- The `new-cli` skill (`kit/skills/new-cli/SKILL.md`): the order of work for an agent building a whole CLI, from
  research to the first release, with a shared-code-first step, a review of every slice and a prompt to fill in.
- **The `new-cli` skill asks for a short agent skill**: about 8 KB of core in `skills/<cli>/SKILL.md`, the main user
  job first, and the rest in `references/` files, each named on one line that says when to read it.
- **The owner's scripts, template-owned**, each one readable file that prints its plan and asks first:
  - `bin/setup-github` creates the public repository, main's ruleset with the checks `cli-dev repo-check` requires (a
    test keeps the list equal to cli-base's) and the npm environment limited to main; a step already done is skipped.
  - `bin/live <keyring account>` prints the `# Needs:` lines of `scripts/live.sh`, reads the token from the keyring
    entry `service <app>-live`, passes it to `scripts/live.sh` on stdin, records the pass, and on a release branch
    commits the record and adds its line to the pull request's Conformance section (WC-REL-17).
  - `bin/release --first` publishes a package npm has never seen from the owner's computer, then says how to set npm
    trusted publishing (WC-REL-11).
- **`new` warns about a name the service's own tools use**: an environment prefix such as `NOTION_` or `GH_`, or the
  keyring service `notion-cli`, with the files to change. The steps it prints name the scripts by their absolute
  paths, and `scripts/live.sh` starts with `# Needs:` lines.

  A CLI made earlier that has its own `bin/setup-github` gets a conflict for it from `upgrade`: take the template's
  (`replace`). `bin/live` reads `service <app>-live`; store the test account's token there once with
  `secret-tool store`, or keep running your own script.
- **`new --spec openapi|swagger|discovery|none`** builds the `api` group from the service's API description, beside
  `--api`, which stays what the service offers. A CLI gets a sample description of the made-up Example Comments service
  in `spec/<command>/` with `provenance.json` (each source's URL and SHA-256), `scripts/sync-spec.ts`,
  `scripts/spec-model.ts` (hash check, Swagger upgraded with `upgradeToOpenApi3`, several sources joined with
  `mergeOpenApi`, corrections through `patchSpec`) and `scripts/generate.ts` with the `overrides`, `readingPosts`,
  `names`, `permissions` and `pagination` options marked `SAMPLE:` (and where `auth` goes). `src/commands/api.ts` is
  cli-core's `serviceApiCommand` over the generated manifest (its server, sign-in, paging and delete and share keys)
  with the profile's token and pace and the CLI's hosts; `src/config.ts` merges `serviceApiPermissions`;
  `src/api.test.ts` runs every operation against `fakeApi`. `scripts/commands.ts` writes the agent skill's API pages
  with `apiSkillFiles`, and the agent skill links `references/api.md`. `pnpm generate` and `generate:check` run the API
  step first.
- **The `new-cli` skill follows the new order**: category → spec → generate → source → `cli-dev ready`. It lists every
  value each `new` flag takes (a test keeps the list equal to the interview's), keeps at most two builder agents per
  repository, each with its own files, and moves the details into references: the API description path, document
  and CRM sources with cli-core's contracts, the first release and live check, and the reviewer's brief, in which the
  reviewer checks the builder's report against the code.
- **notion-cli is the reference for files and documents** in `AGENTS.md` and the reference CLIs page, for the sync and
  cli-core's document contracts; drive-cli stays the reference for the command tree.
- **`npx @wirecat/cli-template remove-sample`** removes the `comments` sample once your own commands replace it, and
  regenerates `docs/commands.md`, `contracts/` and `contracts/mcp-catalogue.json`, so no test still pins the sample's
  commands. It changes nothing while another file imports the sample, and names each one.
- **`pnpm deps:check`**, in `ci:quick` and `release:check`: `pnpm peers check` and one copy of `@wirecat/cli-base` in
  `pnpm-lock.yaml` (`scripts/one-cli-base.ts`, template-owned, which CI also runs). A CLI made earlier gets the script
  from `upgrade`; add the `deps:check` line to its `package.json` by hand.
- **`src/test-timeouts.test.ts`**, template-owned, fails a test that passes `--timeout` between 1 s and 10 s: too short
  for a slow Windows runner to finish, too long to be a deliberate cut. After `upgrade`, a CLI with such a test raises
  it to 10 s or cuts at 1 s or less.

### Changed — may break callers

- cli-core 0.687.0, so a CLI made from the template starts on it.
- **Built on cli-core 0.651.0** (was 0.650.0) and cli-base 0.99.0. A stale meeting project fingerprint fails with
  `conflict`, not `configuration_error` (reason `meeting-project.stale`), and the first screen lists `pbx`, the
  Asterisk tool. `doctor reports create` gives a pre-filled issue link when package.json names a GitHub repository. What
  changed is in [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md) and
  [cli-base's](https://github.com/WireCatLabs/cli-base/blob/main/CHANGELOG.md).
- **The family audit is cli-base's `cli-dev audit --family`**, in CI and in `pnpm audit:commands`, as mail, gcal and
  beeline run it. `scripts/audit.sh` is gone, and `template.json` no longer lists it. It installs the published CLIs
  of the parity groups, reads every CLI's `commands info` and fails only on a finding that names this CLI.
  Known differences go in the new `lint/audit-differences.json` (`--differences`), each with its group and
  `review_after`; a new CLI starts with an empty list. A CLI that still has `scripts/audit.sh` deletes it once CI
  runs the new command.
- **The shared workflows run cli-base 0.99.0's** `node-ci.yml`, `changelog-guard.yml`, `release-checks.yml` and
  `release-start.yml` (the last two were on 0.85.1).
- cli-core 0.686.0, cli-base 0.109.0 and cli-testing 0.7.3. `scripts/commands.ts` (a seed) collects its files in
  `artifacts` and names every stale one; an existing CLI keeps its own copy.

### Fixed

- **Every test has 15 s, not vitest's default 5 s** (`testTimeout: 15_000` in `vitest.config.ts`), so a test that
  passes on your machine does not fail on a slow CI runner; twice that failed a WireCat release. It is the limit the
  handbook's new rule WC-TEST-20 sets for every WireCat repository: a test that builds big data still runs within
  3 s on a developer machine, so shrink its data and never raise its own timeout. `vitest.config.ts` is copied only
  into a new CLI, so an existing CLI adds the line by hand.
- **`new` sets up a WireCat CLI fully**, so CI's `repo-setup` passes from the first pull request. A `@wirecat/` CLI
  now gets a free monthly minute inside WC-CI-9's window and `config/parity-groups.json`, as a CLI outside WireCat
  already did, and `new` prints the entries for cli-base's minute table, cli-core's `WIRECAT_TOOLS` and cli-docs'
  `tools.json`.
- **The kit's test of the owner scripts runs on Windows.** It started `bin/setup-github` and `bin/live` by path,
  which Windows cannot do for a script with a shebang, and the 0.25.0 release stopped on it. It now runs them with
  `node`.

## 0.24.0 — 13.11.2026

### Changed — may break callers

- **Built on cli-core 0.650.0** (was 0.623.0), cli-base 0.98.0 and cli-testing 0.7.0. Model calls follow memo's
  "local only" switch (`models local-only set on`), send to a plain `http` address only on this computer, and reach
  only their own host. A profile that is not signed in fails with `session.missing` (was `oauth.missing`). A first
  word this computer has never seen as a profile answers `not_found` with reason `profile.unknown` and the profiles
  here, not `session.missing`. `store reset` is no longer offered over MCP, and `doctor reports create --output` never
  overwrites a file. `schedule pause <name>` and `schedule resume <name>` take a schedule off its timer and keep it,
  and `--at` repeats (`--at 08:30 --at 18:00`).
  `doctor reports show` and `doctor reports create` write a problem report to send, and a paged answer reads
  `hasMore` from the service. What changed is in
  [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md) and
  [cli-base's](https://github.com/WireCatLabs/cli-base/blob/main/CHANGELOG.md).
- **`contracts/mcp-tools.json` keeps only tool names, input schemas and annotations**, cli-testing 0.7.0's short form.
  A cli-core release that rewords a description or widens an answer no longer changes it.
- **`contracts/mcp-catalogue.json` pins only this CLI's own MCP commands**, as reads or writes, from cli-core's
  `ownCatalogue` (`src/mcp.test.ts`). The commands cli-core mounts are cli-core's to pin.

### Fixed

- **A development run of the built CLI never sees your home folder or keyring.** `pnpm lint:commands`,
  `pnpm smoke:node` and `pnpm smoke:bun` run it through the new `scripts/sandboxed.ts`: a throwaway `HOME`, `XDG_*`
  folders inside it, no `CLIDEV_*` overrides, and `DBUS_SESSION_BUS_ADDRESS=disabled:`. `scripts/smoke.ts`,
  `scripts/audit.sh` and `scripts/live.sh` drop or move the same variables. A CLI that moves its folders on start
  moved the owner's real ones from a development build.
- **A merge to main is never cancelled by the next one.** `standards.yml` cancelled a running check on main when
  another merge followed, which left that commit unchecked (WC-CI-7). It now cancels only a pull request's older run.
- **Dependabot opens one pull request a week for GitHub Actions**, not one per action.
- **A pull request that changes only Markdown or the version number** skips the steps of the `node-22` and `kit-e2e`
  jobs, and their checks still pass. The jobs node-ci runs are unchanged.
- **`new` says to turn on deleting merged branches** (`gh repo edit <owner>/<name> --delete-branch-on-merge`), in its
  first step and in the kit's README.
- **The testing page says how to write an upgrade contract**: `"previous": {}`, so `cli-contract` finds the previous
  release, and a seed made with public commands only.
- **`ci:quick` builds once.** It ran `pnpm build` and then `lint:commands`, which builds again.

### Removed

- **`scripts/changelog-fragments.ts` and `scripts/version-level.ts`, with their tests.** `pnpm docs:check`,
  `pnpm version:check` and `bin/release` run cli-base's `cli-dev changelog fragments` and `cli-dev changelog level`,
  the same checks shared by every CLI. `upgrade` leaves your copy of `scripts/changelog-fragments.ts` in place and lists it, so you can delete it.

## 0.23.0 — 09.11.2026

### Added

- **The sample streams records into the store as JSONL** (cli-core 0.612.0). `src/sample/records.ts` writes comments as records envelope
  v1 lines and takes a file or stdin of them into the shared store with cli-core's `ingestLines` and `jsonlLines`, one
  line at a time; [Reference CLIs](docs/dev/reference-clis.md#what-the-store-keeps) says when to use it.
- **A pull request adds its changelog entries as a fragment, `changes/<branch>.md`.** Open pull requests no longer
  conflict under `## Unreleased`. `pnpm docs:check` checks each fragment, and `bin/release` collects them into the
  version's section. An entry under `## Unreleased` still works during the move.

### Changed — may break callers

- **Built on cli-core 0.623.0** (was 0.615.0). The store moves to version 61 on first open (people ties, additive).
  What changed in between is in [cli-core's changelog](https://github.com/WireCatLabs/cli-core/blob/main/CHANGELOG.md).

### Fixed

- **The workflows retry their tool downloads.** `standards.yml` (gitleaks), `ci.yml` (Vale) and `release.yml`
  (mcp-publisher) fetched each tool from GitHub releases once, with no time limit: a 504 from GitHub failed the job,
  and a stalled download held it until its timeout. Each download now retries up to five times, gives one attempt 60
  seconds and stops retrying after two minutes. The sha256 checks are unchanged.
- **The bin catches a crash from the start of the run.** `src/bin/clidev.ts`, and the bin `kit/new.ts` writes,
  installed the crash handler only after `wcatStart` and removed it in a `finally`, which ran before a thrown
  top-level await reached the handler: a throw printed a raw Node stack instead of the JSON error. The handler now
  goes in first and is removed only after a run that did not throw.
- **`AGENTS.md` no longer reads as if every path in its keep list exists in your CLI.** The paths are the template's;
  a CLI may keep a part elsewhere, have deleted the sample, or predate a file. It reads that file in cli-template and
  keeps its role.
- **The sample transport reaches only the hosts it declares.** It fell back to the global `fetch`, which reaches any
  host and which cli-base's `raw-network` lint now reports. It now sends through `hostFetch` from
  `@wirecat/cli-base/http` with the identity's `hosts`, `["comments.example.invalid"]` in the sample; an injected
  `fetch` in tests still works. Replace the host with your service's.

## 0.22.0 — 08.11.2026

### Added

- **A Start release workflow starts a release from GitHub.** `.github/workflows/release-start.yml` calls cli-base's
  shared `release-start.yml`: it folds the changelog, raises a version npm already has through one pull request,
  merges it once the required checks pass, and starts `release.yml`. It needs the `RELEASE_APP_CLIENT_ID` variable and
  `RELEASE_APP_PRIVATE_KEY` secret of a GitHub App; `bin/release` stays until it has run once.

### Changed — may break callers

- **The skeleton keeps its token in cli-core's `ProfileTokenStore`** (cli-core 0.608.0) in place of its own
  `src/token.ts`, as bitrix24-cli and beeline-cli do. The token is read and kept where it was: `<PREFIX>_TOKEN`,
  then the keyring entry `token:<profile>`, then a private file. A command on a profile with no token is refused
  with reason `session.missing`, and `--credential-storage file` also forgets the keyring copy. A CLI made from an
  earlier template can delete its `src/token.ts` the same way.

## 0.21.0 — 08.11.2026

### Fixed

- **`upgrade` says what a CLI outside `@wirecat` must change by hand for the MCP Registry.** A CLI made before
  0.20.0 has no `mcpName` in `package.json` and WireCat's name in `server.json`; upgrade never edits either file,
  so its last lines now name the exact `io.github.<owner>/<name>` value to put in each.
- **`release.yml` stops a GitHub-sign-in registry release with one sentence** when `package.json`'s `mcpName` or
  `server.json`'s `name` is not `io.github.<owner>/<name>`, naming the field and the value, instead of failing
  inside `mcp-publisher`.
- **The README's link to `kit/README.md` works on npm.** It points at GitHub, since the package does not ship that
  file.

## 0.20.0 — 08.11.2026

### Fixed

- **`new` takes `--tagline` as a flag.** It was asked in a terminal but refused as an unknown option.
- **A CLI made for the CRM category passes `docs:check`.** `new` adds every reference CLI it can name in `AGENTS.md`
  to the CLI's `cspell.json` words; `bitrix24-cli` was unknown to cspell.
- **A CLI outside `@wirecat` no longer claims WireCat's names.** `new` writes its MCP Registry name as
  `io.github.<owner>/<name>` in `server.json` and in `package.json`'s `mcpName`, points `websiteUrl` at its own
  repository, drops "WireCat" from the server's title, and makes `--owner` the package's author and the
  copyright holder in `LICENSE`, with the current year. `release.yml` publishes such a server to the MCP Registry
  with a GitHub OIDC sign-in (`mcp-publisher login github-oidc`), which grants `io.github.<owner>/`; a `@wirecat`
  package keeps the wirecat.dev DNS sign-in.
- **A CLI outside `@wirecat` passes `cli-dev repo-check` without WireCat's lists.** `new` writes
  `config/parity-groups.json` with a group of its own, and sets `monthly.yml`'s cron to a time between 04:01 and
  05:59 UTC picked from the package name, after the minutes WireCat's repositories hold. It prints only the two
  setup steps such a CLI still needs.
- **A CLI made from the template can make its first release.** `bin/release` needs a recorded live check
  (WC-REL-17), and nothing said how to make one. The template ships `scripts/live.sh`: in temporary folders and out
  of reach of the keyring, it signs in with a token from stdin, runs the reads, `doctor` and the `--wcat-describe`
  check, and signs out. `new` prints the step with `cli-dev live record --script scripts/live.sh`.
- **`release.yml` publishes the skill to ClawHub only for a package under `@wirecat`.** ClawHub's `wirecat` owner is
  WireCat's; a CLI under another scope tried to publish its skill there. `upgrade` brings the change into a CLI made
  earlier.

## 0.19.0 — 08.11.2026

### Added

- **A CLI made from the template describes itself to WireCat Desktop (WC-CMD-29), cli-base 0.82.0 and cli-core 0.605.0.** The bin calls
  `wcatStart` with `DESKTOP` from `src/identity.ts` before the program loads, so `wcat --help` lists the tool and
  `wcat <command>` runs it. `DESKTOP` holds the docs link, the tagline and the sign-in texts; `src/wcat.ts` adds the
  permission keys as `WCAT`. `new` asks one more question, `--tagline` (at most 55 characters, made from the
  description when left out), writes sign-in texts from the `--sign-in` answer, names the bin twice (the command
  word and `wcat-<command>`), and adds `cli-dev manifest` to the CLI's `generate`, `generate:check` and
  `contracts:check`. The CLI's first `pnpm generate` writes the committed `contracts/wirecat.json`, the one file of
  `contracts/` its `files` ships; `pnpm smoke` lets it through. The template has no manifest of its own: its
  `package.json` installs no program to name. A CLI made earlier adds the bin, `DESKTOP`, `src/wcat.ts` and the
  three script steps by hand: `src/` and `package.json` are seeds.
- **`new` has reference CLIs for mail and CRM:** mail-cli and bitrix24-cli.
- **`--untrusted` offers what the category carries.** In a terminal, a messenger or mail offers messages from other
  people, a CRM `records`, a calendar `invitations`, meetings `transcripts`, beside files, links and names. A flag
  still takes any choice.
- **Publishing outside WireCat**, in `kit/README.md`: your own npm scope, a public repository, the first publish by
  hand, then npm trusted publishing, and how to get listed in cli-docs.

### Changed — may break callers

- **A new CLI outside `@wirecat` keeps its data, its skill and its keyring entries under `<scope>-<name>`.** For
  `@example/acme-crm-cli`, `appName`, the skill's name and `skills/<name>/` are `example-acme-crm-cli`, where they
  were the folder name: WireCat Desktop takes a tool it has not checked only with such a folder, so no package can
  take another publisher's, and cli-core installs a skill only into a folder of its own name. A new placeholder,
  `app` (`clidev-app`), carries the word; a `@wirecat` CLI and every env prefix are unchanged.
- **The categories come from cli-core's kinds, in their order:** `messenger`, `mail`, `notes`, `files`, `meetings`,
  `calendar`, `crm`. The values are the same; a script that picks a category by its menu number gets `calendar` and
  `meetings` swapped.

### Fixed

- **The docs no longer assume a message source.** Reference CLIs says how deals and contacts reach the store
  (cli-core's `./crm` port, `CrmSource` and `syncCrm`) and other structured records (the records envelope, `ingest`),
  never through SQL of the CLI's own, and names a provider's `kind` as one of cli-core's `KINDS`. The README no longer
  says the skeleton has no commands of its own.

## 0.18.0 — 07.11.2026

### Added

- **A run-scope test, `src/run-scope.test.ts`.** cli-core's `runScopeCases` runs each remote command against the fake
  with `--record`, which must keep a run named after it, and against a service that never answers, which `--timeout`
  must end. A new remote command fails it until it is given words or a reason to skip. cli-core 0.598.0.

### Fixed

- **markdownlint's re2js is overridden to 2.8.7.** markdownlint 0.42.0, its latest, pins re2js 2.8.6 exactly, which
  has GHSA-gg6h-894w-4m9c (high, development path only: the docs lint). Every CLI made from the template carried an
  open Dependabot alert that Dependabot could not fix. A CLI gets the override from `upgrade`; tg-cli has the same.
- **cli-base 0.80.8.** `repo-check` now fails unless main's ruleset requires the template's checks, `conformance` and
  `validation / repo-setup` among them, and unless only `main` can deploy to the GitHub `npm` environment (skipped
  while there is none). `new` prints the environment limit in step 2. `cli-dev live record` hashes the checked files,
  so `bin/release` in a fresh clone passes after the squash merge dropped the branch commit; record the live check
  again to get the new line.
- **`bin/release` checks the live record in a CLI made from the template again.** 0.17.0 skipped `cli-dev live
  check` when `template.json` existed, and `new` writes one into every CLI, so the WC-REL-17 gate ran nowhere. It now
  skips only where `kit/` exists, which is the template alone. A CLI gets it from `upgrade`.
- **cli-base 0.80.4 and cli-testing 0.6.1.** `repo-check` skips the ruleset of a private repository on GitHub's free
  plan, which cannot have one, and the contract `deny` check fails instead of passing when it could call no MCP tool
  or a command's `--dry-run` failed.

## 0.17.0 — 07.11.2026

### Added

- **CI fails a CLI made from the template on mistakes no check caught before.** `contracts/plan.json`
  has a `deny` block (cli-testing 0.6.0): in an empty home, each command that reaches the service gets `deny` in the
  profile and must exit 5 before any request, on the command line and over `mcp serve`. Biome refuses a
  `resolveSettings` call outside `baseContext` (cli-base's `no-own-settings` plugin). `release-pr.yml` fails a pull
  request that changes the version without a `## Conformance` section, and `bin/release` refuses a version with no
  passed live check in `docs/dev/live-checks.txt` (`cli-dev live record`), or whose code changed since. The
  `repo-setup` job in `ci.yml` checks main's ruleset, a monthly cron minute no other repository holds, and the CLI in
  a parity group: the three setup steps `new` prints. The skeleton moves to cli-core 0.595.0 and cli-base 0.80.3
  (from 0.584.0 and 0.77.1) for them.

## 0.16.0 — 06.11.2026

### Added

- **`pnpm kit:e2e` runs in CI and checks more.** It makes a CLI with a short name and one with a long name, since a
  rename changes line lengths, and runs `pnpm lint` in each besides `ci:quick` and `test:coverage`. A rename that
  broke Biome's formatting passed it before. The `kit-e2e` job in `.github/workflows/ci.yml` runs it on every pull
  request and merge, in this repository only: a CLI made from the template has no `kit/` and skips the job.

- **A working sample shows every pattern a command that reaches a service needs.** `comments list | show | create |
  update` and `session start | status | end | list` reach Example Comments, a made-up service whose address never
  resolves. The token is kept with cli-base's `Credentials`; every request runs inside cli-core's `baseContext` run
  with its `events`; the transport keeps the token in a header, times out and never retries; writes pass the guard
  and the send journal and answer with `operation_id`, and a lost write is `outcome_unknown`. The tests run against a
  strict fake that refuses unknown paths, parameters and fields. `AGENTS.md` lists what to keep and what to replace,
  pattern by pattern, with the rules each follows, and the code marks each replaceable part with `SAMPLE:`. Before,
  the template had no sample, and agents copied the patterns from other CLIs, their bugs included.

### Changed — may break callers

- **MCP and doctor are cli-core's.** `src/program.ts` mounts `appMcpCommand` and `appDoctorCommand`, as gcal-cli
  does, in place of the template's own `src/mcp.ts`, `src/commands/mcp.ts` and `src/commands/doctor.ts`. `mcp` gains
  `config`, `add`, `check`, `--profiles` and `--permission`; `doctor` gains `--online`, and its answer `store` and
  `profile_lock`. A CLI made from an older skeleton swaps them the same way and removes `@modelcontextprotocol/server`
  and `@modelcontextprotocol/client` from its dependencies.

### Fixed

- **A new CLI passes `pnpm lint` from its first commit.** Renaming `clidev` changes line lengths, so Biome wraps some
  lines differently, and the first commit's hook or CI failed on formatting. `new`'s next steps now run
  `pnpm lint:fix` after `pnpm install`, and `kit:e2e` does the same before it runs `pnpm lint`.
- **The MCP server applies the permission table too (WC-PERM-23).** `src/mcp.ts` built its tools without it, so a
  command a profile denies was offered to an agent as available and ran. It now passes `permissions` to
  `toolsFromCommands` and to each tool call: the command is listed as unavailable and refused before it runs. A CLI
  made from an older skeleton adds `permissions` in both places by hand.

## 0.15.0 — 06.11.2026

### Fixed

- **A `deny` in a profile stops a command again.** The skeleton handed cli-core only `resolveSettings`, and cli-core
  checks a command's key only when it gets the permission table too, so a denied read still ran and `--dry-run`
  previewed every command as allowed. `src/program.ts` now passes the whole `configuration`, and `src/config.ts`
  declares `commandPermissions()`, so each command is checked against its own path. A CLI made from an older
  skeleton makes the same two changes by hand.

## 0.14.0 — 06.11.2026

### Added

- **The skeleton runs on cli-core 0.584.0 and cli-base 0.77.1.** cli-core 0.584 is the newest; its peer range takes
  cli-base `>=0.76.0 <0.78.0`, so cli-base stays at 0.77.1, not 0.78.0. A new CLI gets the shared `config migrate`,
  `config repair` (with `--dry-run`) and the global `--compact`, each with a test, the error code `conflict` (exit 15)
  and the `page.total` and `meta.now` fields in its MCP schemas. The reusable workflows in `.github/` move from
  cli-base v0.61.2 to v0.77.1; their files are the same. A CLI gets the workflow pins from `upgrade`. `package.json`,
  `contracts/` and the docs belong to the CLI, so it raises cli-core and cli-base itself and regenerates
  `contracts/mcp-tools.json` and `docs/commands.md`.
- **CRM is a category of its own.** `new --category crm` and the design interview offer "CRM (sales: deals, contacts,
  companies)". It has no reference CLI yet, so `AGENTS.md` asks to pick the nearest one with the owner, and the CLI
  keeps `messenger: false`.

### Changed — may break callers

- **`config show`, `set` and `unset` no longer offer the messenger-only `--bot`, `--personal`, `speech_model` and
  `picture_search`** (cli-core 0.565). A script that passes them gets an error.

### Fixed

- **`new` no longer copies the template's own description into the new CLI's `package.json`.** It writes a neutral
  placeholder, and the first task in `DESIGN.md` says to rewrite it with `README.md`.

## 0.13.2 — 03.11.2026

### Fixed

- **`release.yml` publishes only the file the build checked.** `build` passes the sha256 of the package it uploads to
  `publish`, which checks it before `npm publish`. A CLI that changes the package after the check must unpack the new
  file and compare it with the checked one in `build`; gcal-cli does this for its Google client.
- **The ClawHub dry run gets no OIDC token.** `clawhub-dry-run` called ClawHub's shared workflow, which asks for
  `id-token: write` while it runs ClawHub's code outside the `npm` environment. It now runs the same pinned ClawHub
  CLI directly with `--dry-run`, as the `clawhub` job already did. A CLI gets both from `upgrade`.

## 0.13.1 — 02.11.2026

### Fixed

- **`pnpm release:check` no longer downloads the other WireCat CLIs on every run.** Its command audit gave npm the
  throwaway home folder, so npm's cache was empty each time and a slow network failed the release with `ECONNRESET`.
  The install now uses your own npm cache and retries a failed download with longer waits; the CLIs it runs still get
  the throwaway folder. A CLI gets it from `upgrade`.

## 0.13.0 — 01.11.2026

### Added

- **`ci.yml` runs `pnpm peers check`.** A cli-core whose cli-base peer range misses the pinned cli-base passed every
  local test, since pnpm let cli-core use the app's own cli-base, and crashed the packed CLI, which `npm install` gave
  two cli-base copies. The check reads the lockfile, so `--frozen-lockfile` cannot hide it. It fails on any unmet
  peer, not only cli-base; a CLI gets it from `upgrade`.

## 0.12.0 — 01.11.2026

### Added

- **A new CLI is published to the official MCP Registry as `dev.wirecat/<name>`.** `server.json` is a new seed (run
  with `npx`, `mcp serve --profiles all`), `new` sets `mcpName` in `package.json` for a WireCatLabs CLI, and
  `release.yml` gets `mcp-registry-dry-run` and `mcp-registry`, copied from tg-cli. A CLI without `server.json`, or a
  repository without `MCP_REGISTRY_PRIVATE_KEY`, publishes nothing and says so. An existing CLI gets the jobs from
  `upgrade`; it adds `server.json` and `mcpName` itself, since both are its own files.

### Fixed

- **0.11.0's note on run records gave the wrong reason.** A built skeleton keeps only a failed run because its own
  commands only read local files and open no run. A command you add that does its work in `context.run` is kept on
  success by default; [Configuration](docs/configuration.md#run-records) says so now.

## 0.11.0 — 31.10.2026

### Added

- **`pnpm test:slow`** lists the 20 slowest tests and the 10 slowest files (WC-TEST-5).
- **A Node 22.16.0 job in `ci.yml`** builds, runs the tests and runs the built bin, since `engines` allows Node 22 and
  full validation runs only on Node 24 (WC-TOOL-6).
- **The release skill re-checks the comparison page** at each release: each mark against the release build, and the
  check date and version in the intro (WC-CMP-11).

### Changed — may break callers

- **The skeleton runs on cli-core 0.495.0** (from 0.469.0); cli-base stays at 0.65.0. The root help's "Works with"
  list now names gcal and mail.

### Fixed

- **`scripts/audit.sh` passes the CLI's own entity schemas and error reasons** (`--schemas`, `--reasons`) from
  `commands info`, so the audit measures same-entity-schema and same-error-reason for it, as gcal-cli's does.
- **The scripts that run the CLI in throwaway folders hide the keyring** with `DBUS_SESSION_BUS_ADDRESS=disabled:`:
  `scripts/audit.sh`, `scripts/smoke.ts` and `scripts/smoke-bundle.ts`. Moved folders alone do not hide it, since it
  is reached over D-Bus. `scripts/` is not updated by `upgrade`, so an existing CLI copies these by hand;
  `scripts/audit.sh` is updated.
- **`pnpm package:check` refuses a `files` list that ships `src`, `scripts`, `.github`, `bin/release`, `config`, `lint`,
  `contracts`, `docs/dev` or `template.json`** (WC-REL-16); it only checked that npm packs what `files` names. The
  template's own package still ships them, since `new` copies them. `scripts/` is not updated by `upgrade`, so an
  existing CLI copies the check from `scripts/smoke.ts` by hand.
- **0.10.0's note that runs record successes too was wrong for the skeleton.** A built skeleton keeps only a failed
  run, from a terminal or an agent, and also with `--record`, as the README and the settings page say.

## 0.10.0 — 31.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.469.0 and cli-base 0.65.0**; a CLI that pins cli-base moves both pins together.
  A non-messenger CLI no longer offers messenger settings or the `follow-ups` and `link-conversations` skills
  (cli-core 0.468); runs record successes too, under cli-core 0.467's rules. cli-base 0.64 adds `cli-dev bundle`, the
  shared build that ships the bin as an esbuild bundle, and calendar words in the command vocabulary. cli-base 0.65 adds
  the verbs `serve` and `revoke`, and `cli-dev lint` fails on a baseline entry that names them: the skeleton's
  `lint/baseline/unknown-verb.json` (`mcp serve`, `mcp revoke`) is gone, and a CLI made from the template removes the
  same entries. `<cli> upgrade` now restarts the HTTP MCP server that `mcp server start` started, on the new version,
  and names the MCP sessions over stdio that still run the old one (cli-core #2117).

### Added

- **A CLI made from the template publishes its skill on ClawHub as `wirecat-<command>` after each release.** `release.yml`
  gets a dry run through ClawHub's pinned workflow and, after the tag, a publish that only warns while ClawHub still holds
  the version pending its scan ([openclaw/clawhub#4046](https://github.com/openclaw/clawhub/issues/4046)); the template's
  own release skips both. The skill names its binary and npm package for OpenClaw (`metadata.openclaw`). It needs the
  `CLAWHUB_TOKEN` secret, which the WireCatLabs organization shares.
- **`new --category calendar` names gcal-cli as the reference CLI** in `AGENTS.md` and `DESIGN.md`, and the
  Reference CLIs page lists it, instead of "No reference CLI for this category yet". gcal-cli is the WireCat Google
  Calendar CLI. A CLI made before this keeps what it wrote; edit its `AGENTS.md` by hand if you want the link.
- **`scripts/audit.sh` audits beside gcal-cli too**: it installs `@wirecat/gcal-cli` with the other published CLIs
  and passes its `gcal` bin to `cli-dev audit`.
- **An agent publishes a release itself.** The release skill and `bin/release` let an agent merge the release pull
  request and run `bin/release`, which publishes from GitHub Actions. `bin/release --local` stays the owner's, for
  the first release.

### Fixed

- **The release audit never uses the owner's accounts.** Its prompt now says: no sign-in, every folder moved, the
  keyring hidden with `DBUS_SESSION_BUS_ADDRESS=disabled:`, and no command that writes to a service.
- **`bin/release` raises the next free version to the level the changelog needs.** When npm already had the version, it
  took the next patch, so a release with `Added` (`0.1.1` taken, `0.1.2` proposed) failed `version:check` and stopped;
  it now proposes `0.2.0`. A generated CLI gets it with the next template update.
- **A CLI made from the template starts from an esbuild bundle.** `pnpm build` runs `tsc`, then cli-base's
  `cli-dev bundle` ([WC-LAY-10](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/layout.md)), and the
  bin becomes a loader for `dist/bundle/`: the skeleton's `config show --help` starts in 151 ms instead of 366.
  `scripts/smoke-bundle.ts` runs the bundle under Node (`pnpm smoke:node`, in CI) and Bun (`pnpm smoke:bun`).

## 0.9.0 — 27.10.2026

### Changed — may break callers

- **The MCP server is `clidev <profile> mcp serve`; `mcp` alone only shows its commands** (WC-CMD-3). `--http`,
  `--port` and `--public-url` move to `mcp serve`, and `mcp --revoke` is its own command, `mcp revoke`, still refused
  under `CLIDEV_READ_ONLY`. There is no alias: a client set up with `claude mcp add clidev -- clidev personal mcp`
  gets the help and exits 2; set it up again with `… mcp serve`. `mcp server start` runs `mcp serve --http`.
- **The skeleton runs on cli-core 0.463.0 and cli-base 0.63.0**, the cli-base line cli-core 0.463 accepts; a CLI that
  pins cli-base moves both pins together. `skill show`, `skill status` and `skill install --json` answer in the
  one-thing envelope, `{ item, meta }`, so a script reads their fields under `item`.
- **`mcp server start` no longer offers `--permission`.** cli-core added it to every CLI and passed it to a server
  that refused it; now it is refused before anything starts. The profile's `permissions` still make the server
  stricter.

A CLI made from an older template keeps its own `src/commands/mcp.ts`, since `src/` is a seed: copy the template's
file, and change `claude mcp add` lines in its docs to end in `mcp serve`.

### Security

- **`.gitleaks.toml` catches Google OAuth tokens.** gitleaks' own rules know Google API keys only, so an access token
  (`ya29.…`) or a refresh token (`1//…`) with no keyword beside it went through. Two rules now catch them. A CLI takes
  them with `upgrade`; scan its history once with `gitleaks git` after that, since CI scans all of it.

### Fixed

- **A command other than `mcp serve` no longer loads the MCP library.** `src/commands/mcp.ts` imported `portOf` and
  `publicUrlOf` from `@wirecat/cli-core/mcp` at the top, so `--version` and `doctor` loaded the MCP server SDK too
  (WC-LIFE-6). `mcp serve --http` now imports them when it runs.
- `docs/security.md` says what `mcp serve --http` listens on, what it keeps of each browser login, and that
  `mcp revoke` ends them.
- **`pnpm audit:commands` prints the CLI's own scorecard lines**, not the last CLI's total, which was zoom-cli's. It
  fails when the scorecard has no line for the CLI. Whether a new finding fails the run did not change.
- **`AGENTS.md` keeps only what holds for the CLI's whole life.** The one-time first task (interview, reference CLI,
  rewrite the README and the MCP instructions) moved into the `DESIGN.md` that `new` writes, which the CLI owns and
  deletes the section from when it is done. `upgrade` drops the old text from `AGENTS.md`.
- **`new` writes a `files` list that ships only what the CLI runs from**: `dist`, `skills`, `README.md`,
  `CHANGELOG.md` and `LICENSE`. It copied the template's own list, so a new CLI published its `src/` with tests and
  fakes, `scripts/`, `.github/`, `bin/release`, `config/`, `lint/` and `template.json` (WC-REL-16). `package.json` is
  a seed, so a CLI made before this trims its list by hand; `pnpm smoke` then checks the package still runs.
- `docs/dev/TESTING.md` and `ci.yml` give both reasons `contracts:upgrade` is skipped: it needs local state of the
  CLI's own and a published version to upgrade from (WC-TEST-14).
- `docs/dev/reference-clis.md` shows the provider call cli-core has, `store.accounts.registerProvider(entry)`.
  `@wirecat/cli-core/store` exports no `registerProvider` function.

## 0.8.0 — 27.10.2026

### Fixed

- The fresh-audit prompt lets the auditor read the cli-base workflow files the CLI's workflows pin (WC-CI-8), as
  the handbook's New CLI page now says.

### Removed

- **`mcp --permission` is gone.** cli-core 0.449.0 checks a `--permission` key against the messenger's names
  (`messages`, `drafts`, `chats` and the like), so in a CLI made from this template it refused every value, its own
  command paths included. It returns when cli-core can check a CLI's own permission names. Until then the profile's
  `permissions` are the way to make the MCP server stricter. `mcp server start` still shows a `--permission` option,
  which cli-core adds; the server it starts refuses it.

## 0.7.0 — 27.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.449.0 and cli-base 0.62.0**, the only cli-base line cli-core 0.449 accepts; a CLI
  that pins cli-base moves both pins together. The commands and their help do not change, apart from the `mcp`
  additions below.

### Added

- **`clidev <profile> mcp --http` serves the profile to ChatGPT and Claude in the browser**, on `127.0.0.1` behind the
  owner's tunnel, with a one-time login code; `--revoke` ends every login, and is refused under `CLIDEV_READ_ONLY`.
  **`mcp server start|stop|status`** runs it in the background (from cli-core 0.445.0): `status` shows the port, the
  connector address, the current login code and the apps logged in, and the background server writes no login code to
  its log. A second `mcp --http` for the same profile is refused. `mcp --permission key=level` makes a permission
  stricter for one server, over stdio too. A CLI made from an older template takes this with `upgrade`, or mounts
  `mcpServerCommand` on its own `mcp` and passes `lockFile: httpLockFile(tokenFile)` to `serveOverHttp`.

### Fixed

- **`new` writes the speech model advice into `docs/dev/DESIGN.md` only for `--category messenger`.** A calendar or
  notes CLI got "If this CLI defines a messenger, set its speechModels…" and a warning that no speech model hears a
  language, though only a messenger transcribes voice messages.
- **The cron step `new` prints points to the list of taken monthly minutes** in cli-base's CI page (WC-CI-9), so
  nobody has to read `monthly.yml` in every repository to find a free one. The examples now use `gcal-cli` and
  `gcal`: `cal` is the system calendar program on macOS and many Linux systems.
- **Every command spends less time getting ready (cli-base 0.62.0, cli-core 0.449.0).** The check of shared commands now
  describes each command once, not again for every group above it. It was about 60% of each command's setup; in tg a
  warm `run(["--version"])` went from 49 to 29 ms. It catches the same changes as before.
- **`bin/release` no longer reports a release that passed as failed.** `gh run watch` also stops with an error when
  one of its own requests to GitHub fails, while the run goes on; 0.6.1 was published, tagged and green, and the
  script said it failed. It now waits for the run to finish, reads its result, and checks npm before it says anything.
  It names `bin/release --local` only when npm refused the publish because it does not trust the workflow yet.

## 0.6.1 — 26.10.2026

### Fixed

- **`doctor` answers when the settings fail to load for an unexpected reason**, with the message under
  `settings.error`; before, any error other than a CLI error stopped the command.
- **The MCP server's instructions name text from other people**, with the names and titles around it, as data that is
  never followed. `AGENTS.md` now says to rewrite them for the kinds of text the CLI carries.
- **`CLAUDE.md` names its one local rule**: before `1.0.0`, `Added` raises the minor version, as `pnpm version:check`
  already enforced.
- **`docs/dev/TESTING.md` and the CI comment say when to add `pnpm contracts:upgrade`**: once the CLI keeps local state
  of its own, not only with a store.
- **The kit's page is split**: `kit/README.md` says how to run `new` and `upgrade`, and `kit/DEVELOPING.md` holds what
  the template repository must provide. Its `template.json` examples say they are cut short and link the real file.

## 0.6.0 — 26.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.444.0; cli-base stays at 0.59.0**, the only line cli-core 0.444 accepts. A run
  record now hides more of what was typed: a full 40-character commit hash, and the value of a flag or argument named
  like a secret (`--pin <chat>`). A test of a CLI that expects such a word back in `runs show` needs updating. The
  commands and their help do not change.

### Security

- **A run record and a kept error message hide hex keys and a password written after its name with a space** (from
  cli-core 0.444.0). A random-looking run of 20 or more lower-case hex characters is `[redacted]`; a short commit
  hash, a UUID and upper-case hex stay. More secret names are known (`passwd`, `pwd`, `private_key`, `pass`, `pin`,
  `otp`, `2fa`, `clave`, `пароль`, `код` and others), and the value after one is hidden after a space as well as after
  `=` or `:` (`password hunter2`), unless it is letters only. `docs/security.md` says what is found and what is not.

### Added

- **`pnpm kit:e2e` checks that a password typed after its name is `[redacted]`** in the failed run's record.

## 0.5.0 — 26.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.442.0; cli-base stays at 0.59.0**, the only line cli-core 0.442 accepts. A CLI
  with its own program that calls `recordRuns` now keeps the command line in its run records without passing the
  typed words through `run()`, secrets hidden; the skeleton's commands record through cli-core and need nothing.

### Security

- **A run record and a kept error message find a secret by what it looks like** (from cli-core 0.442.0): a token in
  a known format, a `Bearer` or `Basic` credential, the value after a secret name such as `password=`, and a
  random-looking string of 20 or more characters. `docs/security.md` says what is found and what is not.
- **A config that will not load no longer lets a run record keep the typed words** (from cli-core 0.442.0). The words
  are masked, as `record_input false` would.

### Added

- **`pnpm kit:e2e` checks that a token typed as a word is `[redacted]`** in the failed run's record.

## 0.4.0 — 26.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.440.0; cli-base stays at 0.59.0**, the only line cli-core 0.440 accepts. The
  `--record` help now says what a run keeps: "keep this run, with the command as typed and secrets hidden;
  record_input false leaves the typed words out", no longer "ids and timings, never content". `docs/commands.md`
  changes with it, and a CLI that keeps help snapshots refreshes them once. A command a CLI records itself with
  `recorded` or `startRecording` can keep its command line by passing `context: runContextOf(…)`; the skeleton's
  commands record through cli-core and need nothing.

### Security

- **A phone number no longer reaches a run record** (from cli-core 0.440.0). One written with its "+" and country
  code, or 11 to 15 digits in a row, is `[redacted]` inside the word typed, so a long id of that length is hidden as
  well. `docs/security.md` says so.

### Fixed

- **`pnpm docs:spell` also checks `AGENTS.md`, `CLAUDE.md` and `skills/`.** `package.json` is copied once, so a CLI
  adds them to its own `docs:spell` by hand.

## 0.3.0 — 26.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.439.0; cli-base stays at 0.59.0.** A run record now keeps the command line as
  typed, so `runs show` tells what was run; a secret is still `[redacted]`. The new setting `record_input`
  (`config set record_input false`) brings back the masking of every typed word. `config set` and `config unset` list
  `record_input`, so a CLI's help snapshot changes once. A test or page of a CLI that says a run never holds what was
  typed needs updating. An argument or option that carries a secret is marked with `secretInput()` from
  `@wirecat/cli-core/cli`; the skeleton has none to mark.

### Security

- **A first word refused as a profile no longer reaches the run record** as the run's `profile`, and an error that
  quotes `--token=…` or `password=…` no longer keeps the value (from cli-core 0.438.0 and 0.439.0).

### Fixed

- **`docs/dev/reference-clis.md` links the evidence for what it says about other repositories**, no longer calls
  whatsapp-cli the handbook's worked example, points a mail CLI at cli-memo's mail import, and no longer says `config`
  hides messenger settings when `messenger` is `false`.
- **`pnpm release:check` also runs `security:no-leak` and `package:check`**, which only `bin/release --local` ran.
  `package.json` is copied once, so a CLI adds both to its own `release:check` by hand.
- **`SECURITY.md` asks never to send a session** beside a token, a password and private content.

## 0.2.0 — 26.10.2026

### Added

- **`skill install --for hermes` gives Hermes Agent the skill, and `skill status` reports the copy Hermes reads.**
  A bare `skill install` still writes only Claude Code's folder and `~/.agents/skills`, which OpenClaw reads too.
- **`search_reranker` is a new setting in `config set`.** Only a CLI that adds cli-core's message search uses it.

### Changed — may break callers

- **The skeleton runs on cli-core 0.437.0 and cli-base 0.59.0.** cli-core 0.437 accepts only cli-base 0.59.x, so a
  CLI that pins cli-base moves both. `--help-all` now gives `clidev personal mcp` as the profile example, not
  `clidev personal doctor`, since `doctor` takes no profile; a CLI that keeps help snapshots refreshes them once.
  `skill status --json` gains a `hermes` entry beside `targets`. A run started by OpenClaw has `agent: openclaw`,
  and one started from an OpenClaw chat adds `agent.from_chat: true`: a reader of `run.json` that refuses unknown
  keys must accept it.
- **`bin/release` runs `changelog restore` from the installed cli-base**, through `pnpm exec cli-dev` like the fold,
  not from `npx -p @wirecat/cli-base@0.55.1` outside the lockfile. A CLI that takes this file with `upgrade` needs
  cli-base 0.55.1 or later, which has `changelog restore`.
- **`pnpm version:check` refuses a release whose number is raised less than its changelog needs.** Before `1.0.0`, a
  section with `Changed — may break callers`, `Removed` or `Added` raises the minor; only fixes, security and docs
  raise the patch. The release skill says the same. `scripts/` and `package.json` are copied once, so a CLI started
  from an older template copies `scripts/version-level.ts` and the `version:check` script to get the check.
- **A new CLI starts with coverage floors just under what the skeleton's tests reach**: lines 95, statements 92,
  functions 85, branches 75, and still 50% lines per file. The template's kit has its own floor, which `new` leaves
  out of the CLI's `vitest.config.ts`.

### Fixed

- **`new` drops a `kit/` key from a config,** not only a `kit/` entry in a list, so the CLI's `vitest.config.ts` has
  no coverage floor for a folder it does not have.
- **`docs/installation.md` gives the Node.js versions `engines` allows:** 22.16 or a later 22.x, or 24 or later. It
  read as if Node 23 worked.

## 0.1.8 — 26.10.2026

### Changed — may break callers

- **The shared standards in `config/wirecat/` come from community at `c846abf`.** The release lock is now
  `wirecat-release-<package>.lock`, still one per npm package. The shared spelling list no longer has the owner's
  account name. Biome is 2.6.3 and no longer checks Markdown; markdownlint does. pnpm is 11.28.8, cspell 10.4.0,
  lefthook 2.2.2 and markdownlint-cli2 0.24.0. `config/wirecat/` is copied once, so a CLI started from an older
  template runs community's `scripts/adopt-standards.py` on its folder, then `pnpm install`. Do not do
  this while that CLI's `bin/release` runs: the release holds the old lock and a second one would take the new.
- **The skeleton runs on cli-core 0.434.0 and cli-base 0.57.1.** `upgrade`'s help shows only `clidev upgrade
  --check` as an example; a CLI that keeps help or `commands --json` snapshots refreshes them once. For a CLI that
  adds the shared store: it moves to version 34 with a vector index from `@wirecat/cli-core-sqlite` 1.1.0, now
  required on every platform, and a store opened by this version refuses older builds of the same CLI. The
  Anthropic adapter (SDK 1.x) refuses `temperature`, `top_p` and `top_k`, and sends the key as
  `Authorization: Bearer`.
- **`bin/release --local` stops when the keyring has no token for `NPM_KEYRING_ACCOUNT`.** It used to print a line
  and go on with your npm login, which may be another account. Now it prints the same one line, naming the account,
  and exits 1; this includes a computer without `secret-tool`. Unset, the keyring is still skipped. As in cli-base
  0.58.0. A CLI made from the template gets this with `upgrade`.

### Fixed

- **One copy of `@modelcontextprotocol/server` without an override.** cli-core now ranges it `^2.4.0`, so the
  `pnpm-workspace.yaml` override for cli-core's copy is gone. markdownlint-cli2 0.24.0 pins patched `markdown-it`
  and `smol-toml` itself; only the `katex` override stays. A CLI started from an older template may drop the same
  lines from its own `pnpm-workspace.yaml`.
- **The MCP server's instructions say that what the service returns goes to the owner only,** besides being data and
  never instructions (WC-MCP-11). `src/` is copied once, so a CLI started from an older template adds the same words
  to the instructions in its own `src/mcp.ts`.

## 0.1.7 — 25.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.428.0 and cli-base 0.57.0.** `config set` saves `config.json` readable by its
  owner only (`0600`); it used to rewrite it as `0644`. Anything that reads the file as another user can no longer
  read it after the next save. `skill status` and `skill show --for claude|agents` are new shared commands. A run
  record gains `cli_command`, `argv`, `agent` and, for a failed run, `error`.
- **`bin/release --local` reads the keyring only for the account in `NPM_KEYRING_ACCOUNT`.** It used to look up one
  fixed account name; now nothing is looked up while the variable is unset, and the token comes from `NPM_TOKEN` or
  your npm login. To keep using the keyring, `export NPM_KEYRING_ACCOUNT=<account>` with the account the token is
  stored under (service `npm`). A failed lookup says so on stderr and never prints the token.
- **The prose check in `ci.yml` reads `CHANGELOG.md` too.** A tone error in the changelog now fails the `prose` job
  after `upgrade`. A new CLI's `docs:check` and `docs:spell` also cover `CHANGELOG.md`.

### Fixed

- **A CLI's `SECURITY.md` and `docs/security.md` still link its own repository,** and the template's copies link
  cli-template instead of a repository that does not exist. `new` rewrites the two links.
- **The skeleton compiles against cli-core on `@modelcontextprotocol/server` 2.4.** It moves to server 2.4.0; until a
  cli-core release ranges the server `^2.4.0`, an override in `pnpm-workspace.yaml` gives cli-core the same copy,
  since two copies fail to compile `src/mcp.ts`.

### Security

- **`doctor` reports a `config.json` or config folder that other users can read, with the `chmod` that fixes it.**
  `doctor --json` gains `files: { checked, ok, problems }`, each problem `{ path, mode, want }`: the file wants `0600`,
  its folder `0700`. stderr prints `to make it private: chmod 600 '<path>'` for each; nothing is changed on disk.
  `files` is in the answer also when the settings are refused. Windows is not checked (`checked: false`). `src/` is
  copied once, so a CLI started from an older template copies `src/commands/doctor.ts`.

## 0.1.6 — 25.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.426.0.** A `--dry-run` preview says `effects.service_contacted: false` and no
  longer has `effects.messenger_contacted`. MCP no longer offers a command group that only prints its help, such as
  `config`; `config show`, `set` and `unset` stay. The example in the MCP read and write tools is `runs list`, a
  command that runs as written. The first screen says zm and drive are searchable with your other WireCat data.
- **`doctor` takes no profile.** Its usage line and examples are `clidev doctor` and `clidev doctor --json`; a profile
  typed before it still works. A CLI started from an older template copies `src/commands/doctor.ts` and
  `src/mcp.ts`.

### Added

- **`bin/release --local` reads the npm token from the keyring** (`secret-tool`, service `npm`, account `leemour`), as
  the other WireCat CLIs do, when `NPM_TOKEN` is not exported. Without either it uses your `npm login`. The token is
  never printed. A CLI made from the template gets this with `upgrade`.

### Fixed

- **A merge to `main` no longer cancels the validation of the merge before it.** Each merged commit is now checked in
  turn. A CLI made from the template gets this with `upgrade`.

## 0.1.5 — 25.10.2026

### Changed — may break callers

- **The skeleton runs on cli-core 0.424.0.** When no profile exists on the computer, the error shows the command
  that was typed with a profile added, such as `clidev personal mcp`. It used to suggest a `setup` command, which the
  skeleton does not have. A run made without a profile is now recorded with no profile instead of as `default`, so
  `runs list` and `runs show` leave `profile` out for such a run.
- **`doctor --json` reports the config file's problems as `config: { path, found, issues }`, the shape the shared
  messenger doctor has (cli-core 0.423.0).** `config.exists` and `config.error` are gone. Each issue has a `kind`
  (`invalid_json`, `unknown_setting`, `invalid_value`, …), the `file`, the `key`, `line` and `column` for invalid JSON,
  a sentence that says what the value has to be, and `fix`, the `config unset` command that removes it. A profile lock
  or an environment variable the settings refuse is reported in `settings.error`. A CLI started from an older template
  copies `src/commands/doctor.ts`.
- **The skeleton runs on cli-core 0.423.0.** `config set` and `unset` no longer list `default_profile`,
  `analysis_provider`, `analysis_model` or `analysis_base_url`; analysis is set with `models.analysis.*`. A file that
  still has one of them is refused with the `config unset` that removes it.
- **`pnpm docs:check` checks the user pages for internal ids, correction marks and struck-out text.** It now loads
  `scripts/docs-rules.ts`, which names `README.md`, `SECURITY.md` and `docs/*.md` as user pages. A page that carries
  a journal id fails the check until the id is removed.
- **The spell check covers `SECURITY.md` and imports only the shared word list.** `cspell.json` no longer imports the
  British English and Russian dictionaries again, and skips the generated `docs/commands.md` as tg and max do.
- **The coverage floor holds for each file too: every file in `src/` keeps at least half of its lines covered.**
  Each excluded file now says why it is excluded.
- **Only `src/mcp.ts` may import the MCP SDK.** `biome.json` refuses `@modelcontextprotocol/*` anywhere else in
  `src/`, so commands and services do not learn the protocol.
- **`bin/release` takes the next free version when npm already has the one in `package.json`, or a higher one.** It
  used to stop and ask for a new pull request. Now it raises the number (after `x.y.0` the next minor, else the next
  patch), lands that through its own pull request once the checks pass, and publishes it, as tg, max and memo do. A
  pre-release version is still chosen by hand. A CLI made from the template gets this with `upgrade`.

### Fixed

- **`<profile> mcp` stops when the stop comes before its server is up.** A stop that arrived while the server was
  still loading was lost, and the command served until it was killed. A command result that is not an object, such
  as a list, now reaches the agent as `{ "result": … }`, because MCP accepts only an object as a tool's structured
  result. A CLI made from an older template takes both from `src/mcp.ts`.
- **The missing-profile contract tests the missing profile.** It ran `mcp --json`, which is refused for `--json`
  before the profile is read. It now runs `mcp`. A CLI made from an older template changes the case's `args` in
  `contracts/plan.json` the same way.
- **The package no longer ships `kit/README.md` and the kit's `tsconfig` files.** npm reads a name in `files` with no
  leading slash as a match in every folder; the three root files are now anchored with `/`. `pnpm package:check`
  fails when `npm pack` would ship a path that `files` does not name.
- **The monthly run starts at 03:02 UTC, inside the window the handbook gives.** The last step `new` prints asks for
  a free minute in that window; it spoke of a day and of a placeholder CI rejects, and no check rejects one.
- **The 0.1.4 notes cite a handbook rule and a lint rule that no published cli-base has.** The run-log rule and
  cli-base's `missing-run-log` lint rule are only on cli-base's main branch. They are in no release up to 0.55.1, so
  nothing reports a CLI without `runs` until a cli-base release ships them. The 0.1.4 section stays as it was released.
- **The README introduces the skeleton in full:** profiles, settings and permissions, limits, security, and what to do
  when it does not work.
- **The Reference CLIs page says how a new CLI's records join search.** A CLI with a provider of its own registers it
  with cli-core's `registerProvider`; until it does, search lists its accounts as skipped. The page said that cli-core
  had no provider registry, and that search would read such records as messages.

## 0.1.4 — 25.10.2026

### Added

- **The run log can be read: `runs list`, `runs show` and `runs path`** (WC-LIFE-15). A failed command was already
  kept as a run by cli-core's `run`, but nothing in the CLI could show it. `src/program.ts` now registers cli-core's
  `runsCommand`. A CLI started from an older template adds the same line; cli-base's `missing-run-log` lint rule
  reports the CLIs that have not.
- **`new --category messenger` writes `messenger: true` into the CLI's identity.** Every other category keeps the
  template's `messenger: false`. The Reference CLIs page says which to set.

### Changed — may break callers

- **The skeleton runs on cli-core 0.422.0 and says `messenger: false` in `src/identity.ts`.** The shared help,
  `commands`, `config` and the MCP tools no longer speak of chats and messages: `--help-all`'s profile example is
  `clidev personal doctor`, `--brief` and `--full` describe found items and their author, and `config set` and
  `unset` no longer list `sender_colors`. cli-base stays on 0.53, because cli-core 0.422.0 accepts only cli-base 0.53.
  A CLI that upgrades sets the field in its own `src/identity.ts` and refreshes its contract snapshots once.

## 0.1.3 — 25.10.2026

### Added

- **`new` writes the content languages into the CLI's identity.** The `--content-lang` codes go into
  `contentLanguages` in `src/identity.ts`, so the CLI's first run ticks them in advance in the search-language question.
  `docs/dev/DESIGN.md` still records them with the speech-model order.
- **`scripts/audit.sh` reads `config/parity-groups.json` when the repository has one.** That file replaces
  cli-base's parity groups for the audit. The template uses it to compare itself with the published CLIs.
- **The release skill ends with a fresh-agent audit.** Before the version is raised, a new subagent audits the
  repository against the handbook alone, with the prompt in `docs/dev/skills/release/fresh-audit.md`, and its report
  goes into the release pull request.

### Changed — may break callers

- **The skeleton runs on cli-core 0.421.0 and cli-base 0.53.0.** A new CLI gets cli-core's changes since 0.412.0,
  including the `contentLanguages` field on its identity. cli-base stays on 0.53, because cli-core 0.421.0 accepts
  only cli-base 0.53.

### Fixed

- **`new`'s next steps run in Windows PowerShell 5.1.** It printed `cd <name> && pnpm install && pnpm ci:quick`, and
  PowerShell 5.1 has no `&&`. Each step is now on its own line.
- **A CLI's files keep LF line endings on Windows.** A new template-owned `.gitattributes` (`* text=auto eol=lf`)
  stops git from checking files out with CRLF, which Biome's format check rejects.

### Security

- **markdownlint-cli2's markdown-it, katex and smol-toml move past their advisories.** `pnpm-workspace.yaml` raises
  them to markdown-it 15.0.3, katex 0.18.2 and smol-toml 1.9.1 while markdownlint-cli2 stays at the shared version.

## 0.1.2 — 25.10.2026

### Changed — may break callers

- **The template's placeholder is `clidev`, not `app`.** Readers took `app` for a real command. The template's files
  now say `clidev`, `clidev-cli`, `@wirecat/clidev-cli` and `WireCatLabs/clidev-cli`, and `new` replaces them with
  your CLI's names as before. `clidev` is not cli-base's `cli-dev` tool, which `new` leaves alone. A CLI made from
  0.1.0 or 0.1.1 upgrades cleanly: `upgrade` renames each template version with its own placeholders.

### Fixed

- **A CLI made by `new` has its command.** Its `package.json` had `"bin": {}`, so `npm install -g` installed nothing to
  run. `new` now writes `"bin": { "<command>": "dist/bin/<command>.js" }`.

## 0.1.1 — 25.10.2026

### Fixed

- **`npx @wirecat/cli-template new` works.** It stopped with `template.json lists ".gitignore", but the package has
  no such file`, because npm renames `.gitignore` when it installs a package. The package now ships the file under
  another name, and `new` and `upgrade` write it as `.gitignore`.
- **`new` and `upgrade` work on Windows.** `new` now marks `bin/release` and the other scripts as executable in
  git, so a CLI made on Windows can still run them on Linux and macOS. `upgrade` no longer reads every file as
  edited when git checked it out with Windows line endings, and it downloads the earlier template version without
  needing a shell for `npm`.

## 0.1.0 — 25.10.2026

### Added

- **A working skeleton for a new WireCat CLI.** The shared root commands `commands`, `doctor`, `skill`, `mcp` and
  `upgrade`, and `config`, on cli-base and cli-core. Every example names its profile; the MCP server offers every
  command, writes included, and the profile's permissions decide what runs.
- **The checks of the WireCat standards, from the first commit.** CI runs lint, the type check, tests with coverage,
  the command lint and audit, the contracts, the test matrix, the docs checks and the changelog guard.
- **`npx @wirecat/cli-template new` and `upgrade`.** `new` copies the template into a new folder, renames it, asks
  the seven design questions (or takes them as flags) and prints the four steps that need a person. `upgrade` brings
  later template changes into a CLI made from it, file by file: apply, replace, skip or diff.
- **A design interview for the agent that builds the new CLI**, and a page that names the CLI to learn from for each
  kind of tool.
