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
pnpm test
pnpm --filter @browser-rpg/server start
pnpm --filter @browser-rpg/web preview
```

`start` and `preview` require a build first. Preview serves the production web
bundle at http://localhost:4173 and proxies `/api` to the local server as well.
This proxy is a local convenience, not a production deployment setup.

## Environment configuration

Both applications start with safe local defaults; env files are optional.
Only the checked-in examples may be inspected by agents. A developer can copy
`apps/server/.env.example` to `apps/server/.env` and
`apps/web/.env.example` to `apps/web/.env` locally and fill in overrides.
Do not ask an agent to read, create or edit real env files.

| App | Variable | Default | Purpose |
| --- | --- | --- | --- |
| Server | `NODE_ENV` | `development` | `development`, `production` or `test` |
| Server | `HOST` | `127.0.0.1` | IP address or hostname to bind |
| Server | `PORT` | `3000` | Integer port, 1 through 65535 |
| Web | `VITE_API_BASE_URL` | `/api` | Public non-root API path or HTTP(S) URL |
| Vite only | `API_PROXY_TARGET` | `http://127.0.0.1:3000` | Local dev/preview proxy target |

Server configuration is validated by `src/config/env.ts` through NestJS
`ConfigModule`. Process overrides take precedence over app-local `.env.local`,
then `.env`; paths are independent of the launch working directory. Application
code uses typed `ConfigService`, not scattered `process.env` reads.
The web helper is `src/shared/config/env.ts`; Vite validates the public base URL
and proxy target before dev/build starts. Invalid declared values fail explicitly
without including their values in errors. Defaults apply only when a setting is
absent. URL credentials, query strings and fragments are rejected.

All `VITE_*` values are public and can end up in the browser bundle. Never put
credentials, private tokens or database URLs in them. `API_PROXY_TARGET` is
consumed only by Vite's Node configuration. Restart Vite after changing its env;
production browser settings require a rebuild. If you change the server port,
update the local proxy target to match. Relative API prefixes are also used by
the dev/preview proxy; `/backend`, for example, proxies `/backend/health` to
the API's `/health` endpoint. Cross-origin API URLs additionally need
an appropriate server CORS policy; this scaffold uses the same-origin proxy.

### Agent env guard

`.gitignore` excludes `.env*` at every depth except `.env.example`. Git ignore
rules are not a read-permission mechanism. The supported Copilot command hook
in `.github/hooks/env-guard.json` denies explicit env paths, patch targets,
common environment dumps, unsafe broad shell scans and filesystem aliases to
protected env files. It never reads env contents and never grants permission
for allowed calls; those continue through normal host permission checks.
The app config in `.github/github-app.yml` and Copilot instructions also apply
the restriction to delegated agents.

Review and accept repository configuration/customizations in the app and start
a fresh session to load these hooks. This session's scripted checks validate
the hook protocol; they do not bypass host trust or prove an existing session
has reloaded the hook.

This is a guardrail, not OS-level isolation: other clients may not run Copilot
hooks, command obfuscation or arbitrary scripts can escape static inspection,
and Copilot command-hook timeouts fall through to normal permissions. Keep
secrets outside agent-readable execution environments when strict isolation is
required. Do not disable the hook to work around a denial.
`pnpm test` uses only synthetic values, fake-file fixtures and public examples;
it does not inspect real dotenv files.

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

## Next agent-environment stages

The next stage is role definitions, not spawning a large agent workflow now:
an orchestrator scopes and assigns work; UI/server/game implementers load their
FSD/NestJS/Phaser skills; a designer uses level, camera, asset and game-feel
guidance; read-only reviewers check correctness and architecture.
Then add a bounded handoff loop: requirements -> design -> implementation ->
tests/build -> review -> fixes. Shared env restrictions, completion evidence
and explicit publishing/merge permissions apply to every role. These roles and
the autonomous workflow are not implemented by the env foundation.
