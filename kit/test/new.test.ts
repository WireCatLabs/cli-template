import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { defineParityGroups } from "@wirecat/cli-base/standards/tables"
import { KINDS } from "@wirecat/cli-core"
import { afterAll, describe, expect, it } from "vitest"
import { INTERVIEW } from "../src/interview.js"
import {
  languageWarnings,
  monthlyTime,
  runNew,
  speechModels,
  taglineOf,
  takenMinutes,
  wirecatMonthlyTime,
  withContentLanguages,
  withSyncs,
} from "../src/new.js"
import { renamer, stripKit } from "../src/rename.js"
import { listTemplate, loadSource, renderTemplate } from "../src/source.js"
import { commitAll, fixture, io, NOTES_FLAGS, read, removeTempDirs, tempDir, V1 } from "./fixture.js"

afterAll(removeTempDirs)

const handbook = join(import.meta.dirname, "../../node_modules/@wirecat/cli-base/docs/standards")

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.name === ".git" ? [] : entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const makeNew = async (flags: Record<string, string>, name = "cal-cli") => {
  const cwd = tempDir("new")
  const source = await loadSource(fixture("0.1.0", V1))
  const out = await runNew(cwd, source, { name, flags }, io())
  return { cwd, dir: join(cwd, name), out }
}

describe("new", () => {
  it.each([
    ["messenger", "whatsapp-cli", "messenger"],
    ["mail", "mail-cli", "mail"],
    ["notes", "files-cli", "notes"],
    ["files", "notion-cli", "files and documents"],
    ["calendar", "gcal-cli", "calendar"],
    ["meetings", "zoom-cli", "meetings"],
    ["crm", "bitrix24-cli", "CRM (sales: deals, contacts, companies)"],
    ["other:issue tracker", "No reference CLI", "other: issue tracker"],
  ])("copies the template for the %s category", async (category, reference, label) => {
    const { dir, out } = await makeNew({ ...NOTES_FLAGS, category })

    expect(read(dir, "src/bin/cal.ts")).toContain('run({ app: WCCAL, command: "cal" })')
    expect(existsSync(join(dir, "kit"))).toBe(false)
    expect(existsSync(join(dir, ".git"))).toBe(true)
    expect(execFileSync("git", ["ls-files", "-s", "bin/release"], { cwd: dir, encoding: "utf8" })).toMatch(/^100755 /)
    for (const file of walk(dir).filter((path) => !path.endsWith("template.json"))) {
      expect(read(file, ""), file).not.toMatch(/(?<![A-Za-z0-9_])(app(?!: )|APP)(?![A-Za-z0-9])|kit\//)
    }
    expect(read(dir, "docs/index.md")).toBe(
      "# cal-cli\n\nInstall @example/cal-cli from example/cal-cli. An application for happy apps.\n",
    )
    expect(read(dir, "skills/cal-cli/SKILL.md")).toBe("---\nname: cal-cli\n---\n")
    expect(read(dir, "vitest.config.ts")).toBe('export default { include: ["src/**/*.test.ts"], exclude: [] }\n')
    expect(read(dir, "README.md")).toContain(
      "```sh\npnpm add -g @example/cal-cli   # or: npm install -g @example/cal-cli\ncal skill install",
    )
    expect(read(dir, "README.md")).not.toMatch(/Once it is on npm|pnpm build|node dist\/bin/)
    expect(read(dir, "AGENTS.md")).toContain(reference)
    expect(read(dir, "AGENTS.md")).toContain("Keep WCCAL_HOME out of logs.")
    expect(read(dir, "docs/dev/DESIGN.md")).toContain(`**Category:** ${label}\n`)
    expect(read(dir, "src/version.ts")).toBe('export const VERSION = "0.0.0"\n')
    expect(out).toContain(
      `1. After the first commit, run node ${join(dir, "bin/setup-github")}: it creates example/cal-cli`,
    )
    expect(out).toContain(`publish it from main with ${join(dir, "bin/release")} --first`)
  })

  it("prints each next step on its own line, which PowerShell 5.1 can run", async () => {
    const { out } = await makeNew(NOTES_FLAGS)

    expect(out).toContain(
      "\n  cd cal-cli\n  pnpm install\n  pnpm generate\n  node dist/bin/cal.js --help\n\nBefore the first commit:\n  pnpm bootstrap\n  git add -A\n",
    )
    expect(out).not.toContain("&&")
  })

  it("prints a WireCat CLI's entries for cli-base, cli-core and cli-docs, ready to paste", async () => {
    const { out } = await makeNew({ ...NOTES_FLAGS, package: "@wirecat/cal-cli", tagline: "Calendars offline" })
    const { hour, minute } = wirecatMonthlyTime("cal-cli", takenMinutes(read(handbook, "ci.md")))
    const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`

    expect(out).toContain("4. Join WireCat's shared lists")
    expect(out).toContain(`    | ${time} | cal-cli |\n`)
    expect(out).toContain(
      [
        "    {",
        '      command: "cal",',
        '      appName: "cal-cli",',
        '      envPrefix: "WCCAL",',
        '      package: "@wirecat/cal-cli",',
        '      does: "Calendars offline",',
        "    },",
      ].join("\n"),
    )
    const docs = out.slice(out.indexOf("cli-docs tools.json:\n") + "cli-docs tools.json:\n".length)
    expect(JSON.parse(docs)).toMatchObject({
      name: "cal",
      repo: "example/cal-cli",
      package: "@wirecat/cal-cli",
      lang: "en",
      summary: { en: "Calendars offline", ru: "TODO", es: "TODO" },
    })
  })

  it("says what a config's sync copies within the manifest's 40 characters, keeping the kinds read last", () => {
    const identity = '  tagline: "x",\n'
    expect(withSyncs(identity, ["organization", "person", "deal"])).toContain(
      'syncs: "your companies, people and deals"',
    )
    const tracker = ["team", "user", "state", "label", "project", "issue", "comment"]
    expect(withSyncs(identity, tracker)).toContain('syncs: "your projects, issues and comments"')
  })

  it("picks a WireCat CLI's monthly minute inside WC-CI-9's window, from the free ones", () => {
    const taken = takenMinutes("| UTC | Repository |\n|---|---|\n| 02:17 | cli-base |\n| 02:20 | notion-cli |\n")
    const times = ["a-cli", "b-cli", "c-cli", "d-cli"].map((repo) => wirecatMonthlyTime(repo, taken))

    for (const { hour, minute } of times) {
      expect(hour * 60 + minute).toBeGreaterThanOrEqual(2 * 60 + 17)
      expect(hour * 60 + minute).toBeLessThanOrEqual(3 * 60 + 20)
      expect(`${hour}:${minute}`).not.toMatch(/^(2:(16|17|18|19|20|21)|3:0)$/)
    }
    expect(wirecatMonthlyTime("notion-cli", taken)).toEqual({ hour: 2, minute: 20 })
    const every = Array.from({ length: 64 }, (_, i) => 137 + i)
    const full = new Map(every.map((slot) => [`0${Math.floor(slot / 60)}:${String(slot % 60).padStart(2, "0")}`, "x"]))
    expect(() => wirecatMonthlyTime("new-cli", full)).toThrow("no free monthly minute")
  })

  it("rewrites package.json for the new CLI and drops the copy tool", async () => {
    const { dir } = await makeNew(NOTES_FLAGS)
    const pkg = JSON.parse(read(dir, "package.json"))

    expect(pkg.name).toBe("@example/cal-cli")
    expect(pkg.version).toBe("0.0.0")
    expect(pkg.description).toBe("A new WireCat CLI, started from cli-template")
    expect(pkg.bin).toEqual({ cal: "dist/bin/cal.js", "wcat-cal": "dist/bin/cal.js" })
    expect(pkg.files).toEqual(["dist", "skills", "contracts/wirecat.json", "/README.md", "CHANGELOG.md", "LICENSE"])
    expect(pkg.scripts).toEqual({ build: "tsc --build", prepack: "pnpm build" })
    expect(pkg.repository.url).toBe("git+https://github.com/example/cal-cli.git")
  })

  it("names the MCP Registry server under wirecat.dev only for a @wirecat package", async () => {
    const { dir } = await makeNew({ ...NOTES_FLAGS, owner: "WireCatLabs" })
    const { dir: wirecat } = await makeNew({ ...NOTES_FLAGS, package: "@wirecat/cal-cli", owner: "WireCatLabs" })

    expect(JSON.parse(read(dir, "package.json")).mcpName).toBe("io.github.WireCatLabs/cal-cli")
    expect(JSON.parse(read(wirecat, "package.json")).mcpName).toBe("dev.wirecat/cal-cli")
  })

  it("records the version, template-owned hashes and seeds in template.json", async () => {
    const { dir } = await makeNew(NOTES_FLAGS)
    const manifest = JSON.parse(read(dir, "template.json"))

    expect(manifest).toMatchObject({
      template: "@wirecat/cli-template",
      version: "0.1.0",
      names: { name: "cal-cli", command: "cal", package: "@example/cal-cli", owner: "example" },
      seeds: ["src/", "README.md", "docs/", "skills/", "vitest.config.ts", "config/wirecat/"],
    })
    expect(Object.keys(manifest.files).sort()).toEqual([
      ".github/workflows/ci.yml",
      "AGENTS.md",
      "bin/release",
      "docs/meta.json",
    ])
  })

  it("without a terminal, lists every missing answer with its choices", async () => {
    const { command: _, "sign-in": __, ...flags } = NOTES_FLAGS
    const error = await makeNew(flags).catch((caught: Error) => caught.message)

    expect(error).toContain("--command:")
    expect(error).toContain("--sign-in: oauth, token, session, none, or other:<your answer>")
    expect(error).not.toContain("--owner")
  })

  it("rejects an answer outside the choices", async () => {
    await expect(makeNew({ ...NOTES_FLAGS, api: "magic" })).rejects.toThrow(/--api: "magic" is not one of the choices/)
    await expect(makeNew({ ...NOTES_FLAGS, untrusted: "links,none" })).rejects.toThrow(/cannot be combined/)
  })

  it("refuses a folder that already holds files", async () => {
    const cwd = tempDir("busy")
    const source = await loadSource(fixture("0.1.0", V1))
    await runNew(cwd, source, { name: "cal-cli", flags: NOTES_FLAGS }, io())

    await expect(runNew(cwd, source, { name: "cal-cli", flags: NOTES_FLAGS }, io())).rejects.toThrow(/not empty/)
  })

  it("asks the missing answers in a terminal, by number or typed", async () => {
    const cwd = tempDir("ask")
    const source = await loadSource(fixture("0.1.0", V1))
    const { category: _, filters: __, owner: ___, ...flags } = NOTES_FLAGS
    const terminal = io(["Example-Org", "", "99", "1", "2,6", "by location"], true)

    await runNew(cwd, source, { name: "cal-cli", flags }, terminal)

    const design = read(join(cwd, "cal-cli"), "docs/dev/DESIGN.md")
    expect(terminal.text()).toContain('"99" is not one of the choices')
    expect(design).toContain("**Category:** messenger")
    expect(design).toContain("**How people filter:** by person, other: by location")
    expect(JSON.parse(read(join(cwd, "cal-cli"), "template.json")).names.owner).toBe("Example-Org")
  })

  it("lists in the new-cli skill's generate reference exactly the values each flag takes", () => {
    const skill = readFileSync(join(import.meta.dirname, "../skills/new-cli/references/generate.md"), "utf8")
    for (const question of INTERVIEW) {
      if (!question.choices) continue
      const listed = skill.match(new RegExp(`--${question.flag} ([^\\s\\\\]+)`))?.[1] ?? ""
      const values = listed.split(/[|,]/).filter((value) => !value.startsWith("other:"))
      expect(values.sort(), question.flag).toEqual(question.choices.map((choice) => choice.value).sort())
    }
  })

  it("offers one category for each of cli-core's kinds, the tracker, code and content", () => {
    expect(INTERVIEW.find((question) => question.key === "category")?.choices).toHaveLength(
      new Set<string>([...KINDS, "tracker", "code"]).size + 1,
    )
  })

  it("offers the untrusted input of the category in the menu, and takes any choice as a flag", async () => {
    const cwd = tempDir("ask-untrusted")
    const source = await loadSource(fixture("0.1.0", V1))
    const { untrusted: _, ...flags } = NOTES_FLAGS
    const terminal = io(["", "1"], true)

    await runNew(cwd, source, { name: "cal-cli", flags: { ...flags, category: "crm" } }, terminal)

    expect(terminal.text()).toContain("1. deals, contacts and comments others entered")
    expect(terminal.text()).not.toContain("messages from other people")
    expect(read(join(cwd, "cal-cli"), "docs/dev/DESIGN.md")).toContain(
      "**Untrusted input:** deals, contacts and comments others entered",
    )
    await expect(makeNew({ ...NOTES_FLAGS, category: "crm", untrusted: "messages" })).resolves.toBeDefined()
  })

  it("derives the tagline from a description, cut on a word at 55 characters", () => {
    expect(taglineOf("a new tool.")).toBe("A new tool")
    const long = taglineOf("Contacts, deals and invoices from Acme, searchable offline with every other source")
    expect(long).toBe("Contacts, deals and invoices from Acme, searchable")
    expect(long.length).toBeLessThanOrEqual(55)
  })

  it("refuses a tagline longer than Desktop shows", async () => {
    await expect(makeNew({ ...NOTES_FLAGS, tagline: "x".repeat(56) })).rejects.toThrow(
      /--tagline: one line of at most 55/,
    )
  })

  it("without a terminal, lists the untrusted input of the category given", async () => {
    const { untrusted: _, ...flags } = NOTES_FLAGS
    const error = await makeNew({ ...flags, category: "calendar" }).catch((caught: Error) => caught.message)

    expect(error).toContain("--untrusted: invitations, files, links, names, none, or other:<your answer>")
  })

  it("puts the one-time first task into DESIGN.md, not into the template-owned AGENTS.md", async () => {
    const cwd = tempDir("first-task")

    await runNew(cwd, await loadSource(fixture("0.1.0", V1)), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    const design = read(join(cwd, "cal-cli"), "docs/dev/DESIGN.md")
    expect(design).toContain("## First task")
    expect(design).toContain("`skills/example-cal-cli/SKILL.md`")
    expect(read(join(cwd, "cal-cli"), "AGENTS.md")).not.toMatch(/first task/i)
  })

  it("stops when the package lacks a file template.json lists", async () => {
    const { "docs/meta.json": _, ...files } = V1
    const source = await loadSource(fixture("0.1.0", files))

    await expect(runNew(tempDir("gap"), source, { name: "x", flags: NOTES_FLAGS }, io())).rejects.toThrow(
      /lists "docs\/meta.json", but the package has no such file/,
    )
  })
})

describe("new from this repository", () => {
  const root = join(import.meta.dirname, "../..")
  const names = { name: "cal-cli", command: "cal", package: "@example/cal-cli", owner: "example" }
  const cliDevs = (text: string) => text.match(/cli-dev/g)?.length ?? 0

  it.each([
    ["openapi", "spec/cal/openapi.json"],
    ["swagger", "spec/cal/swagger.json"],
    ["discovery", "spec/cal/comments.json"],
  ])("--spec %s seeds the spec, its scripts and the api group", async (spec, document) => {
    const cwd = tempDir(`spec-${spec}`)

    const out = await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: { ...NOTES_FLAGS, spec } }, io())

    const dir = join(cwd, "cal-cli")
    for (const path of [document, "spec/cal/provenance.json", "scripts/sync-spec.ts", "scripts/spec-model.ts"])
      expect(existsSync(join(dir, path)), path).toBe(true)
    const sha256 = createHash("sha256")
      .update(readFileSync(join(dir, document)))
      .digest("hex")
    expect(read(dir, "spec/cal/provenance.json")).toContain(sha256)
    expect(read(dir, "scripts/generate.ts")).toContain("permissions:")
    expect(read(dir, "src/program.ts")).toContain("apiCommand(),")
    expect(read(dir, "src/config.ts")).toContain("commandPermissions(serviceApiPermissions(API))")
    expect(read(dir, "scripts/commands.ts")).toContain("...apiSkillFiles({")
    expect(read(dir, "src/run-scope.test.ts")).toContain("API.manifest.operations.map")
    expect(read(dir, "skills/example-cal-cli/SKILL.md")).toContain("[references/api.md](references/api.md)")
    const pkg = JSON.parse(read(dir, "package.json"))
    expect(pkg.scripts.generate).toMatch(/^node --experimental-strip-types scripts\/generate.ts && /)
    expect(pkg.scripts["generate:check"]).toContain("scripts/generate.ts --check && ")
    expect(Boolean(pkg.devDependencies["@scalar/openapi-upgrader"])).toBe(spec === "swagger")
    expect(pkg.scripts.bootstrap).toContain("cli-contract contracts/plan.json --update")
    expect(out).toContain("  pnpm bootstrap\n")
  })

  it("--spec none adds no api group", async () => {
    const cwd = tempDir("spec-none")

    const out = await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    expect(existsSync(join(cwd, "cal-cli/spec"))).toBe(false)
    expect(existsSync(join(cwd, "cal-cli/src/commands/api.ts"))).toBe(false)
    expect(out).not.toContain("cli-contract")
  })

  it("replaces every clidev placeholder", async () => {
    const cwd = tempDir("real")

    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: { ...NOTES_FLAGS, spec: "openapi" } }, io())

    const made = walk(join(cwd, "cal-cli")).filter((path) => !path.endsWith("template.json"))
    for (const file of made) expect(read(file, ""), file).not.toMatch(/clidev/i)
    expect(read(join(cwd, "cal-cli"), "SECURITY.md")).toContain(
      "https://github.com/example/cal-cli/security/advisories/new",
    )
    expect(read(join(cwd, "cal-cli"), "docs/security.md")).toContain(
      "https://github.com/example/cal-cli/blob/main/SECURITY.md",
    )
    expect(read(join(cwd, "cal-cli"), "README.md")).toContain("https://github.com/WireCatLabs/cli-template)")
    expect(read(join(cwd, "cal-cli"), "AGENTS.md")).toContain("https://github.com/WireCatLabs/cli-template)")
    expect(read(join(cwd, "cal-cli"), "config/parity-groups.json")).not.toContain("template")
  })

  const makeReal = async (flags: Record<string, string>) => {
    const cwd = tempDir("real")
    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags }, io())
    return join(cwd, "cal-cli")
  }
  const WIRECAT_FLAGS = { ...NOTES_FLAGS, package: "@wirecat/cal-cli", owner: "WireCatLabs" }

  it("lets cspell know every reference CLI new can name in AGENTS.md", async () => {
    const dir = await makeReal({ ...NOTES_FLAGS, category: "crm" })

    const { words } = JSON.parse(read(dir, "cspell.json"))
    expect(words).toEqual(expect.arrayContaining(["cal", "bitrix24-cli", "whatsapp-cli", "gcal-cli"]))
    expect(read(dir, "AGENTS.md")).toContain("bitrix24-cli")
  })

  it("lets cspell know the package's own words, which the README links", async () => {
    const cwd = tempDir("words")
    const flags = { ...NOTES_FLAGS, command: "lnkd", package: "@acmecorp/linkedin-cli", owner: "acmecorp" }
    await runNew(cwd, await loadSource(root), { name: "linkedin-cli", flags }, io())

    const { words } = JSON.parse(read(join(cwd, "linkedin-cli"), "cspell.json"))
    expect(words).toEqual(expect.arrayContaining(["lnkd", "linkedin", "acmecorp"]))
  })

  it("names an outside package's MCP server under its GitHub owner, not wirecat.dev", async () => {
    const outside = await makeReal(NOTES_FLAGS)
    const wirecat = await makeReal(WIRECAT_FLAGS)

    const server = JSON.parse(read(outside, "server.json"))
    expect(server).toMatchObject({
      name: "io.github.example/cal-cli",
      title: "cal",
      websiteUrl: "https://github.com/example/cal-cli#readme",
      repository: { url: "https://github.com/example/cal-cli" },
    })
    expect(read(outside, "server.json")).not.toMatch(/wirecat/i)
    expect(JSON.parse(read(outside, "package.json")).mcpName).toBe("io.github.example/cal-cli")
    expect(JSON.parse(read(wirecat, "server.json"))).toMatchObject({
      name: "dev.wirecat/cal-cli",
      websiteUrl: "https://wirecat.dev/en/docs/cal",
    })
    expect(JSON.parse(read(wirecat, "package.json")).mcpName).toBe("dev.wirecat/cal-cli")
  })

  it("makes the owner the author of an outside package, and keeps WireCat's own", async () => {
    const template = JSON.parse(read(root, "package.json"))

    expect(JSON.parse(read(await makeReal(NOTES_FLAGS), "package.json")).author).toBe("example")
    expect(JSON.parse(read(await makeReal(WIRECAT_FLAGS), "package.json")).author).toBe(template.author)
  })

  it.each([
    ["an outside", NOTES_FLAGS],
    ["a WireCat", WIRECAT_FLAGS],
  ])("puts %s CLI in a parity group of its own that cli-base accepts", async (_, flags) => {
    const dir = await makeReal(flags)

    const groups = defineParityGroups(JSON.parse(read(dir, "config/parity-groups.json")))
    expect(groups.map((group) => group.name)).toEqual(["cal"])
    expect(groups[0]?.members).toContain("cal")
  })

  it("gives an outside CLI a monthly minute from its package name, after WireCat's window", async () => {
    const dir = await makeReal(NOTES_FLAGS)
    const { hour, minute } = monthlyTime("@example/cal-cli")

    expect(read(dir, ".github/workflows/monthly.yml")).toContain(`cron: "${minute} ${hour} 1 * *"`)
    const wirecat = wirecatMonthlyTime("cal-cli", takenMinutes(read(handbook, "ci.md")))
    const monthly = read(await makeReal(WIRECAT_FLAGS), ".github/workflows/monthly.yml")
    expect(monthly).toContain(`cron: "${wirecat.minute} ${wirecat.hour} 1 * *"`)
    const time = `0${wirecat.hour}:${String(wirecat.minute).padStart(2, "0")}`
    expect(takenMinutes(read(handbook, "ci.md")).has(time)).toBe(false)
    const times = ["@a/x-cli", "@b/x-cli", "@a/y-cli", "x-cli"].map((pkg) => monthlyTime(pkg))
    for (const time of times) {
      expect(time.hour * 60 + time.minute).toBeGreaterThan(4 * 60)
      expect(time.hour * 60 + time.minute).toBeLessThan(6 * 60)
      expect(time.minute).not.toBe(0)
    }
    expect(new Set(times.map(({ hour: h, minute: m }) => `${h}:${m}`)).size).toBe(times.length)
  })

  it("prints only the steps an outside CLI needs, since new did the parity group and the minute", async () => {
    const cwd = tempDir("real")
    const out = await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    expect(out).toContain("fails until step 1 is done")
    expect(out).toContain("2. Before each release, the first too:")
    expect(out).not.toContain("PARITY_GROUPS")
    expect(out).not.toContain("Names the service's own tools use")
  })

  it("gives the CLI an executable live check to record before its first release", async () => {
    const dir = await makeReal(NOTES_FLAGS)
    const cwd = tempDir("real")
    const out = await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: WIRECAT_FLAGS }, io())

    const live = read(dir, "scripts/live.sh")
    expect(live).toContain(
      'export WCCAL_CONFIG_DIR="$work/config" WCCAL_STATE_DIR="$work/state" WCCAL_CACHE_DIR="$work/cache"',
    )
    expect(live).toContain('cli=(node "$root/dist/bin/cal.js")')
    expect(live).toContain('DBUS_SESSION_BUS_ADDRESS="disabled:"')
    expect(execFileSync("git", ["ls-files", "-s", "scripts/live.sh"], { cwd: dir, encoding: "utf8" })).toMatch(
      /^100755 /,
    )
    expect(out).toContain("service cal-cli-live account <account>")
    expect(out).toContain(`and run ${join(cwd, "cal-cli", "bin/live")} <account> on the release pull request's branch`)
  })

  it("gives the owner bin/setup-github, bin/live and bin/release --first, renamed and runnable", async () => {
    const dir = await makeReal(WIRECAT_FLAGS)
    const env = { ...process.env, DBUS_SESSION_BUS_ADDRESS: "disabled:" }

    for (const script of ["bin/setup-github", "bin/live", "bin/release"]) {
      expect(execFileSync("git", ["ls-files", "-s", script], { cwd: dir, encoding: "utf8" })).toMatch(/^100755 /)
    }
    // Through node, as Windows runs no shebang; the mode bits above are what makes them runnable elsewhere.
    const help = (script: string) =>
      execFileSync(process.execPath, [join(dir, script), "--help"], { env, encoding: "utf8" })
    expect(help("bin/setup-github")).toContain("Sets up WireCatLabs/cal-cli on GitHub")
    expect(help("bin/live")).toContain("<keyring account>")
    expect(read(dir, "bin/live")).toContain('const KEYRING_SERVICE = "cal-cli-live"')
    expect(read(dir, "bin/release")).toContain("--first")
  })

  // A shell script stands in for gh, which Windows does not run from PATH.
  it.skipIf(process.platform === "win32")(
    "runs bin/setup-github from a dirty worktree on another branch: creates without --source, pushes main",
    async () => {
      const dir = await makeReal(WIRECAT_FLAGS)
      commitAll(dir)
      const worktree = join(tempDir("worktree"), "cal-cli-wt-slice")
      execFileSync("git", ["worktree", "add", "-q", "-b", "slice", worktree], { cwd: dir })
      writeFileSync(join(worktree, "README.md"), "uncommitted\n")
      const remote = tempDir("remote")
      execFileSync("git", ["init", "-q", "--bare", remote])
      const bin = tempDir("gh")
      const calls = join(bin, "calls")
      writeFileSync(
        join(bin, "gh"),
        [
          "#!/bin/sh",
          // The script pipes the ruleset into gh; a fake that exits unread fails it with EPIPE.
          "cat > /dev/null",
          `echo "$*" >> '${calls}'`,
          'case "$*" in',
          '  "repo view"*) exit 1 ;;',
          "  *deployment-branch-policies) echo '{\"branch_policies\":[]}' ;;",
          '  "api repos/WireCatLabs/cal-cli/rulesets") echo "[]" ;;',
          "esac",
          "",
        ].join("\n"),
        { mode: 0o755 },
      )

      const result = spawnSync(process.execPath, [join(worktree, "bin/setup-github")], {
        input: "y\n",
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${bin}:${process.env.PATH}`,
          GIT_CONFIG_COUNT: "1",
          GIT_CONFIG_KEY_0: `url.${remote}.insteadOf`,
          GIT_CONFIG_VALUE_0: "https://github.com/WireCatLabs/cal-cli.git",
        },
      })

      expect(result.stderr).toBe("")
      expect(result.status).toBe(0)
      const created = readFileSync(calls, "utf8").split("\n")
      const { description } = JSON.parse(read(dir, "package.json"))
      expect(created).toContain(`repo create WireCatLabs/cal-cli --public --description ${description}`)
      expect(created.join("\n")).not.toContain("--source")
      const main = execFileSync("git", ["rev-parse", "main"], { cwd: dir, encoding: "utf8" })
      expect(execFileSync("git", ["rev-parse", "main"], { cwd: remote, encoding: "utf8" })).toBe(main)
    },
  )

  it("adds bin/live's record line to a release pull request's Conformance section once, keeping what is there", async () => {
    const copy = join(tempDir("live"), "live.mjs")
    writeFileSync(copy, read(root, "bin/live"))
    const { withConformance } = await import(copy)
    const line = "0.1.0 abc 2026-11-16 scripts/live.sh v2:ff"

    expect(withConformance("Release.", line)).toBe(`Release.\n\n## Conformance\n\n- Live check: \`${line}\`\n`)
    const kept = withConformance("## Conformance\n\n- release:check passed\n", line)
    expect(kept).toBe(`## Conformance\n\n- Live check: \`${line}\`\n- release:check passed\n`)
    expect(withConformance(kept, line)).toBe(kept)
  })

  it("requires on main every check cli-dev repo-check asks for, and no other", async () => {
    const { REQUIRED_CHECKS } = await import("../../node_modules/@wirecat/cli-base/dist/dev/conformance.js")
    const script = read(root, "bin/setup-github")
    const listed = /const REQUIRED_CHECKS = \[([^\]]*)\]/.exec(script)?.[1] ?? ""

    expect([...listed.matchAll(/"([^"]+)"/g)].map(([, check]) => check)).toEqual([...REQUIRED_CHECKS, "conformance"])
  })

  it.each([
    ["@wirecat/notion-cli", "notion", "NOTION_: Notion's MCP server reads NOTION_TOKEN, so this CLI reads WCNOTION_"],
    ["@wirecat/notion-cli", "wcnotion", "keyring service notion-cli: Notion's ntn"],
    ["@example/gh-tool", "gh", "GH_: GitHub's gh reads GH_TOKEN, so this CLI reads WCGH_"],
  ])("warns when %s with the command %s takes a name the service's own tools use", async (pkg, command, warning) => {
    const cwd = tempDir("clash")
    const name = pkg.split("/")[1] ?? ""
    const out = await runNew(
      cwd,
      await loadSource(root),
      { name, flags: { ...NOTES_FLAGS, package: pkg, command } },
      io(),
    )

    expect(out).toContain("Names the service's own tools use:")
    expect(out).toContain(warning)
  })

  it("writes the free prefix into the files, so no file reads the service's own variables", async () => {
    const cwd = tempDir("clash")
    await runNew(
      cwd,
      await loadSource(root),
      { name: "gh-tool", flags: { ...NOTES_FLAGS, package: "@example/gh-tool", command: "gh" } },
      io(),
    )

    expect(read(join(cwd, "gh-tool"), "src/identity.ts")).toContain('"WCGH"')
    expect(read(join(cwd, "gh-tool"), "docs/configuration.md")).toContain("WCGH_")
  })

  it("makes the owner the copyright holder of an outside package, under the same Apache-2.0 text", async () => {
    const template = read(root, "LICENSE")
    const outside = read(await makeReal(NOTES_FLAGS), "LICENSE")

    expect(outside.split("\n")[0]).toBe(`Copyright (c) ${new Date().getFullYear()} example`)
    expect(outside.split("\n").slice(1)).toEqual(template.split("\n").slice(1))
    expect(read(await makeReal(WIRECAT_FLAGS), "LICENSE")).toBe(template)
  })

  it("signs in to the MCP Registry with wirecat.dev's key for @wirecat, and with GitHub OIDC otherwise", () => {
    const workflow = read(root, ".github/workflows/release.yml")
    const job = (name: string) => workflow.split(`\n  ${name}:\n`)[1]?.split(/\n {2}\S/)[0] ?? ""

    expect(job("mcp-registry")).toContain("&& startsWith(needs.build.outputs.name, '@wirecat/')")
    expect(job("mcp-registry")).toContain("login dns --domain wirecat.dev")
    expect(job("mcp-registry")).not.toContain("id-token")
    expect(job("mcp-registry-github")).toContain("&& !startsWith(needs.build.outputs.name, '@wirecat/')")
    expect(job("mcp-registry-github")).toContain("./mcp-publisher login github-oidc")
    expect(job("mcp-registry-github")).toContain("id-token: write")
  })

  it("stops the GitHub registry release before mcp-publisher, naming the mcpName to add", () => {
    const workflow = read(root, ".github/workflows/release.yml")
    const job = workflow.split("\n  mcp-registry-github:\n")[1]?.split(/\n {2}\S/)[0] ?? ""
    const script = (job.split("run: |\n")[1]?.split("\n          curl ")[0] ?? "").replaceAll(/^ {10}/gm, "")
    const cwd = tempDir("release")
    writeFileSync(join(cwd, "server.json"), '{ "name": "io.github.example/cal-cli" }\n')
    const check = (pkg: object) => {
      writeFileSync(join(cwd, "package.json"), JSON.stringify(pkg))
      return spawnSync("bash", ["-e", "-c", script], {
        cwd,
        encoding: "utf8",
        env: { ...process.env, GITHUB_REPOSITORY: "example/cal-cli", VERSION: "1.0.0" },
      })
    }

    const missing = check({ name: "@example/cal-cli" })

    expect(missing.status).toBe(1)
    expect(missing.stdout).toBe(
      '::error::package.json needs "mcpName": "io.github.example/cal-cli" for the MCP Registry; add it, then release again\n',
    )
    expect(check({ mcpName: "io.github.example/cal-cli" })).toMatchObject({ status: 0, stdout: "" })
  })

  it("publishes the skill to ClawHub only for a package under @wirecat", () => {
    const workflow = read(root, ".github/workflows/release.yml")

    for (const job of ["clawhub-dry-run", "clawhub"]) {
      const block = workflow.split(`\n  ${job}:\n`)[1]?.split(/\n {2}\S/)[0] ?? ""
      expect(block, job).toMatch(/needs: (build|\[build, tag\])\n/)
      expect(block, job).toContain("startsWith(needs.build.outputs.name, '@wirecat/')")
    }
  })

  it("answers --wcat-describe from the bin before the program loads", async () => {
    const cwd = tempDir("real")

    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    const bin = read(join(cwd, "cal-cli"), "src/bin/cal.ts")
    expect(bin.indexOf("await wcatStart(DESKTOP)")).toBeLessThan(bin.indexOf('import("../program.js")'))
    expect(bin.indexOf("catchCrashes(")).toBeLessThan(bin.indexOf("await wcatStart(DESKTOP)"))
    expect(bin).not.toMatch(/finally \{/)
    expect(read(join(cwd, "cal-cli"), "src/identity.ts")).toContain('docs: "https://github.com/example/cal-cli#readme"')
  })

  it("writes the tagline and the sign-in texts Desktop shows into src/identity.ts", async () => {
    const token = tempDir("real")
    const none = tempDir("real")
    const source = await loadSource(root)

    await runNew(token, source, { name: "cal-cli", flags: { ...NOTES_FLAGS, "sign-in": "token" } }, io())
    await runNew(none, source, { name: "cal-cli", flags: { ...NOTES_FLAGS, tagline: "Cal events, offline" } }, io())

    const withToken = read(join(token, "cal-cli"), "src/identity.ts")
    expect(withToken).toContain('  tagline: "A new WireCat CLI, started from cli-template",\n')
    expect(withToken).toContain('    asks: "An API token or key from the service.",\n')
    expect(withToken).toContain(
      'methods: [{ id: "token", label: "API token", words: ["{profile}", "session", "start", "--json"], stdin: true }],',
    )
    const withNone = read(join(none, "cal-cli"), "src/identity.ts")
    expect(withNone).toContain('  tagline: "Cal events, offline",\n')
    expect(withNone).not.toContain("signIn")
  })

  it("names the data folder <scope>-<name> outside @wirecat, as WireCat Desktop requires of its own tools", async () => {
    const source = await loadSource(root)
    const own = tempDir("real")
    const wirecat = tempDir("real")
    const flags = { ...NOTES_FLAGS, command: "acme", package: "@leemour/acme-crm-cli" }

    await runNew(own, source, { name: "acme-tools", flags }, io())
    await runNew(wirecat, source, { name: "cal-cli", flags: { ...NOTES_FLAGS, package: "@wirecat/cal-cli" } }, io())

    const app = /appName: "([^"]+)"/.exec(read(join(own, "acme-tools"), "src/identity.ts"))?.[1]?.toLowerCase() ?? ""
    expect(app === "leemour-acme-crm-cli" || app.startsWith("leemour-acme-crm-cli-")).toBe(true)
    expect(read(join(own, "acme-tools"), "src/identity.ts")).toContain('envPrefix: "WCACME",')
    expect(read(join(own, "acme-tools"), "skills/leemour-acme-crm-cli/SKILL.md")).toContain(
      "name: leemour-acme-crm-cli",
    )
    expect(read(join(own, "acme-tools"), "src/testing/harness.ts")).toContain('"leemour-acme-crm-cli:token:personal"')
    const first = read(join(wirecat, "cal-cli"), "src/identity.ts")
    expect(first).toContain('appName: "cal-cli",')
    expect(first).toContain('envPrefix: "WCCAL",')
    expect(existsSync(join(wirecat, "cal-cli", "skills/cal-cli/SKILL.md"))).toBe(true)
  })

  it("runs cli-dev manifest in the CLI's generate and checks, never in the template's", async () => {
    const cwd = tempDir("real")

    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    const { scripts } = JSON.parse(read(join(cwd, "cal-cli"), "package.json"))
    const step = "cli-dev manifest --program dist/program.js --identity dist/wcat.js"
    expect(scripts.generate).toMatch(new RegExp(`&& ${step}$`))
    expect(scripts["generate:check"]).toMatch(new RegExp(`&& ${step} --check$`))
    expect(scripts["contracts:check"]).toMatch(new RegExp(`&& ${step} --check$`))
    expect(JSON.parse(read(root, "package.json")).scripts.generate).not.toContain("cli-dev manifest")
  })

  it("keeps the docs checks, CHANGELOG.md included, and drops only the kit's", async () => {
    const cwd = tempDir("real")

    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    const { scripts } = JSON.parse(read(join(cwd, "cal-cli"), "package.json"))
    expect(scripts["docs:spell"]).toContain("CHANGELOG.md")
    expect(scripts["docs:check"]).toMatch(/rumdl check .*CHANGELOG\.md/)
    expect(scripts["docs:check"]).toContain("pnpm docs:lint")
    expect(scripts["docs:check"]).not.toContain("kit")
    expect(scripts["kit:docs"]).toBeUndefined()
  })

  it("writes the content languages into the identity and keeps them in DESIGN.md", async () => {
    const cwd = tempDir("real")

    await runNew(cwd, await loadSource(root), { name: "cal-cli", flags: NOTES_FLAGS }, io())

    const identity = read(join(cwd, "cal-cli"), "src/identity.ts")
    expect(identity).toMatch(/issues: "[^"]+",\n {2}messenger: false,\n {2}contentLanguages: \["en", "ru"\],\n\}/)
    const design = read(join(cwd, "cal-cli"), "docs/dev/DESIGN.md")
    expect(design).toContain("Languages: en, ru.")
    expect(design).not.toContain("speechModels")
  })

  it("keeps the neutral wording for a CLI that is not a messenger and turns a messenger's on", async () => {
    const source = await loadSource(root)
    const notes = tempDir("real")
    const crm = tempDir("real")
    const messenger = tempDir("real")

    await runNew(notes, source, { name: "cal-cli", flags: NOTES_FLAGS }, io())
    await runNew(crm, source, { name: "cal-cli", flags: { ...NOTES_FLAGS, category: "crm" } }, io())
    await runNew(messenger, source, { name: "cal-cli", flags: { ...NOTES_FLAGS, category: "messenger" } }, io())

    expect(read(join(notes, "cal-cli"), "src/identity.ts")).toContain("  messenger: false,\n")
    expect(read(join(crm, "cal-cli"), "src/identity.ts")).toContain("  messenger: false,\n")
    expect(read(join(crm, "cal-cli"), "docs/dev/DESIGN.md")).not.toContain("speechModels")
    const identity = read(join(messenger, "cal-cli"), "src/identity.ts")
    expect(identity).toContain("  messenger: true,\n")
    expect(identity).not.toContain("messenger: false")
    expect(read(join(messenger, "cal-cli"), "docs/dev/DESIGN.md")).toContain(
      "Set the messenger's `speechModels` to `parakeet-v3`.",
    )
  })

  it("leaves cli-base's cli-dev alone in every file", async () => {
    const source = await loadSource(root)
    const rendered = await renderTemplate(source, names)
    const rename = renamer(source.manifest.placeholders, names)

    const changed = [...(await listTemplate(source)).keys()].filter(
      (path) => cliDevs(read(root, path)) !== cliDevs(rendered.get(rename(path))?.content.toString() ?? ""),
    )

    expect(changed).toEqual([])
    expect(rendered.get("package.json")?.content.toString()).toContain("cli-dev lint --cli dist/bin/cal.js")
  })
})

describe("content languages", () => {
  it("picks speech models by the languages", () => {
    expect(speechModels(["ru"])).toEqual(["gigaam-v3", "gigaam-v3-ctc", "parakeet-v3"])
    expect(speechModels(["en", "pt-BR"])).toEqual(["parakeet-v3"])
    expect(speechModels(["en", "ja"])).toBeUndefined()
  })

  it("refuses an identity file it cannot find IDENTITY in", () => {
    expect(() => withContentLanguages("export const OTHER = {}\n", ["en"])).toThrow(/no IDENTITY object/)
  })

  it("warns about a language with no stemmer or speech model", () => {
    expect(languageWarnings(["en", "de", "ja"], true)).toEqual([
      "de: cli-core has no search stemmer for it; search matches whole words only",
      "ja: cli-core has no search stemmer for it; search matches whole words only",
      "ja: no speech model in cli-core hears it",
    ])
  })

  it("warns about speech models only for a messenger", () => {
    expect(languageWarnings(["ja"], false)).toEqual([
      "ja: cli-core has no search stemmer for it; search matches whole words only",
    ])
  })
})

it("drops a kit entry from a config together with the comment that explains it", () => {
  const config = [
    "exclude: [",
    '  "src/bin/**",',
    "  // The kit's entry point runs only as a separate process.",
    '  "kit/src/main.ts",',
    "],",
    "",
  ].join("\n")

  expect(stripKit("vitest.config.ts", Buffer.from(config)).toString()).toBe('exclude: [\n  "src/bin/**",\n],\n')
})

it("drops a kit key from a config, such as the kit's coverage floor", () => {
  const config = [
    "thresholds: {",
    '  "src/**": { lines: 95 },',
    "  // The kit keeps its own floor.",
    '  "kit/src/**": { lines: 95 },',
    "},",
    "",
  ].join("\n")

  expect(stripKit("vitest.config.ts", Buffer.from(config)).toString()).toBe(
    'thresholds: {\n  "src/**": { lines: 95 },\n},\n',
  )
})
