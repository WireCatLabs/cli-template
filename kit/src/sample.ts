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
const MARKER = /<!-- cli-template:sample:(start|end) -->/g
const SAMPLE_BLOCK = /(?:\r?\n)*<!-- cli-template:sample:start -->[\s\S]*?<!-- cli-template:sample:end -->(?:\r?\n)*/g

export const hasSampleBlocks = (text: string): boolean => text.includes(START) || text.includes(END)

export const inSample = (path: string): boolean =>
  SAMPLE.some((entry) => (entry.endsWith("/") ? path.startsWith(entry) : path === entry))

export const withoutMount = (text: string): string => MOUNT.reduce((rest, line) => rest.replace(line, ""), text)

// A lone marker would make the block reach into the next block's text, or to the end of the page.
export const withoutSampleDocs = (text: string, page = "the page"): string => {
  const markers = [...text.matchAll(MARKER)].map(([, kind]) => kind)
  if (markers.some((kind, index) => kind !== (index % 2 ? "end" : "start")) || markers.length % 2) {
    throw new Error(`${page}: every ${START} needs its own ${END} after it; fix the markers, then run again`)
  }
  return text.replace(SAMPLE_BLOCK, (block, offset: number) => {
    if (offset === 0) return ""
    return offset + block.length === text.length ? "\n" : "\n\n"
  })
}
