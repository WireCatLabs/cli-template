### Added

- **`account remove` in the template and in every CLI `new` makes.** `<cli> <profile> account remove
  --keep-data|--delete-data` is cli-core's `accountRemoveCommand`, mounted in `src/commands/account.ts`. WireCat
  Desktop removes an account with it ([WC-ACCT-14](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/accounts.md)).
  Its sign-out removes the token from the keyring or the private file. A CLI made with `new --from-config` and a
  tracker or content source also names the source's provider, so `--delete-data` deletes what its sync copied into
  the store. A CRM source keeps the `account remove` that cli-core's CRM commands mount. A CLI made earlier adds the
  file and the mount by hand, since `upgrade` never touches `src/`.
