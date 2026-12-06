# Game-development agent skills

Project-local copies from
[`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10),
pinned to commit `523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10`.
Installed with `skills@1.10.1` for GitHub Copilot in copy mode, including each
skill's companion files. Upstream skill files are unmodified.
See [LICENSE](LICENSE) and [NOTICE](NOTICE) for attribution and Apache-2.0 terms.

These are agent guidance, not application dependencies. Copilot supports
project-local `.agents/skills`; other supported agents can discover the same
copies. Installed does not mean every skill is loaded on every task: the router
selects the relevant subset through the agent's normal skill-loading and trust
mechanisms. Restart or open a new session if the client does not refresh its skill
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
and include companion files plus LICENSE/NOTICE. A normal installation uses:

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

This installation used the same pinned GitHub archive as a local source because
the environment's Git template restriction prevented the CLI from cloning.
The generated local-source lockfile was omitted because it referred to a
temporary session directory; the committed copies and revision above do not
depend on that directory. Do not disable Git template protections to update
skills. Compare the installed files against the selected revision and review
upstream changes before use.
