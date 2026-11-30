### Changed — may break callers

- **cli-base 3.1.4 and cli-core 3.6.0.** A CLI made from the template starts on them. A search never writes to the
  store, `--quick` is a vocabulary flag, and removing the last sign-in from a credentials file deletes the file. The
  audit's shared differences due on 2026-11-27 are reviewed, so `audit --family` keeps passing after 2026-12-11.
