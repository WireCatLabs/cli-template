import { memoryKeyring } from "@wirecat/cli-base"
import { expect, it } from "vitest"
import { IDENTITY, SERVICE } from "../identity.js"
import { FAKE_TOKEN } from "../testing/fake-comments.js"
import { runCli } from "../testing/harness.js"

it("account remove asks what happens to the data, plans with --dry-run, then forgets the token", async () => {
  const keyring = memoryKeyring()
  const token = () => keyring.get(IDENTITY.appName, "token:personal")
  const run = (argv: string[], stdin?: string) =>
    runCli(["personal", ...argv, "--json"], { keyring, ...(stdin ? { stdin } : {}) })
  expect((await run(["session", "start"], FAKE_TOKEN)).code).toBe(0)

  const unchosen = await run(["account", "remove", "--yes"])
  expect(unchosen.json()).toMatchObject({ error: { code: "validation_error", reason: "account-remove.no-choice" } })

  const dry = await run(["account", "remove", "--keep-data", "--dry-run"])
  expect(dry.code, dry.err).toBe(0)
  expect(dry.json().item).toMatchObject({ dry_run: true })
  expect(token()).toBe(FAKE_TOKEN)

  const kept = await run(["account", "remove", "--keep-data", "--yes"])
  expect(kept.code, kept.err).toBe(0)
  expect(kept.json().item).toMatchObject({
    profile: "personal",
    data: "kept",
    revoked: null,
    removed: expect.arrayContaining([{ kind: "sign_in", target: `the ${SERVICE} token of personal` }]),
  })
  expect(token()).toBeNull()
  expect((await run(["session", "status"])).json().item).toMatchObject({ state: "missing" })

  expect((await run(["session", "start"], FAKE_TOKEN)).code).toBe(0)
  const deleted = await run(["account", "remove", "--delete-data", "--yes"])
  expect(deleted.code, deleted.err).toBe(0)
  expect(deleted.json().item).toMatchObject({ data: "deleted", revoked: null })
  expect(token()).toBeNull()
})

it("account remove forgets a profile that already signed out, with no sign-in to name", async () => {
  const keyring = memoryKeyring()
  const run = (argv: string[], stdin?: string) =>
    runCli(["personal", ...argv, "--json"], { keyring, ...(stdin ? { stdin } : {}) })
  expect((await run(["session", "start"], FAKE_TOKEN)).code).toBe(0)
  expect((await run(["session", "end"])).code).toBe(0)

  const removed = await run(["account", "remove", "--keep-data", "--yes"])
  expect(removed.code, removed.err).toBe(0)
  const item = removed.json().item as { removed: unknown[] }
  expect(item).toMatchObject({ profile: "personal", data: "kept" })
  expect(item.removed).not.toContainEqual(expect.objectContaining({ kind: "sign_in" }))
})
