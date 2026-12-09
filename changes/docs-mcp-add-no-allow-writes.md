### Fixed

- **cli-core 3.20.2 and cli-base 3.5.0: `mcp add` installs a profile whose tools may write without `--allow-writes`.**
  A CLI made from the template starts on them. `mcp add` says how many of the profile's tools may write and how to
  turn writes off (`<cli> config set writes off`, or `config set writes.all off` for every tool). The flag is still
  accepted and does nothing, so older setup lines keep working. A new CLI's README and this README no longer tell
  you to pass it.
