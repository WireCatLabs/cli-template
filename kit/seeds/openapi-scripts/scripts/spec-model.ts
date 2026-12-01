import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import {
  type ApiModel,
  adaptOpenApi,
  mergeOpenApi,
  patchSpec,
  type SpecPatch,
  upgradeToOpenApi3,
} from "@wirecat/cli-base/codegen"
import { parse } from "yaml"

interface Provenance {
  sources: { name: string; url: string; file: string; sha256: string }[]
}

// JSON first: it is the common case and much faster to read than YAML, which also reads JSON.
export const parseSpec = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return parse(text)
  }
}

// SAMPLE: corrections to the service's document, each with the reason from its documentation or a captured answer.
const PATCHES: SpecPatch[] = []

const HTTP_METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"]
// SAMPLE: the HTTP methods the CLI offers; a read-only CLI writes ["get"]. API_COVERAGE.md counts what is left out.
const METHODS: readonly string[] = HTTP_METHODS
// SAMPLE: request body types the generator cannot read, such as GitHub's text/plain POST /markdown/raw. An operation
// whose body takes only these is left out and named in API_COVERAGE.md.
const SKIP_CONTENT_TYPES: readonly string[] = []

type Node = Record<string, unknown>

export const keptOperations = (
  document: Node,
  methods: readonly string[] = METHODS,
  skipContentTypes: readonly string[] = SKIP_CONTENT_TYPES,
): { document: Node; notes: string[] } => {
  let other = 0
  const skipped: string[] = []
  const bodyTypes = (operation: Node) => Object.keys(((operation.requestBody as Node)?.content as Node) ?? {})
  const paths = Object.entries((document.paths ?? {}) as Record<string, Node>).flatMap(([path, item]) => {
    const kept = Object.entries(item).filter(([key, operation]) => {
      if (!HTTP_METHODS.includes(key)) return true
      if (!methods.includes(key)) {
        other += 1
        return false
      }
      const types = bodyTypes(operation as Node)
      if (types.length && types.every((type) => skipContentTypes.includes(type))) {
        skipped.push(`${key.toUpperCase()} ${path} (${types.join(", ")})`)
        return false
      }
      return true
    })
    const isMethod = ([key]: [string, unknown]) => HTTP_METHODS.includes(key)
    // A path item that had no operation stays, so the generator still stops on it.
    const emptied = Object.entries(item).some(isMethod) && !kept.some(isMethod)
    return emptied ? [] : [[path, Object.fromEntries(kept)]]
  })
  return {
    document: { ...document, paths: Object.fromEntries(paths) },
    notes: [
      ...(other ? [`left out ${other} operations whose method is not ${methods.join(", ")}`] : []),
      ...skipped.map((operation) => `left out ${operation}: a request body type in SKIP_CONTENT_TYPES`),
    ],
  }
}

/**
 * The documents as committed, checked against provenance.json, a Swagger one upgraded to OpenAPI 3, joined when there
 * are several, then corrected.
 */
export const specModel = async (root: string): Promise<{ model: ApiModel; notes: string[] }> => {
  const dir = join(root, "spec/clidev")
  const provenance = JSON.parse(readFileSync(join(dir, "provenance.json"), "utf8")) as Provenance
  const sources = await Promise.all(
    provenance.sources.map(async (source) => {
      const text = readFileSync(join(dir, source.file), "utf8")
      if (createHash("sha256").update(text).digest("hex") !== source.sha256)
        throw new Error(`spec/clidev/${source.file} does not match provenance.json; run pnpm spec:sync`)
      const document = parseSpec(text) as { openapi?: unknown }
      return {
        name: source.name,
        url: source.url,
        document: document.openapi ? document : await upgradeToOpenApi3(document),
      }
    }),
  )
  const [only] = sources
  const merged =
    sources.length === 1 && only
      ? { document: only.document, notes: [] as string[] }
      : (() => {
          const { document, report } = mergeOpenApi(sources, { title: "clidev", version: "1" })
          return { document, notes: [...report.merged, ...report.renamed].map((line) => `merged: ${line}`) }
        })()
  const { document, applied } = patchSpec(merged.document, { patches: PATCHES })
  const kept = keptOperations(document as Node)
  const model = adaptOpenApi(kept.document, {
    sourceUrl: provenance.sources.map((source) => source.url).join(" "),
    sourceRevision: provenance.sources.map((source) => source.sha256).join(" "),
  })
  return {
    model,
    notes: [...merged.notes, ...applied.map(({ pointer, reason }) => `patched ${pointer}: ${reason}`), ...kept.notes],
  }
}
