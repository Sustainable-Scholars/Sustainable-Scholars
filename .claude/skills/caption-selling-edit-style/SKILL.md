---
name: caption-selling-edit-style
description: Visual and audio edit recipe for a fast, graphic-heavy talking-head reel in the "Caption Selling" style: cut rhythm, punch-in zooms, bold captions with one highlight color, floating phone mockups and fake UI cards, retro glitch emphasis, SFX map, and the shot list for an open-loop ending. Use when editing or briefing an editor/AI tool on a talking-head conversion reel (Vyra, Remotion, HyperFrames, CapCut), or when asked to "make it look like the caption selling reel". Pair with caption-selling-playbook for the copy.
---

# Caption Selling: Edit Style

Source: Instagram reel https://www.instagram.com/reel/Dgf5ciHoV_q/ (about 61 s), described scene by scene by vidIQ's AI watcher on 2026-12-08. **Every value below (hex colors, zoom percentages, font names, SFX choices, cut timings) comes from that AI description, not from our own frame measurement. Treat them as starting points and calibrate (see "Calibrate before you trust it").** Copy and caption structure live in `caption-selling-playbook`.

## When to use
- Editing a talking-head reel whose job is conversion (comments, DMs, opt-ins).
- Briefing Vyra, Remotion, HyperFrames or CapCut on the look.
- Reviewing a cut for pacing: is anything static for more than about 2.5 seconds?

Not for: calm, long-form or documentary edits.

## Pacing and framing
- A visual change every **1.2 to 2.2 seconds** (cut, zoom change, new graphic or new caption block). Nothing static longer than about 2.5 s.
- Alternate **100%** and about **112%** scale on key phrases (punch-in) without changing the camera angle. A quick jump zoom on the beat (about 1.15x) for a claim or a number.
- Graphics change on every beat boundary, and the biggest graphic lands on the payoff or the CTA. Consistent with `reel-framework`.

## Captions and text
- Bold sans-serif display font (Montserrat Black, Futura Bold or similar). Centered, large.
- White text with a thin black stroke or a soft shadow. One highlight color for the key word only: yellow `#FFE600`, green `#00FF66` or cyan `#00E5FF`. Use one per reel.
- Entrance pop: scale about 90% to 105% to 100% over about 4 frames.
- Title text at the start with an emoji or two, centered over the speaker (e.g. the topic in two words).

## Graphics library (build once, reuse)
| Graphic | Use | Notes from the source |
|---|---|---|
| Floating phone mockup | Show a reel, caption or comment screen | Slight tilt (-3 to 5 degrees), soft drop shadow (about Y 20, blur 40, 30% opacity) |
| Fake script doc | Show the beat structure (HOOK, BODY, PROOF, OPEN LOOP, CTA) | Highlight moves down the list to the beat being discussed |
| Highlight strips | Mark caption lines one by one | Solid color rectangle, Multiply or Add blend, about 70% opacity |
| Comment sheet slide-up | Show the keyword CTA being typed | Mimics the native comment sheet; type the keyword |
| Metric cards | Views, follows, watch-time counters | Count up; only with **real** numbers (see guardrails) |
| Retro glitch layer | Emphasis on one or two moments only | RGB split plus scanlines; do not use all the way through |
| Arrow call-out | "Check the caption" at the end | Animated arrow pointing at where the caption sits |

## Sound design
- Voice: compressed, noise-gated, with presence EQ. Keep it dominant.
- Soft whoosh on each graphic slide or screenshot move. Short pop or click on graphic reveals. A coin or cash-register sound only on money moments. A low sub-bass hit on the one big transition.
- Keep SFX quiet under the voice. Do not stack three sounds on one event.

## Open-loop ending (matches the playbook)
1. Last 3 to 5 seconds: say the gap line from the script ("it's in the caption").
2. On screen: animated arrow plus a short text ("answer in the caption"). Hold the final frame about 0.5 s and freeze or zoom slightly so the video reads as a loop.
3. Do not close the loop on screen. The caption does that.

## Build checklist (any editor)
1. Cut silences and tighten the speech first (`cut-video` or `video-editing-skill`), then add structure.
2. Map the script beats to the timeline: Hook, Body, Proof, Open loop (see `reel-framework`).
3. Add captions (`remotion-captions` or `omnicaptions-*`), with the highlight color.
4. Add punch-in zooms on key phrases, then graphics on beat boundaries.
5. Add SFX last, then check on phone speakers.
6. Export 9:16, then review: list each beat with its timestamp and flag anything static.

## Guardrails
- Real numbers only on metric cards and proof graphics. No fake money counters, fake follower gains or fake comments presented as ours. The source's "+$1,240" style floating figures are decoration there; do not copy them if they could read as real earnings for Sustainable Scholars.
- Do not reproduce another creator's name, handle or branded graphics. Rebuild the mockups with our own brand.
- No student or parent faces, names or private data in mockups.
- Scholarship deadlines and amounts on screen only from verified rows.

## Calibrate before you trust it
The values above were not measured. Before locking this as the house style:
1. Get the video file (the user can upload it; Instagram blocks download from this environment).
2. Run `watch` with `--engine local --timestamps 0:03,0:16,0:31,0:45,0:51` and compare to the table. Correct any wrong value here.
3. Count cuts over 15 seconds to confirm the 1.2 to 2.2 s rhythm.

## Mandatory: success interactions and pattern recognition
Same rule as `offer-packaging-positioning`. Every reel edited with this style is logged in `.claude/skills/offer-packaging-positioning/references/results-log.md` with the style elements used (cut rate, zoom, highlight color, SFX level, graphics count) and real metrics (average watch time, retention at 3 s and at the end, comments, saves, follows). Define success and failure signals before posting; compare against our own non-styled reels. A pattern is CONFIRMED only after 3 consistent entries; review every 10 entries; never invent data.

Hypotheses (not confirmed): (E1) a cut or visual change every about 2 s raises average watch time vs slower edits; (E2) one highlight color on the key word raises retention vs plain captions; (E3) the glitch layer helps only when used on 1 to 2 moments. Track them in `references/edit-log.md`.
