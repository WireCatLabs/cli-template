### Added

- **`store migrate`, `store info` and `store recover` in every CLI made from the template** (`clidev store migrate`
  here). A search that finds the local store behind the build says to run `<cli> store migrate`, and the skeleton had
  no such command. A damaged store now names `<cli> store recover`.

### Fixed

- **A read-only open no longer builds indexes**, so the first search after an upgrade reads the store as it is.
