# Browser RPG project context

- This is a TypeScript browser online RPG: React + Phaser in `apps/web`, NestJS
  in `apps/server`, framework-independent contracts in `packages/shared`.
- React UI uses pragmatic FSD. Phaser scenes, systems and mutable runtime stay
  in `apps/web/src/game`, outside React state. Keep mount/unmount cleanup safe
  for StrictMode.
- Follow the installed Phaser version in `pnpm-lock.yaml`; do not migrate engines
  or copy Phaser 4, Godot or Unity APIs into this project without checking them.
- Navigation is world -> top-down general location -> horizontal battle strip
  with limited depth movement, not necessarily a platformer.
- The server is authoritative for online combat and progression. Browser saves
  and client-only effects must not become authoritative gameplay state.
- Project-local game-development skills live in `.agents/skills`. Their
  [README](../.agents/skills/README.md) records selection, source revision and
  project-specific interpretation. Use relevant skills through the host's
  normal discovery/loading and trust mechanisms, not all skills at once.
- Skills do not authorize additional tooling, external services or publishing.
  Keep work within the requested scope and use the workspace's pnpm commands
  documented in the root README.
