# browser-rpg

TypeScript foundation for a browser-based 2D online RPG: a React UI, a Phaser
runtime, a NestJS HTTP server and framework-independent network contracts.
Multiplayer and gameplay are not implemented yet.

## Local development

Use Node.js 22 LTS or newer and pnpm 10.11.0 (pinned in `package.json`).
Install pnpm with `npm install --global pnpm@10.11.0` if needed.

```sh
pnpm install
pnpm dev
```

Open http://localhost:5173. The API runs at http://localhost:3000;
`GET /health` returns `{ "status": "ok", "service": "browser-rpg-api" }`.
Vite proxies `/api` to the server during development; the UI reads
`/api/health`. Start both applications with `pnpm dev`, or run
`pnpm --filter @browser-rpg/web dev` and
`pnpm --filter @browser-rpg/server dev` in separate terminals.

```sh
pnpm build
pnpm typecheck
pnpm lint
pnpm --filter @browser-rpg/server start
pnpm --filter @browser-rpg/web preview
```

`start` and `preview` require a build first. Preview serves the production web
bundle at http://localhost:4173 and proxies `/api` to the local server as well.
This proxy is a local convenience, not a production deployment setup.

## Boundaries

```text
apps/web/src/
  app/                  React bootstrap and global styles
  pages/game/           Page composition, API health display, game host
  shared/api/           Browser HTTP adapter
  game/                 Phaser runtime; not an FSD layer
    scenes/             Phaser scenes
apps/server/src/        NestJS bootstrap, module and health controller
packages/shared/src/    Framework-independent types and network contracts
```

Use FSD pragmatically for React: introduce widgets, features and entities when
actual UI responsibilities need them, not as empty folders. Phaser's mutable
objects and frame updates remain inside `game`, never in React state or FSD
entities. The page owns the host element and the runtime's lifetime.
`mountGame` exposes a small typed lifecycle handle; effect cleanup releases the
runtime and its canvas on unmount, including React StrictMode remounts.
Add a typed event bridge only when gameplay needs to communicate with UI.

The web FSD `shared` layer holds browser-specific utilities. The workspace
`@browser-rpg/shared` package holds contracts usable by either application,
without importing React, Phaser or NestJS. Both applications consume its health
response type; web also uses its navigation-level type. Shared is currently
type-only, so no package watcher or generated runtime output is necessary.

Navigation will have three distinct levels: world, general location and battle
map. General locations are top-down. Battle maps are horizontal beat-em-up
strips with limited depth movement, not necessarily platformers. The initial
scene is only a neutral mount demonstration, not an implementation of these
levels.

pnpm workspaces handle orchestration without Nx or Turborepo. All packages share
strict TypeScript defaults, while browser and Node builds use their own module
settings. ESLint covers application and shared TypeScript source.
PostgreSQL/Prisma is the intended persistence stack, but database setup,
accounts, quests, inventory and infrastructure are deliberately out of scope.

## Agent skills

The repository includes 23 project-local agent skills: 21 game-development
skills (router plus 20 selected skills), official Feature-Sliced Design guidance,
and NestJS best practices. The game skills cover Phaser and potential RPG work:
input, cameras, combat feel, AI, progression, dialogue, levels, assets, audio,
effects, saves and
performance. They are guidance for coding agents, not game dependencies.
See [.agents/skills/README.md](.agents/skills/README.md) for the pinned upstream
revision, selected scope, license, update instructions and project-specific
boundaries.
