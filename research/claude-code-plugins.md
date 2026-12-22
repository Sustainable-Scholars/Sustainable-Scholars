# Claude Code plugins to consider

Plugins and skill repos found in reference reels, each checked on GitHub itself. Their skill text (no hooks or scripts) was copied into `.claude/skills/` on 2026-12-22; each folder has a SOURCE.md and LICENSE. Nothing was installed. Before installing a full plugin, read its files and run the vetting steps in `skills-sh-scout`.

## From @reelsuniai "25 best Claude Code plugins" (reel DhP1A7_Sokf, 2026-12-22)

The reel shows 5 plugins. The other 20 are only sent by DM to people who follow the account and comment PLUGIN, so they are not listed here.

Checked 2026-12-22 by reading each repo's README, `.claude-plugin/plugin.json` and skill files (shallow clone, nothing run). Stars are GitHub's count that day.

| # | Plugin | What it does | Repo | License | What's inside | Install in Claude Code |
|---|--------|--------------|------|---------|---------------|------------------------|
| 1 | Ponytail | Makes the agent write the simplest, shortest code that works (no extra abstractions), and leave one small test on risky logic. README claims -53% code, -41% time, -26% cost, -45% tokens (the author's own benchmark). | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (~218k stars) | MIT | 7 skills (ponytail, review, audit, debt, gain, help, task-to-pr), session hooks (JavaScript) and a status line | `/plugin marketplace add DietrichGebert/ponytail` then `/plugin install ponytail@ponytail` |
| 2 | Unslop | Turns AI-looking UI (purple gradients, glows, emoji labels, uneven spacing) into a designed interface. Works on React, Tailwind, HTML and CSS. | [heydamir/unslop](https://github.com/heydamir/unslop) (~33k stars) | CC-BY-4.0 (credit the author) | 1 skill, no hooks or scripts | `claude plugin marketplace add heydamir/unslop` then `claude plugin install unslop@heydamir` |
| 3 | Elephant Goldfish Model (EGM) | Google's plugin for planning and reviewing software: one agent holds full context (elephant), fresh-context reviewers check the plan (goldfish) before code is written. The reel's "thousands of Googlers use it daily" is not stated in the README. | [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) (~28k stars) | Apache-2.0 | 9 skills (egm, draft, review, review-loop, resolve, brainstorm, bootstrap, lite, drift-report) plus reviewer agents | `claude plugin marketplace add google/elephant-goldfish-model` then `claude plugin install egm@egm` |
| 4 | Agent Reach | Read-only tools so an agent can read YouTube transcripts, Reddit, GitHub issues, X posts, podcasts and web pages. LinkedIn is optional and Instagram is experimental; both need a login. | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) (~123k stars) | MIT | 1 skill plus a Python CLI and an MCP server | Local: `uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip` (see the repo's docs/install.md). Do NOT `pip install agent-reach`: the README says the PyPI package with that name is an unrelated project. Only official site: agent-reach.ai |
| 5 | Claude Code Setup (Anthropic) | Scans a codebase and recommends the hooks, skills, subagents, plugins and MCP servers worth adding. | [anthropics/claude-plugins-official, plugins/claude-code-setup](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-code-setup) | Apache-2.0 | 1 skill (claude-automation-recommender) with reference files | From Anthropic's official marketplace: `/plugin install claude-code-setup@claude-plugins-official` |

Look-alikes to avoid: several smaller repos reuse these names (for example other "ponytail" and "unslop" repos). Ponytail's author says to install only from `DietrichGebert/ponytail` or `@dietrichgebert/ponytail` on npm.
