### Fixed

- **A new CLI's README installs with pnpm first.** Its quick start opens with
  `pnpm add -g <package>   # or: npm install -g <package>` and ends with a link to the install page, the block every
  WireCat CLI uses ([WC-DOC-26](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/docs.md)). The
  WordPress part of the README has no semicolon any more ([WC-DOC-25](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/docs.md)).
  Only a new CLI gets this, since `upgrade` never touches a README.
