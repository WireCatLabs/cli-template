### Added

- **`new` records which shared contracts a CLI does not run yet.** A CLI made from a config without the sample gets
  `lint/contract-exceptions.json` with the cli-core contracts of its category and the reason. `cli-dev lint` from
  cli-base 3.9.0 fails a contract that has neither a test nor a reason. Delete an entry when a test runs its contract.
