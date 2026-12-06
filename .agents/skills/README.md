# Project agent skills

Project-local copies from
[`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10),
pinned to commit `523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10`.
Installed with `skills@1.10.1` for GitHub Copilot in copy mode, including each
skill's companion files. Upstream skill files are unmodified.
See [LICENSE](LICENSE) and [NOTICE](NOTICE) for this collection's attribution
and Apache-2.0 terms. The two framework skills below have separate MIT terms.

Additional framework sources, also installed with `skills@1.10.1` in copy mode:

| Skill | Pinned source | License declaration |
| --- | --- | --- |
| `feature-sliced-design` | [feature-sliced/skills](https://github.com/feature-sliced/skills/tree/5e95aaebb84541742686e56352b7569acf4306f1), `5e95aaebb84541742686e56352b7569acf4306f1` | MIT in upstream README, preserved in [licenses/feature-sliced-README.md](licenses/feature-sliced-README.md) |
| `nestjs-best-practices` | [Kadajett/agent-nestjs-skills](https://github.com/Kadajett/agent-nestjs-skills/tree/3986e0cede33958e000f959031cbee0cd83c2941), `3986e0cede33958e000f959031cbee0cd83c2941` | MIT in the unchanged skill's frontmatter |

Neither framework source includes a standalone license file at these revisions.
See [licenses/MIT.txt](licenses/MIT.txt) for the declared MIT terms.
All upstream skill files, reference files and evaluation cases are unmodified.

These are agent guidance, not application dependencies. Copilot supports
project-local `.agents/skills`; other supported agents can discover the same
copies. Installed does not mean every skill is loaded on every task: the router
selects game-development skills, while the host can match FSD and NestJS skills
by their descriptions, through normal skill-loading and trust mechanisms.
Restart or open a new session if the client does not refresh its skill
catalog automatically.

## Selected scope

| Area | Skills |
| --- | --- |
| Routing | `router` |
| Phaser | `phaser-core`, `phaser-arcade-physics` |
| Movement and feedback | `input-systems`, `physics-tuning`, `camera-systems`, `game-feel` |
| Content and progression | `rpg`, `dialogue-systems`, `level-design`, `procedural-gen`, `save-systems` |
| AI | `game-ai`, `ai-behavior-trees-utility-ai` |
| Presentation | `game-ui-ux`, `audio-design`, `shader-programming`, `create-game-assets` |
| Performance and workflow | `performance-optimization`, `game-docs`, `prototype-fast` |
| React architecture | `feature-sliced-design` |
| Server architecture | `nestjs-best-practices` |

This includes plausible future RPG needs, not just the initial scaffold.
Other engines, unrelated genre templates, game-jam and store-publishing skills
are intentionally excluded. There is no Phaser/NestJS multiplayer skill in this
subset; networking still needs project-specific design.

## Project-specific interpretation

Keep the installed Phaser 3.90 API unless a migration is explicitly requested;
many upstream examples target Phaser 4, Godot or Unity. Translate concepts to
the actual TypeScript/Phaser API rather than copying incompatible examples.
React UI uses pragmatic FSD; Phaser lives in `apps/web/src/game`. Workspace
`packages/shared` holds framework-independent contracts, not mutable runtime
objects or persistence models.
FSD's placement/import rules apply to React UI; the separate `game` module is
an intentional project boundary, not a slice to move into FSD entities.
NestJS guidance applies to `apps/server`. Its TypeORM examples are conceptual:
PostgreSQL/Prisma remains the intended persistence stack. Do not introduce
TypeORM, microservices or repository abstractions merely because the skill
contains examples of them.

World, top-down locations and horizontal battle strips are separate navigation
levels. Battle strips have limited depth movement; platformer mechanics are not
implied. The server is authoritative for online gameplay and progression.
Save-system guidance is not permission to store authoritative character state
in browser storage. Likewise, client-side hit-stop must not pause the server.

Bundled scripts and references are available on demand, not automatically run.
Do not install optional asset tools, generate assets, send files to services or
publish anything just because a skill describes such a workflow. Follow the
current task, applicable permissions and repository architecture.

## Updating

Use an explicitly reviewed upstream revision, preserve the selection above,
and include companion files plus applicable license declarations and notices.
A normal installation of the game-development set uses:

```sh
npx skills@1.10.1 add \
  https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 \
  --agent github-copilot --copy --yes \
  --skill router --skill phaser-core --skill phaser-arcade-physics \
  --skill input-systems --skill physics-tuning --skill camera-systems --skill game-feel \
  --skill rpg --skill dialogue-systems --skill level-design --skill procedural-gen --skill save-systems \
  --skill game-ai --skill ai-behavior-trees-utility-ai \
  --skill game-ui-ux --skill audio-design --skill shader-programming --skill create-game-assets \
  --skill performance-optimization --skill game-docs --skill prototype-fast
```

Install the two framework skills independently:

```sh
npx skills@1.10.1 add \
  https://github.com/feature-sliced/skills/tree/5e95aaebb84541742686e56352b7569acf4306f1 \
  --agent github-copilot --copy --yes --skill feature-sliced-design
npx skills@1.10.1 add \
  https://github.com/Kadajett/agent-nestjs-skills/tree/3986e0cede33958e000f959031cbee0cd83c2941 \
  --agent github-copilot --copy --yes --skill nestjs-best-practices
```

These installations used the corresponding pinned GitHub archives as local
sources because the environment's Git template restriction prevented the CLI
from cloning.
The generated local-source lockfiles were omitted because they referred to
temporary session directories; the committed copies and revisions above do not
depend on those directories. Do not disable Git template protections to update
skills. Compare the installed files against the selected revision and review
upstream changes before use.
