/** The template's sample: the files `remove-sample` deletes, and `new` leaves out when a config replaces it. */
const SAMPLE = [
  "src/sample/",
  "src/commands/comments.ts",
  "src/comments.test.ts",
  "src/records.test.ts",
  "src/testing/fake-comments.ts",
]
const MOUNT = [
  /^import \{ commentsCommand \} from "\.\/commands\/comments\.js"\r?\n/m,
  /^[ \t]*commentsCommand\(\),\r?\n/m,
]

export const SAMPLE_DOCS = ["AGENTS.md", "docs/dev/reference-clis.md"]
const START = "<!-- cli-template:sample:start -->"
const END = "<!-- cli-template:sample:end -->"
// A marker counts only on a line of its own, so a page can quote one in backticks.
const MARKER = /^<!-- cli-template:sample:(start|end) -->\r?$/gm
const BLOCK = String.raw`^<!-- cli-template:sample:start -->\r?$[\s\S]*?^<!-- cli-template:sample:end -->\r?$(?:\r?\n)*`
// Blocks next to each other are cut as one run, so the page keeps a single blank line where they stood.
const SAMPLE_BLOCKS = new RegExp(String.raw`(?:\r?\n)*(?:${BLOCK})+`, "gm")

export const hasSampleBlocks = (text: string): boolean => [...text.matchAll(MARKER)].length > 0

export const inSample = (path: string): boolean =>
  SAMPLE.some((entry) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry))

export const withoutMount = (text: string): string => MOUNT.reduce((rest, line) => rest.replace(line, ""), text)

// A lone marker would make the block reach into the next block's text, or to the end of the page.
export const withoutSampleDocs = (text: string, page = "the page"): string => {
  const markers = [...text.matchAll(MARKER)].map(([, kind]) => kind)
  if (markers.some((kind, index) => kind !== (index % 2 ? "end" : "start")) || markers.length % 2) {
    throw new Error(`${page}: every ${START} needs its own ${END} after it; fix the markers, then run again`)
  }
  const eol = text.includes("\r\n") ? "\r\n" : "\n"
  return text.replace(SAMPLE_BLOCKS, (blocks, offset: number) => {
    if (offset === 0) return ""
    return offset + blocks.length === text.length ? eol : eol + eol
  })
}
