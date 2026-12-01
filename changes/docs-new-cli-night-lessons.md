### Fixed

- **The new-cli skill carries the lessons of the GitHub CLI build.** A merged cli-base or cli-core change the CLI needs is
  released at once, not worked around. One fresh agent per pull request, with a handoff note. Heavy commands go
  through `heavy`; files are edited with the Edit tool, never a heredoc rewrite or `rm -rf`. The reviewer leaves a
  script for each measured finding, and the builder re-runs it before the next round.
