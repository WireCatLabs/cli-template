import { annotate } from "@wirecat/cli-base/commands"
import {
  type AccountRemoval,
  accountRemoveCommand,
  LOCAL_READ,
  LOCAL_WRITE,
  ProfileTokenStore,
} from "@wirecat/cli-core"
import { Command } from "commander"
import { configuration } from "../config.js"
import { IDENTITY, SERVICE } from "../identity.js"

/**
 * WireCat Desktop removes an account with `account remove` (WC-ACCT-14). A service signed in in the browser removes
 * its sign-in with the OAuth keeper its `oauthSessionCommand` uses instead of the token store.
 */
const removal: AccountRemoval = {
  // SAMPLE: revoke the token here when your service has a call for it, and only when `mayRevoke` says so.
  signOut: async (profile, { env, keyring }) => {
    const gone = new ProfileTokenStore({ app: IDENTITY, env, ...(keyring ? { keyring } : {}) }).remove(profile)
    return { revoked: null, removed: gone.length ? [`the ${SERVICE} token of ${profile}`] : [] }
  },
}

export const accountCommand = (): Command =>
  annotate(new Command("account"), { effects: LOCAL_READ })
    .description("this profile on this computer")
    .addCommand(
      accountRemoveCommand(IDENTITY, removal, {
        resolveSettings: configuration.resolveSettings,
        effects: LOCAL_WRITE,
      }),
    )
