### Changed — may break callers

- **A locked or unreachable keyring is its own error, never "not signed in"** (cli-core 3.22.1, cli-base 3.8.0). The
  command fails with `provider_unavailable` and reason `credentials.unreachable` (exit 12) and asks to unlock the
  keyring. It was `configuration_error` with `keyring.unreachable` (exit 3). A CLI made from the template gets this
  at its next bump. Watch for: a script that matched the old reason or exit 3 must match the new ones.

### Fixed

- **A schedule keeps the credential storage it was made with**, and **`session start --credential-storage` help**
  says that `keyring` is the keyring only and `file` the file only, with the keyring and a private file behind it
  when left out. The help said `keyring` falls back to a file by itself.
