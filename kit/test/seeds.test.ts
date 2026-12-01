import { readFileSync } from "node:fs"
import { join } from "node:path"
import { type ApiModel, generate, manifestGenerator } from "@wirecat/cli-base/codegen"
import { describe, expect, it } from "vitest"
import { withoutApiSignIn } from "../src/new.js"

const seeds = join(import.meta.dirname, "../seeds")

type SpecModel = (root: string) => Promise<{ model: ApiModel; notes: string[] }>

const modelOf = async (scripts: string, kind: string) => {
  const { specModel } = (await import(join(seeds, scripts, "scripts/spec-model.ts"))) as { specModel: SpecModel }
  return (await specModel(join(seeds, kind))).model
}

// Each kind's spec model, run on its own sample as a CLI made with that --spec runs it, before any CLI exists.
describe("the --spec seeds", () => {
  it.each([
    ["openapi", "openapi-scripts", "https://comments.example.invalid/v1", "/comments/{comment_id}"],
    ["swagger", "openapi-scripts", "https://comments.example.invalid/v1", "/comments/{comment_id}"],
    ["discovery", "discovery", "https://comments.example.invalid/", "/v1/comments/{commentId}"],
  ])("%s: one server, five commands named from the paths, a delete key", async (kind, scripts, server, path) => {
    const model = await modelOf(scripts, kind)
    const [manifest] = generate(model, [manifestGenerator({ path: "manifest.ts" })], {
      banner: ["test"],
      names: { fromPath: true },
      permissions: { group: "comments" },
    })

    expect(model.servers?.map((one) => one.url)).toEqual([server])
    expect(model.operations.map((one) => one.binding.kind === "http" && one.binding.path)).toContain(path)
    for (const command of ["comments-list", "comments-get", "comments-create", "comments-update", "comments-delete"])
      expect(manifest?.content).toContain(`"command": "${command}"`)
    expect(manifest?.content).toContain('"key": "comments.delete"')
  })
})

it("graphql: the endpoint as its one server, one command per root field, a delete key, a key in a header", async () => {
  const model = await modelOf("graphql", "graphql")
  const [manifest] = generate(model, [manifestGenerator({ path: "manifest.ts" })], {
    banner: ["test"],
    names: { fromPath: true },
    permissions: { group: "comments" },
    auth: {
      securitySchemes: { key: { type: "apiKey", in: "header", name: "Authorization" } },
      security: [{ key: [] }],
      reason: "test",
    },
  })

  expect(model.servers?.map((one) => one.url)).toEqual(["https://comments.example.invalid/graphql"])
  for (const command of ["comments", "comment", "comment-create", "comment-delete"])
    expect(manifest?.content).toContain(`"command": "${command}"`)
  expect(manifest?.content).toContain('"key": "comments.delete"')
  expect(readFileSync(join(seeds, "graphql/scripts/generate.ts"), "utf8")).toContain(
    'securitySchemes: { key: { type: "apiKey", in: "header", name: "Authorization" } }',
  )
})

it("openapi: keeps only the methods asked for, and leaves out a body the generator cannot read, saying so", async () => {
  type Kept = (
    document: Record<string, unknown>,
    methods?: readonly string[],
    skip?: readonly string[],
  ) => { document: { paths: Record<string, Record<string, unknown>> }; notes: string[] }
  const { keptOperations } = (await import(join(seeds, "openapi-scripts/scripts/spec-model.ts"))) as {
    keptOperations: Kept
  }
  const text = (type: string) => ({ requestBody: { content: { [type]: { schema: { type: "string" } } } } })
  const document = {
    openapi: "3.0.3",
    paths: {
      "/issues": { parameters: [{ name: "q", in: "query" }], get: {}, post: text("application/json") },
      "/markdown": { post: text("application/json") },
      "/markdown/raw": { post: text("text/plain") },
      "/ref": { $ref: "#/components/pathItems/x" },
    },
  }

  const reads = keptOperations(document, ["get"])
  expect(reads.document.paths).toEqual({
    "/issues": { parameters: [{ name: "q", in: "query" }], get: {} },
    "/ref": { $ref: "#/components/pathItems/x" },
  })
  expect(reads.notes).toEqual(["left out 3 operations whose method is not get"])

  const writes = keptOperations(document, ["get", "post"], ["text/plain"])
  expect(Object.keys(writes.document.paths)).toEqual(["/issues", "/markdown", "/ref"])
  expect(writes.notes).toEqual(["left out POST /markdown/raw (text/plain): a request body type in SKIP_CONTENT_TYPES"])

  expect(keptOperations(document).document).toEqual(document)
})

it("gives a CLI without sign-in an api group and a test fake with no token", () => {
  const seed = (path: string) => readFileSync(join(seeds, "shared", path), "utf8")
  const api = withoutApiSignIn("src/commands/api.ts", seed("src/commands/api.ts"))
  const test = withoutApiSignIn("src/api.test.ts", seed("src/api.test.ts"))
  expect(api).not.toContain("tokenOf")
  expect(api).toContain('import { contextOf, PACE, type ServiceEnvironment } from "../context.js"')
  expect(test).not.toContain("FAKE_TOKEN")
  expect(withoutApiSignIn("src/config.ts", "as it was")).toBe("as it was")
  expect(() => withoutApiSignIn("src/commands/api.ts", "")).toThrow("src/commands/api.ts: no token to take out")
})

it("takes the key out of a GraphQL CLI without sign-in: the fake's header and the generator's auth", () => {
  const seed = (path: string) => readFileSync(join(seeds, "graphql", path), "utf8")
  const test = withoutApiSignIn("src/api.test.ts", seed("src/api.test.ts"))
  const generator = withoutApiSignIn("scripts/generate.ts", seed("scripts/generate.ts"))
  expect(test).not.toContain("FAKE_TOKEN")
  expect(generator).not.toContain("auth:")
  expect(generator).toContain("pagination: true,\n  },")
})
