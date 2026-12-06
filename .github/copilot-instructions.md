# Browser RPG project context

- Never read, search, copy, print, edit or commit real `.env*` files or dump the
  process environment. Only `.env.example` files with non-secret placeholders
  may be inspected or edited. Use the app configuration helpers and example
  variable names; keep this restriction for delegated agents too.
- Keep raw configuration access centralized: server code uses validated NestJS
  `ConfigService`, browser code uses `shared/config/env`. Only `VITE_*` values
  are public browser settings; never put secrets in them.
- This is a TypeScript browser online RPG: React + Phaser in `apps/web`, NestJS
  in `apps/server`, framework-independent contracts in `packages/shared`.
- React UI uses pragmatic FSD. Phaser scenes, systems and mutable runtime stay
  in `apps/web/src/game`, outside React state. Keep mount/unmount cleanup safe
  for StrictMode.
- Apply `feature-sliced-design` to React UI, not to the separate Phaser runtime.
  Keep layers minimal; do not create slices for hypothetical reuse.
- Apply `nestjs-best-practices` to server work, adapting examples to our stack.
  PostgreSQL/Prisma is the intended persistence stack; TypeORM examples do not
  authorize changing it or adding unnecessary abstractions.
- Follow the installed Phaser version in `pnpm-lock.yaml`; do not migrate engines
  or copy Phaser 4, Godot or Unity APIs into this project without checking them.
- Navigation is world -> top-down general location -> horizontal battle strip
  with limited depth movement, not necessarily a platformer.
- The server is authoritative for online combat and progression. Browser saves
  and client-only effects must not become authoritative gameplay state.
- Project-local game-development, FSD and NestJS skills live in `.agents/skills`.
  Their [README](../.agents/skills/README.md) records selection, source revision and
  project-specific interpretation. Use relevant skills through the host's
  normal discovery/loading and trust mechanisms, not all skills at once.
- Skills do not authorize additional tooling, external services or publishing.
  Keep work within the requested scope and use the workspace's pnpm commands
  documented in the root README.
