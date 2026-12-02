# Source and slices

Step 5 of the new-cli skill: what every slice keeps, whatever the service.

- **The source.** Documents and CRM records go through cli-core's shared commands and are proved by its contracts:
  [sources.md](sources.md). Other categories follow the reference CLI.
- Learn how a command reaches the service from the template's sample, and the domain from the reference CLI. Remove
  the sample once your commands cover every pattern it shows: `npx @wirecat/cli-template remove-sample`.
- Every request goes through cli-core's run and `hostFetch` with the hosts in `src/identity.ts` (add the spec's
  server there); every list pages the same way
  the reference CLI does; `--json` answers have the same envelope and field names as the reference CLI's for the same
  thing (a meeting is a meeting in zoom-cli and here).
- **Sign-in** is cli-core's, never a copy: [sign-in.md](sign-in.md).
- A secret (token, cookie, session) lives in the keyring through cli-core's token store; it is never an argument,
  never printed, never logged, never in the store.
- Tests against a strict fake that refuses what the real service refuses: `fakeApi` from the spec, or one built from
  captured answers; no real waits; no test reaches the network or the owner's store.
- Text that comes from other people is marked untrusted in every answer an agent reads.
- The agent skill `skills/<cli>/SKILL.md` stays under 6,144 bytes and keeps the template's order: what the tool is,
  the wcat line (`wcat search all` first, the CLI's own search as the fallback), the profile rule, the typical flow,
  boundaries, common mistakes and one line per file in `references/` saying when to read it
  ([WC-DOC-22](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/docs.md)).

**An unofficial API or a browser session** adds: read-only until the owner asks for writes; requests paced below
what a person in the browser does; one place that maps the service's answers, so a change breaks one file and one
contract test; the session's expiry detected and answered with `session.expired`, never a retry loop; the terms of
use and the risk stated on the CLI's README.
