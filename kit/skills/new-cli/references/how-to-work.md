<!-- cspell:words worktrees -->

# How to work, report, the starting prompt

Read before the first agent starts, and when you brief one.

## How to work

- One worktree per repository off `origin/main` (for the new CLI, off its first commit, `<name>-cli-wt-<slice>`);
  never `git stash` (worktrees share it); push once per slice when the
  local checks pass; re-run only failed CI jobs.
- **At most two builder agents per repository, each with its own files**, written in `plan.md` before they start
  (one owns `src/commands/` and its tests, the other the source and its fake, for example). Two agents writing the
  same file overwrite each other: notion-cli ended up with two fakes that way. The reviewer is a third agent and only
  reads.
- **One fresh agent per pull request.** Re-task an agent by message only for a follow-up in the same files. Each
  builder keeps a `HANDOFF.md` in its scratch folder (what is done, what is uncommitted, the next command), so a new
  agent can take over.
- Heavy commands one at a time, through `/home/leemour/.claude/bin/heavy <command>` (it takes the machine-wide lock,
  shows the queue and writes the exit code to the log it names; read that log, not a background task file).
- Edit files with the Edit or Write tool, never with `python3 - <<EOF`, `sed -i` or `perl -pi` rewrites. Never
  `rm -rf` (least of all with a glob); make a new temp folder instead. Both can trip a safety prompt that holds the
  agent until someone answers, even in bypass mode.
- Wait for CI with `/home/leemour/.claude/bin/wait-checks <repo>#<pr>` in the foreground. Foreground `sleep` is
  blocked: use `timeout 280 sh -c 'until <check>; do sleep 5; done'`. `gh pr view` has no `isInMergeQueue`; use
  `gh api graphql` with `mergeQueueEntry`. Quote globs for zsh: `--include='*.ts'`.
- Never delete: list it in `CLEANUP.md`. Never kill a process by name.
- Plans, research and the journal stay private; the public repository gets synthetic data only.

## Report

At the end of each slice and at the end: the pull requests and their state, the slice's checks and their output,
`cli-dev ready`'s rows, the review findings and what was done with each, the decisions you made, and the `NEED-n`
questions left for the owner.

## The prompt that starts this skill

Copy it, fill in the brackets, and give it to an agent:

```text
Use the new-cli skill to build a WireCat CLI for <service>.
Category: <meetings | messenger | mail | calendar | files | crm | notes | other:<what>>.
What it must do first: <the first useful slice, in one sentence>.
Design answers I already have: content languages <…>; sign-in <…>; what the service offers <…>;
API description <openapi | swagger | discovery | none>; filters <…>; never store <…>; untrusted text <…>.
Accounts to test on: <a test account, or "ask me before any live run">.
Go on alone after the plan: <yes | no, show me the plan first>.
```
