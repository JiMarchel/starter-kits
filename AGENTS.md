<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `bunx --no-install --package @tanstack/intent intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Project Skills (required)

Two local skills define this starter kit's conventions:

- `.agents/skills/feature-sliced-design/SKILL.md` — read before changing folder structure, slices, layers, or import direction.
- `.agents/skills/shadcn/SKILL.md` — read before adding or changing UI components, styling, or `components.json`.

Neither appears in `intent list` (Intent only lists skills from npm packages). If your tool does not load skills from `.agents/skills/` automatically, read both files directly.

Before reporting a change as done, run the gates: `./node_modules/.bin/tsc --noEmit`, `bun run lint`, `bun run lint:fsd`, `bun run build`.
