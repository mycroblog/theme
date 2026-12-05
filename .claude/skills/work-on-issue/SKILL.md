---
name: work-on-issue
description: Take one or more GitHub issues of mycroblog/theme (or an epic's children, in order) from plan to pull request. Use when asked to work on, implement, or fix an issue by number.
---

# Work on an issue

Issues are the plan. Do the work the issue describes, no more.

1. **Read.** `gh issue view <n> --comments`. For an epic, take its unchecked children in order. If the issue is
   unclear on something expensive to undo, ask in the issue and stop; decide what is cheap to undo and say so in the
   pull request.
2. **Branch.** `git switch -c <type>/<n>-<slug> main`.
3. **Change.** Follow AGENTS.md. For themes: `bun run new <id>`, edit, `bun run validate <id>`, look at it with
   `bun run dev` (`/themes/<id>`). For the site: `bun run dev`; for screenshots: `bun run build && bun run screenshots`.
4. **Check.** `bun run check` must pass. For a change to the preview, look at the screenshots of two themes in both
   schemes before you open the pull request.
5. **Commit.** Conventional Commits naming the issue: `feat(themes): add matcha (#3)`.
6. **Pull request.** `gh pr create` with `Closes #n` (or `Refs #n`), a summary, the decisions you made, and anything the
   decider must decide. Then update the epic's checklist.
7. **Follow-ups.** Anything found but out of scope becomes a new issue, linked from the pull request.
