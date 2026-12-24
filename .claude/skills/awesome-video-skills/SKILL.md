---
name: awesome-video-skills
description: A directory of 570 open-source Claude Code / Codex skills and toolkits for making video (shorts, editing, explainers, promo, avatars, motion graphics, scripts), each security-graded, with a curated content-creation shortlist and a searchable data file. Use when the user asks "is there a skill/tool for making or editing X video", wants to find, compare or pick a video skill, or before building a video workflow from scratch.
---

# Awesome Claude Video Skills (directory)

Snapshot of https://github.com/zhuyansen/awesome-claude-video-skills (CC0 list; data refreshed 2026-11-28 from agentskillshub.top). This is a **catalog, not a skill pack**: nothing here installs by itself. It tells you what exists and which to pull in.

## When to use
- "Is there a skill for [faceless shorts / talking-head editing / explainers / avatars / captions]?"
- Choosing between video tools, or checking whether a good one already exists before building.
- Finding script, shot-analysis or "decompose a viral video" tools.

## How to use
1. Check this vault first: `SKILLS.md` already has HyperFrames, Remotion, motion-graphics, claude-shorts, clipify, cut-video, phone-video-editor, caption-engine, reel-framework and more.
2. Start with `references/content-creation-shortlist.md` (top 10 security-"safe" repos each for Shorts & social, Editing, Scripts & learning, Avatars).
3. For anything else, search `references/all-repos.tsv` (columns: repo, stars, category, security grade, license, description):
   `grep -i "caption" references/all-repos.tsv | sort -t$'\t' -k2 -nr | head`
4. Before recommending an install, check the repo's README and license yourself and prefer security "safe". Installing from outside means copying it into `.claude/skills/<name>/` per the vault rules and adding a row to `SKILLS.md`.

## What the list's own test found (2026-10-11, 16 skills, same 15-second promo)
- All 16 passed four basic checks, and so did Claude Code with no skill (4.4 min). A skill earns its place with a look, a workflow, or footage to edit.
- Picks: explainroo (fastest finished film, 2.0 min), onetake (one idea running through, 8.5 min), remotion-dev/skills (reliable rendering, 4.5 min).
- Known trade-offs: hyperframes was slowest (23.5 min) but gives its own look; Barty-Bart/motion-graphics is built for talking-head footage.

## Categories (repo counts)
Frameworks & toolkits 102, Promo & demos 106, Explainers 99, Editing 69, Shorts & social 74, Avatars 9, Stories & animation 38, Motion graphics 42, Scripts & learning 10, Music videos 21.

## Caveats
- Star counts and security grades come from a third-party grader reading READMEs, not a code audit.
- Many entries are Chinese-language or Codex-first; check the target works with Claude Code.
- Descriptions in the TSV are truncated to 160 characters. Open the repo for detail.
