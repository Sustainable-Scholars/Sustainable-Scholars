---
# ============================================================================
# FRAME.md — caption-selling (conversion talking-head)
# Added in the Sustainable Scholars vault. Source: Instagram reel
# https://www.instagram.com/reel/Dgf5ciHoV_q/ ("Caption Selling", ~61 s),
# described scene by scene by vidIQ's AI watcher on 2026-12-08.
# TOKENS BELOW STARTED FROM THAT AI DESCRIPTION. On 2026-12-08 the actual MP4 was
# downloaded and measured; see "Measured calibration (2026-12-08)" at the end of
# this file, which OVERRIDES any conflicting value above (caption size, weight,
# stroke, position, accent use, rhythm). Remaining unmeasured items are marked there.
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
    fontSize: "7.5cqw"       # SUPERSEDED: measured source is about 4.8cqw, semibold, no stroke (see Measured calibration)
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
- **House rules (user, 2026-12-08):** clips may run past 2.5 s while the speaker is talking, but cuts are zero-gap with no audible breaths (see `talking-head-reel-system/references/tight-cut-spec.md`); meme sounds are allowed throughout, including the first 7 seconds, when they match.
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

## Measured calibration (2026-12-08)

Source file: the reel downloaded directly (yt-dlp worked this time), 1080x1920, 30 fps, VP9 + AAC, 60.9 s. Measured with ffprobe, ffmpeg scene detection, 1 fps frame sheets, a full-resolution frame, loudnorm and a faster-whisper transcript. Eyeballed values are marked (approx). One reel only: one example, not a standard.

**Confirmed from the file**
- **Captions:** white, UPPERCASE, clean geometric sans at semibold weight (not Montserrat Black), no visible stroke or box. Cap height about 38 px (approx font size 52 px, about 4.8cqw). Block width about 570 px (about 52% of frame). Placed over the chest at about 46% of frame height (y about 885 of 1920), not bottom-third. 3 to 5 words per phrase, changing about every 0.8 to 1.6 s following speech.
- **No accent color on caption words** in the source. The yellow appears as a **marker highlight on the example caption text inside the phone mockup**, and as a small yellow "PROOF" tag. The "one accent word per caption" idea in the first draft was not observed: treat it as optional, not as part of this style.
- **Rhythm:** about 11 hard cuts (ffmpeg scene > 0.25) in 61 s, plus a graphic or mockup state change roughly every 1.5 to 3 s (from the 1 fps sheets). So hard cuts are about every 5 to 6 s; the speed comes from graphics, caption changes and mockup states, not from cutting the face. This is slower than the 1.2 to 2.2 s in the first draft for hard cuts.
- **Structure (timestamps approx):** 0 to 8 s hook with a title card "CAPTION [Instagram icon] SELLING" over a collage of creator faces; 8 to 16 s proof stack (Instagram caption mockup with floating "+$1,240 / +$3,415 / +$860", follower counter +1,746 then +10,000, "920K" view badge); 16 to 29 s step 1 (open loop): script-doc graphic with colored bars [HOOK] [BODY] [PROOF] [OPEN LOOP] [CTA] and an infinity icon, then a phone mockup showing the reel looping while the caption scrolls, "Average watch time 15s then 40s" cards; 29 to 33 s turn: "MORE REACH DOES NOT = MORE BUYERS" with a glitchy icon equation, then a **joke beat** (sombrero on the speaker, "EL CAPTION" in red/green); 33 to 56 s caption mockup built live: loop closure highlighted, a "90 DAYS" proof element, "I've taught this to over 300 students 1:1 <- PROOF" tag, the CTA line "Comment SPANISH and I'll send it to you" with a comment sheet typing the keyword; 56 to 61 s back to the speaker with captions, last line "check the caption", cut to end on the open loop.
- **The core device:** the reel **shows the caption it is teaching, on screen, as a phone mockup**, and highlights each part as the speaker names it. The mockup is the visual proof. When the background shows a graphic, the face footage is dimmed and blurred to about 30% so the card is the focus.
- **Audio:** integrated loudness about -14.3 LUFS, true peak about -0.7 dBTP, loudness range about 4.4 LU. Use as a mastering target.
- **Spoken pace:** about 160 words in 61 s (about 2.6 words per second).
- **Transcript on file:** matches the lessons already in the playbook (open loop, caption closes it with value, 2 to 3 proof lines, end on a second loop that needs a comment).

**New tricks worth adding to this style (hypotheses until our log confirms)**
1. **Show the real artifact on screen:** put the caption (or the deliverable) in a phone mockup and highlight it line by line as the beat is spoken.
2. **Dim and blur the face behind graphics** (about 30% brightness) so there is one focus.
3. **A single humour beat around the midpoint** (sombrero, "EL CAPTION") as a pattern interrupt before the final stretch. Keep it on brand.
4. **Proof stack early** (follower counter, view badge) within the first 16 s. For us, only real numbers, from our own accounts or verified sources.
5. **Slower hard cuts, faster graphics:** judge rhythm by visual changes, not face cuts.

**Still unmeasured**
- Exact fonts (identification needs the creator's template), exact colors of overlay cards, shadow values, easing curves and exact SFX files. Sample colors from the file when building the template; compare SFX by ear.

## Mandatory: success interactions and pattern recognition

Same rule as `offer-packaging-positioning` section 8. Every reel edited with this style is logged in `styles/caption-selling/edit-log.md` and copied to `.claude/skills/offer-packaging-positioning/references/results-log.md`. Define success and failure signals before posting; compare against our own plain-edit reels; a pattern is CONFIRMED only after 3 consistent entries; review every 10 entries; never invent data; no personal data.
