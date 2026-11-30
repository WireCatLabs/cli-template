### Added

- **cli-core 3.8.0: `search all` shows the records that may correct a hit.** A CLI made from the template starts on
  it. Each of the first five hits can carry `later`, up to two newer records from the same chat or with the same rare
  words, so a plan that changed shows its update under it (`later: false` turns it off; `--quick` leaves it out). A
  question that names a contact puts the hits from that person's private chat on top.

### Fixed

- **A note hit's excerpt goes on past a short line**, and a file mirror trashes or replaces a remote file only while
  it is still the file it saved (cli-core 3.7.0).
