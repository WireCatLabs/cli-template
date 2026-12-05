# Spec and generate

Step 4 of the new-cli skill: making the repository with `npx @wirecat/cli-template new`.

A service with an OpenAPI or Swagger description at an https URL starts from one file, `wirecat.config.ts`: the names
(command, package, environment prefix, service, owner), the description's URL, the sign-in preset, the category and,
for a CRM, the source manifest
([cli-core CRM.md](https://github.com/WireCatLabs/cli-core/blob/main/docs/dev/CRM.md)). Write it in an empty folder,
then:

```sh
npx @wirecat/cli-template new --from-config wirecat.config.ts <the other answers>
```

The config sets the command, package, owner, category, sign-in and API description; the other answers are the flags
below, or are asked. The CLI keeps the config and gets `pnpm source:check`. Name `auth.verify`, the call that
answers whose a token is, before `new`: it writes the session and the CRM files only for what the config holds then,
and a CRM source needs the token preset with `verify`. Afterwards `pnpm generate` reads the values of `auth.verify`,
`source` and `hooks` again; change the names, the URL or the sign-in preset in the CLI's own files. For a CRM,
work in a loop: read the API's answers in `docs/dev/API_COVERAGE.md` and `src/generated/`, change `source`,
`pnpm generate && pnpm source:check`, and the contract tests; `src/commands/crm.ts` already mounts the CRM commands.
`new` lists what the config holds that it does not build from yet; wire those by hand until it does. When generation
stops, the
[api-to-cli skill](https://github.com/WireCatLabs/cli-template/blob/main/SKILL.md#3-when-generation-stops)
says what to change.

Without a config, every flag takes only the values listed; a flag left out is asked in a terminal, and is an error
without one:

```sh
npx @wirecat/cli-template new <name>-cli --command <word> --package @wirecat/<name>-cli --owner WireCatLabs \
  --category messenger|mail|notes|files|meetings|calendar|crm|tracker|code|content|other:<what> \
  --content-lang <ISO 639-1 codes, comma-separated> \
  --sign-in oauth|token|session|none \
  --api official-client|official-docs|unofficial \
  --spec openapi|swagger|discovery|graphql|wp-json|none \
  --filters time,person,container,text,status \
  --never-store tokens,codes,secret-links,content \
  --untrusted messages,records,issues,posts,invitations,transcripts,files,links,names|none
```

`--api` is what the service offers; `--spec` is the API description `new` builds the `api` group from. With a spec,
run the steps `new` prints (they regenerate the contracts), then follow [references/openapi.md](openapi.md):
replace the sample spec with the service's, fill the overrides, and generate. Fix a name clash `new` warns about
before the first commit.

`new` also prints the owner's steps: `bin/setup-github`, the live check, `bin/release --first` and the entries for
cli-base, cli-core and cli-docs. Hand the owner each script's absolute path; write no script of your own for them.
CI's `repo-setup` fails until `bin/setup-github` has run; the tests still run beside it.

Commit once in the folder `new` made, `<name>-cli`, and leave it on `main` from then on: every agent works in its own
worktree, `<name>-cli-wt-<slice>`, from the first commit. `bin/setup-github` pushes `main` from any worktree, so the
owner's run does not wait for an agent's uncommitted work.

