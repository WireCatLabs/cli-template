<!-- cspell:words whatsapp gcal bitrix -->

# Category, research and design

Steps 1 and 2 of the new-cli skill: what to read before you design, and what the plan holds.

## 1. Category and neighbours

1. **The category** decides the reference CLI, the store writer and the contracts `cli-dev ready` expects. The
   reference for each, from [Reference CLIs](https://github.com/WireCatLabs/cli-template/blob/main/docs/dev/reference-clis.md):
   meetings → zoom-cli; messenger → whatsapp-cli, then tg-cli; mail → mail-cli; calendar → gcal-cli;
   files and documents → **ydisk-cli** for the wiring, drive-cli for the command tree, notion-cli for a
   source with a change feed;
   CRM → bitrix24-cli; notes → files-cli. Read its `README.md`, `docs/dev/DESIGN.md`, `commands --json`, the store
   writes and the sync. Write down the command tree you will mirror.
2. **What cli-core and cli-base export**: their `package.json` exports and the type declarations in `node_modules`
   (or on their `origin/main` when you need what is not released), and the
   [Kit surface](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/kit-surface.md). Every helper you are
   about to write is looked for here first.
3. **The service.** Official API docs (context7 or the vendor's pages): sign-in, scopes, rate limits, paging, error
   codes, retention, terms of use, and **its machine-readable API description** (OpenAPI, Swagger, Google Discovery)
   if it publishes one. With no official API: open the web app, capture the real answers it gets (in your own session,
   with the owner's yes), and note what breaks if the vendor changes it.
4. Write `research.md` in the private plans folder (`cli-private/plans/<YYYY-MM-DD>-<cli>/`, never the public repo):
   each fact with its link or captured answer, and what is still unknown. All research for this CLI goes there, one
   place.

Check: every provider name, method and error code you plan to use has a source
([WC-TEST-19](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/testing.md)).

## 2. Design

Run the design interview with the owner's answers from the prompt; ask only the missing ones, one at a time, as
multiple choice with your recommendation first. Then write `plan.md` beside `research.md` (that name: the review and
the next agent look for it):

- the command tree, mapped command by command to the reference CLI's; every extra or missing command has a reason;
- what goes to the store and through which cli-core writer (meetings, messages, documents, events, records);
- **the cli-core gap list**: everything the CLI needs that another provider could also use (a session kind, a
  cookie reader, a store writer, a search lane, a pacer). Each item goes to cli-core or cli-base first
  ([WC-ARCH-5](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/architecture.md)), never into the CLI;
- the slices, smallest useful one first: sign-in and `doctor` → the api group → list and show, live → sync into the
  store → search and MCP → the rest. Each slice is one pull request;
- which builder agent owns which files (see "How to work");
- the risks, and the decisions the owner must make (`NEED-n`, with options and your recommendation).

Show the owner the plan and the gap list before step 3 when the prompt does not say to go on alone.

