### Fixed

- **A new CLI's README installs from npm.** Its Quick start was `pnpm install`, `pnpm build` and
  `node dist/bin/<cli>.js doctor`, with "Once it is on npm" after it, and CLIs made from it kept that text long after
  they were on npm. It now shows `npm install -g <package>`, `<cli> skill install` and `<cli> doctor`, and the Node.js
  versions it needs.
