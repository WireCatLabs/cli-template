---
name: new-cli
description: Build a new WireCat CLI for a service, from research to the first release, to the WireCat standards and in line with its category. Starts from cli-template, generates the api group from the API description, shared code in cli-core first, a fresh review of every slice. Use when asked to make, start or add a CLI for a service, «сделай CLI для …», «новый CLI», «подключить сервис».
---

<!-- cspell:words worktrees -->

# New WireCat CLI

You lead the work on a new CLI for one service. The rules are not here: they live in the
[WireCat CLI standards](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/README.md) and win over this
skill. This skill is the order of work and the checks between the steps. The checklist the result must pass is
[New CLI](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/new-cli.md); read it whole before step 1.

The goal is a CLI that a user cannot tell apart from the other WireCat CLIs: the same commands, the same answers, the
same errors, the same store. A difference needs a reason the service forces, written down.

The order: **category → spec → generate → source → ready**. Read a reference below when its step comes:

- [references/design.md](references/design.md): the category, the research and `plan.md` (steps 1 and 2).
- [references/generate.md](references/generate.md): `new` from a config or from flags (step 4).
- [references/openapi.md](references/openapi.md): the service publishes OpenAPI, Swagger or Google Discovery (step 4).
- [references/slices.md](references/slices.md): what every slice keeps (step 5).
- [references/sources.md](references/sources.md): the CLI syncs documents or CRM records into the store (step 5).
- [references/sign-in.md](references/sign-in.md): `session start` with a token or in the browser (step 5).
- [references/review-brief.md](references/review-brief.md): the brief for the reviewer of each slice (step 6).
- [references/release.md](references/release.md): the first release and the live check (step 7).
- [references/how-to-work.md](references/how-to-work.md): worktrees, agents, CI, the report, the starting prompt.

## Inputs

The prompt that starts you gives: the service, the category, and the owner's answers to the
[design questions](https://github.com/WireCatLabs/cli-template/blob/main/docs/dev/skills/design-interview/SKILL.md)
it already has. An answer it lacks is asked (step 2), never guessed. The account the CLI runs against is the owner's
choice: never pick a profile, and never run the CLI on a real account without the owner's yes for that run.

## 1–2. Category, research, design

Find the category's reference CLI and mirror its command tree; look for every helper in cli-core and cli-base first;
research the service with a source for each fact; write `research.md` and `plan.md` in the private plans folder
(`cli-private/plans/<YYYY-MM-DD>-<cli>/`): the command tree, the store writers, **the cli-core gap list**, the
slices and the owner's decisions. What each holds: [references/design.md](references/design.md). Show the owner the
plan and the gap list before step 3 when the prompt does not say to go on alone.

## 3. Shared code first

For each item on the gap list: a pull request in cli-core or cli-base, with tests, merged, and released when the CLI
needs it on npm (batch with what is already merged; announce as cli-core's
[COORDINATION.md](https://github.com/WireCatLabs/cli-core/blob/main/docs/dev/COORDINATION.md) says). The CLI pins the
exact version. A gap found later in the build goes the same way: stop, fix it in the shared package, then go on.
A merged change the CLI needs → release the package now (a patch), as its release captain, also at night. Never work
around it in the CLI: on 2026-12-01 a CLI dropped a flag and added lint overrides for 3.5 hours while the cli-base
change it needed waited for a release.
Bump the CLI to the latest cli-core and cli-base as its first commit; `pnpm deps:check` must pass.

## 4. Spec and generate

`npx @wirecat/cli-template new` makes the repository, from a `wirecat.config.ts` when the service publishes an API
description, or from flags: [references/generate.md](references/generate.md). Run the steps it prints, hand the owner
the scripts it names, and commit once on `main`; every agent works in its own worktree from then on.

## 5. Source and slices

Documents and CRM records go through cli-core's shared commands, sign-in is cli-core's, and every slice keeps the
rules in [references/slices.md](references/slices.md): requests, paging, answers like the reference CLI's, secrets,
strict fakes, untrusted text, the agent skill's size and order, an unofficial API's extra rules.

## 6. Review every slice

Before a slice merges, a **fresh agent** reviews it with the brief in
[references/review-brief.md](references/review-brief.md). It gets the code and the plan, never your conclusions, and
checks each claim of the builder's report against the code. Fix the findings or write why not in the pull request.
`cli-dev audit` with the parity groups runs in CI; read its output, do not only wait for green.

## 7. Ready

`pnpm exec cli-dev ready` runs the CLI's checks in the order of
[Done when](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/new-cli.md#done-when) and says for each
whether it is verified, with the evidence, and the one next step. `--json` gives the same to an agent. Work down its
list until every row is verified; the live check is the owner's ([references/release.md](references/release.md)).
Then: the first release, the CLI's entry in WireCat Desktop's catalog (a pull request in wirecat-desktop, as other
CLIs were added), its page on wirecat.dev (the `wirecat-docs` skill) and its provider in cli-core's registry if
cli-core does not seed it.

## How to work

Worktrees, builder agents and their files, heavy commands, waiting for CI, the report and the prompt that starts this
skill: [references/how-to-work.md](references/how-to-work.md). Read it before the first agent starts.
