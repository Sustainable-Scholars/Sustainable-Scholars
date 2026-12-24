# Shared brief: faceless YouTube playbook research (date: 2026-12-14)

## Goal
Reverse-engineer the path to the first 100,000 subscribers for a NEW faceless YouTube channel whose videos are
produced with Claude as the animator/generator (Claude Code building animation from code, Claude skills, etc.).
Target audience hypothesis: viewers aged 45-65 (US/English first). The channel owner may know NOTHING about the topic,
so topics must be researchable and fact-checkable by Claude.

## Definitions
- Red ocean: oversaturated, hard for newcomers to break out.
- Blue ocean: few competitors but also small audience.
- PURPLE ocean: a big, proven audience/demand (red-ocean-scale viewing) PLUS an under-served sub-topic/angle where
  small channels are still breaking out. We want niches with consistent growth over the last 30/60/90 days AND room to enter.

## Hard rules
- Only report facts you pulled from tools. Never invent numbers, channel names, or quotes. Mark anything inferred as INFERENCE.
- Every claim needs: source tool, video/channel id or URL, date pulled.
- Distinguish self-reported income claims (unverified) from measured data (views, subs, outlier score, durations).
- Small-channel evidence is the priority: channels with <= 50K subscribers (ideally <= 20K) whose videos got 100K+ views.
- No personal data about anyone. Do not contact anyone. Do not post or publish anything.
- Credits: vidIQ calls cost credits (outliers 5, youtube_search 5, transcript 5, watch short-form 10, keyword research varies).
  Stay under YOUR credit budget stated in your task. Check with vidiq_balance at the start and end and report credits used.
- Load deferred tool schemas first with ToolSearch (query "select:<tool name>") before calling any tool.
- Write your final deliverable to the file path named in your task (markdown, tables where useful) and ALSO return a concise summary.

## Already-known findings (do not re-pull; build on them)
Pulled 2026-12-14 via vidIQ outliers/search (topic: Claude + YouTube automation / animation), videoIds:
- EG9DXax7iPg Robbi Makes AI "Paper Billions with Claude (Free Skill)" 53K views 21x breakout. Rules: (1) real story with one huge number as hook,
  (2) real people as friendly cartoons, (3) every sentence gets a picture that moves. Six-stage Claude pipeline: ideas with sources -> script with per-line fact check ->
  cast+scene table -> images via Google Flow on green background -> voice (ElevenLabs) -> Claude assembles scenes with motion/text/SFX/music -> YouTube package. 14-20 min long-form, news-timed.
- suMOOVU0_co One Person Business: two styles (slideshow images vs "Claude animation" = motion graphics from code). Idea mining: outlier filter 500K+ views from channels <50K subs.
- OtbLL6OBNE4 Mr omi (1.78M views, 26.7K subs): measure references frame-by-frame at 30fps, three layers (script formula, visuals, measurement); script opens with a paradox, ~4 words/sec; Three.js/Blender 3D; parallel agents each get their own file copy.
- OG0Ki3N0JKw Cocajola: "In This Town" Roblox shorts; cuts every 3-4s; story comes full circle; Claude repeats same ideas for everyone so bring own ideas; honest RPM figures (shorts RPM ~$0.18-0.43).
- iJiBJAJRRkk Sanji: ranking-clip shorts; Google Trends says YouTube-automation search interest is falling; shorts RPM rising; 5-7 clips; daily posting.
Transcripts are saved as text in the Claude tool-results folder (ask the orchestrator if you need a path).
Instagram/TikTok: hook template "Claude + Shorts = $X/day" copied by many small accounts at 100-640x their median (unverified income claims).

## Output style
Plain, specific, evidence-first. Numbers with units. No hype.
