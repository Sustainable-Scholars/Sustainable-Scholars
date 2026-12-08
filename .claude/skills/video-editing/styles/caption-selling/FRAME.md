---
# ============================================================================
# FRAME.md — caption-selling (conversion talking-head)
# Added in the Sustainable Scholars vault. Source: Instagram reel
# https://www.instagram.com/reel/Dgf5ciHoV_q/ ("Caption Selling", ~61 s),
# described scene by scene by vidIQ's AI watcher on 2026-12-08.
# EVERY VALUE BELOW IS FROM THAT AI DESCRIPTION, NOT MEASURED FROM FRAMES.
# Treat as a starting point; calibrate (see "Calibrate before you trust it").
# Sizes are authored in cqw/cqh against the frame (1cqw = 10.8px at 1080 wide).
# ============================================================================

colors:
  # Grounds: the speaker's own footage is the ground. Overlays sit on top.
  bg: "#000000"            # fallback ground for title cards / freeze frames
  bg-deep: "#0b0b0b"       # quiet alternate for UI-card stages
  surface: "#ffffff"       # phone mockups, cards, comment sheet
  fg: "#ffffff"            # caption text
  ink: "#000000"           # text stroke and shadows
  muted: "#b8b8b8"         # secondary text

  # Accents — ONE highlight color per reel, on the key word only.
  accent: "#ffe600"        # default highlight (yellow)
  accent-alt-green: "#00ff66"
  accent-alt-cyan: "#00e5ff"
  alert: "#ff3b30"         # progress bars, warning moments (sparingly)

typography:
  caption:
    fontFamily: "Montserrat, Futura, system-ui, sans-serif"
    fontSize: "7.5cqw"       # centered caption block; tune on preview
    fontWeight: 900
    lineHeight: 1.0
    textShadow: "0 0.3cqw 0.8cqw rgba(0,0,0,0.15)"
    webkitTextStroke: "0.25cqw {colors.ink}"
  title-card:
    fontFamily: "Montserrat, Futura, system-ui, sans-serif"
    fontSize: "11cqw"        # 2-word topic title at the start
    fontWeight: 900
    lineHeight: 0.95
  ui-label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.6cqw"       # legibility floor for mockup text
    fontWeight: 600
  retro-header:
    fontFamily: "ui-monospace, monospace"
    fontSize: "3cqw"         # pixelated header accent, rare
    fontWeight: 700
    textTransform: "uppercase"

rounded:
  pill: "999px"
  card: "22px"
  phone: "36px"

spacing:
  frame-pad: "5cqw"
  frame-pad-short: "5.5cqh"
  card-pad: "2.4cqw"

components:
  caption-word-accent:
    textColor: "{colors.accent}"
    typography: "{typography.caption}"
    # entrance pop: scale 90% -> 105% -> 100% over ~4 frames
  highlight-strip:
    backgroundColor: "{colors.accent}"
    blendMode: "multiply"    # or add; ~70% opacity
    opacity: 0.7
    rounded: "0"
  phone-mockup:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.phone}"
    rotate: "-3deg to 5deg"
    shadow: "0 2cqw 4cqw rgba(0,0,0,0.30)"   # Y 20, blur 40, 30% (approx)
  script-doc:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    # lines: [HOOK] [BODY] [PROOF] [OPEN LOOP] [CTA]; highlight moves down the list
  comment-sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    # slides up from the bottom, keyword typed in
  metric-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    # REAL numbers only (see guardrails)
  arrow-callout:
    textColor: "{colors.accent}"
    # animated curved arrow toward where the caption sits
---

# FRAME.md — Caption Selling, at frame scale

> **Fast and graphic on a talking head. One highlight color. A change every ~2 seconds.**

## Overview

A conversion-reel look for talking-head videos whose job is comments, DMs or leads. The speaker's footage stays full-bleed, and the edit adds structure on top: big white captions with a thin black stroke and one highlight color on the key word, punch-in zooms, floating phone mockups and fake UI cards that show the point, and a short list of SFX. It is *not* a calm editorial look: use `vibe-life` for that. The copy it carries lives in the vault skill `caption-selling-playbook` (open-loop ending, 3-part caption).

**Craft bar**

- **Squint test:** the caption or the one graphic dominates; never two competing graphics.
- **Rhythm test:** a visual change (cut, zoom change, graphic or caption block) every 1.2 to 2.2 s; nothing static longer than about 2.5 s.
- **Restraint test:** one highlight color per reel; the glitch layer fires 1 to 2 times at most.

## Colors

The footage is the ground. White text with a black stroke is the default. Fire exactly one accent (yellow by default, or green or cyan) on the key word. `alert` red only for a progress bar or a warning beat.

## Typography

Bold sans-serif display (Montserrat Black, Futura Bold or similar), centered. Load local `@font-face` woff2 subsets at render time, never a CDN. Mockup labels follow the 1.4cqw legibility floor.

## Layout — The Frame

9:16 (1080×1920). Speaker in the middle band; captions centered; graphics overlay above or below the face (face-safe framing applies, see the editorial-look appendix). Title text at the start, two words plus an emoji, centered over the speaker.

## Elevation & Depth

Soft drop shadow on phone mockups only (about Y 20, blur 40, 30%). Retro glitch layer (RGB split plus scanlines) is an emphasis effect, not chrome.

## Components

- **caption-word-accent:** key word in the accent color, with an entrance pop.
- **highlight-strip:** marker rectangle over caption lines, one line at a time.
- **phone-mockup:** shows a reel, caption or comment screen at a slight tilt.
- **script-doc:** fake document listing the beats (HOOK, BODY, PROOF, OPEN LOOP, CTA) with a moving highlight.
- **comment-sheet:** native-looking comment sheet slides up and the keyword is typed.
- **metric-card:** count-up counters. Real numbers only.
- **arrow-callout:** at the end, points at where the caption sits.

## Motion & Timing

Punchy. Alternate 100% and about 112% scale on key phrases (punch-in), with a quick jump zoom (about 1.15x) on a claim or number. Graphics change on every beat boundary; the biggest graphic lands on the payoff or the CTA. Hard cuts masked by SFX. Average cut or state change every 1.2 to 2.2 s.

### Sound design (maps to the sfx-and-audio appendix)
Voice compressed, noise-gated, presence EQ; keep it dominant. Soft whoosh on each graphic slide; short pop or click on reveals; coin or cash sound only on real money moments; one low sub-bass hit on the big transition. Keep SFX under the voice; never stack three sounds on one event.

### Open-loop ending (matches `caption-selling-playbook`)
Last 3 to 5 seconds: say the gap line from the script ("it's in the caption"); show an arrow plus short text ("answer in the caption"); hold the final frame about 0.5 s with a slight freeze or zoom so it reads as a loop. Do not close the loop on screen. The caption closes it.

## Do's and Don'ts

**Do** keep one highlight color, show the beats on a script-doc graphic, use real numbers on metric cards, and rebuild mockups with our own brand.
**Don't** use floating fake-money counters (the source's "+$1,240" style) if they could read as real earnings for Sustainable Scholars; don't copy another creator's name, handle or branded graphics; no student or parent faces, names or private data in mockups; show scholarship deadlines and amounts only from verified rows.

## Aspect-Ratio Behavior

9:16 first. In 16:9 and 1:1 keep captions inside the safe area and the 1.4cqw floor.

## Calibrate before you trust it

The values above were not measured. Before locking this as a house style: (1) get the reel's MP4 (Instagram blocks downloads from this cloud environment, so the user must upload it); (2) run the `watch` skill with `--engine local --timestamps 0:03,0:16,0:31,0:45,0:51` and compare to this file; (3) count cuts over 15 s to confirm the 1.2 to 2.2 s rhythm; (4) correct any wrong value here.

## Mandatory: success interactions and pattern recognition

Same rule as `offer-packaging-positioning` section 8. Every reel edited with this style is logged in `styles/caption-selling/edit-log.md` and copied to `.claude/skills/offer-packaging-positioning/references/results-log.md`. Define success and failure signals before posting; compare against our own plain-edit reels; a pattern is CONFIRMED only after 3 consistent entries; review every 10 entries; never invent data; no personal data.
