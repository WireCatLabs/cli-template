#!/usr/bin/env bash
# Installs the packed template the way npx does, never by unpacking the tarball: npm renames files on install
# that a tar unpack keeps. Then builds a CLI made from it, once with a name shorter than the template's and once
# with a longer one, since a rename changes line lengths and Biome's formatting with them. Needs the network; takes
# a few minutes.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/kit-e2e-XXXXXX")
trap 'rm -rf "$work"' EXIT

cd "$root"
pnpm build >/dev/null
tarball=$(npm pack --silent --ignore-scripts --pack-destination "$work" | tail -n 1)
npm install --silent --no-save --prefix "$work/install" "$work/$tarball"

# checks <command> <spec>: what a CLI made by new must pass, in its own folder.
checks() {
  pnpm install
  # As new's next steps say: the rename changes line lengths, so Biome formats the renamed files once.
  pnpm lint:fix
  if [ "$2" != none ]; then
    # A fresh CLI builds and runs before its first pnpm generate.
    pnpm build
    env -u XDG_CONFIG_HOME -u XDG_DATA_HOME -u XDG_STATE_HOME -u XDG_CACHE_HOME HOME="$work/home" \
      DBUS_SESSION_BUS_ADDRESS=disabled: node "dist/bin/$1.js" doctor >/dev/null
  fi
  pnpm generate
  if [ "$2" != none ]; then
    pnpm exec cli-contract contracts/plan.json --update
    pnpm exec vitest run src/mcp.test.ts --update
    pnpm lint:fix
  fi
  pnpm lint
  pnpm ci:quick
  pnpm contracts:check
  pnpm test:coverage
  pnpm docs:check
}

# build <name> <command> <category> <spec>; outside @wirecat, as a third party makes one, and with every flag new takes.
build() {
  mkdir "$work/new-$2"
  cd "$work/new-$2"
  "$work/install/node_modules/.bin/cli-template" new "$1" --command "$2" --package "@example/$1" \
    --owner example --tagline "Made by kit e2e" --category "$3" --content-lang en --sign-in none \
    --api official-docs --spec "$4" --filters time --never-store tokens --untrusted none >/dev/null
  cmp "$root/.gitignore" "$1/.gitignore"
  cd "$1"
  checks "$2" "$4"
  echo "kit e2e: new $1 ($2, $3, --spec $4) passed lint, generate, ci:quick, contracts:check, test:coverage and docs:check"
}

# from_config <fixture> <command> <spec URL> <spec file>: new --from-config over kit/test/from-config/<fixture>, a config
# with a token check (auth.verify) and a source, so the CLI starts without the sample. The preload answers the spec URL
# from the file, for `new` only: install and generate run without it.
from_config() {
  mkdir "$work/config-$2"
  cp "$root/kit/test/from-config/$1/wirecat.config.ts" "$work/config-$2/"
  cd "$work/config-$2"
  E2E_SPEC_URL="$3" E2E_SPEC_FILE="$root/kit/test/from-config/$1/$4" \
    node --import "$root/kit/test/from-config/spec-fetch.mjs" \
    "$work/install/node_modules/@wirecat/cli-template/kit/dist/main.js" \
    new --from-config wirecat.config.ts --content-lang en --api official-docs --filters text --never-store tokens \
    --untrusted records >/dev/null
  [ ! -e "$2-cli/src/sample" ]
  cd "$2-cli"
  checks "$2" "$1"
  echo "kit e2e: new --from-config ($1, $2) started without the sample and passed the same checks"
}

build demo-cli demo notes openapi
build acme-workspace-cli acme-workspace crm none
from_config crm acme https://docs.acme.example/openapi.json openapi.json
from_config tracker acmet https://api.acme-tracker.example/graphql schema.json
# A WordPress CLI: the index from a site, an application password kept with its site, the publish and delete keys.
from_config wordpress acmewp https://wp.acme.example/wp-json/ index.json
# Its sync reads posts by the site's page count, from the generated description, with no paging set by hand.
posts=$(grep -A30 'id: "getWpV2Posts"' "$work/config-acmewp/acmewp-cli/src/generated/manifest.ts" || true)
grep -q 'pagesHeader: "x-wp-totalpages"' <<<"$posts" && grep -q 'start: 1,' <<<"$posts" ||
  { echo "kit e2e: getWpV2Posts does not page from 1 by X-WP-TotalPages"; exit 1; }

cd "$work/new-demo/demo-cli"
bin=$(node -p 'require("./package.json").bin.demo')
node "$bin" --version
node "$bin" --wcat-describe | grep -q '"wcat_describe":2'
node --input-type=module -e '
import { readFileSync } from "node:fs"
import { manifestSchema } from "@wirecat/cli-base/wcat/manifest"
import * as v from "valibot"
const { issues } = v.safeParse(manifestSchema, JSON.parse(readFileSync("contracts/wirecat.json", "utf8")))
if (issues) throw new Error(JSON.stringify(issues))
const { app, env } = JSON.parse(readFileSync("contracts/wirecat.json", "utf8")).desktop.storage
if (app !== "example-demo-cli" || env !== "WCDEMO") throw new Error(`storage ${app} ${env} is not <scope>-<name> with a WC prefix`)
'
# A run record must not land in the real home folder, and no run may reach the owner's keyring.
demo() { env -u XDG_CONFIG_HOME -u XDG_DATA_HOME -u XDG_STATE_HOME -u XDG_CACHE_HOME HOME="$work/home" DBUS_SESSION_BUS_ADDRESS=disabled: node "$bin" "$@"; }
demo personal skill show "weekly report" >/dev/null 2>&1 || true
kept=$(demo personal runs list --json | grep -o '"argv":\[[^]]*"weekly report"[^]]*\]')
demo personal skill show "+1 202 555 0123" >/dev/null 2>&1 || true
phone=$(demo personal runs list --json | grep -o '"argv":\["personal","skill","show","\[redacted\]"\]')
# Built at run time so the source holds no token; under 40 characters, so only detection by content hides it.
demo personal skill show "token sk-$(printf 'x%.0s' {1..24})" >/dev/null 2>&1 || true
token=$(demo personal runs list --json | grep -o '"argv":\["personal","skill","show","token \[redacted\]"\]')
demo personal skill show "password tulip42" >/dev/null 2>&1 || true
named=$(demo personal runs list --json | grep -o '"argv":\["personal","skill","show","password \[redacted\]"\]')
# The sample: a preview names the write's key and sends nothing; without a sign-in a read stops before any request.
# The run has no keyring and no file holds a sign-in, so cli-base says credentials.unreachable, with the file-storage hint.
preview=$(demo personal comments create --text "kit e2e" --dry-run --json | grep -o '"key":"comments.create"')
unsigned=$(demo personal comments list --json 2>&1 >/dev/null | grep -o '"reason":"credentials.unreachable"' || true)
[ -n "$unsigned" ]
# --spec openapi: the api group lists the spec's operations, and a delete's preview names the manifest's delete key.
listed=$(demo api list --json | grep -o '"command":"comments-delete"')
deletes=$(demo personal api comments-delete --comment-id c1 --dry-run --json | grep -o '"key":"comments\.delete"' | head -n 1)
echo "kit e2e: $tarball installed with npm, and the CLIs made from it run as demo and acme-workspace"
echo "kit e2e: demo answers --wcat-describe in format 2, and its contracts/wirecat.json passes manifestSchema"
echo "kit e2e: a failed run keeps what was typed: $kept"
echo "kit e2e: a typed phone number is hidden: $phone"
echo "kit e2e: a typed token is hidden: $token"
echo "kit e2e: a password typed after its name is hidden: $named"
echo "kit e2e: the sample's --dry-run names $preview, and a profile never signed in says $unsigned"
echo "kit e2e: the api group lists $listed, and its --dry-run names $deletes"
