---
name: talking-head-reel-system
description: Master system for making talking-head short-form videos (Reels, TikToks, Shorts) that are hard to scroll away from and deliver real value. Covers viewer psychology, script architecture (hook, loops, rehooks, payoff), the conversion layer (open-loop ending and caption), edit and caption craft, sound, engine choice (HyperFrames, Remotion, motion B-roll, ffmpeg), quality gates and a results log. Use when scripting, editing, reviewing or producing any talking-head reel, or when asked to make a video better or more engaging.
---

# Talking-Head Reel System

One file that carries the foundations, not just the formulas: how a viewer's mind works, how to structure a script, how to edit it so it holds attention, how to turn attention into leads, which engine to build with (HyperFrames or Remotion), and how to prove it worked. Built from the vault skills `content-principles`, `reel-framework`, `caption-selling-playbook`, `video-editing`, the Remotion skills, `motion-broll`, `sound-effects`, `scholarship-reel-engine` and the reels we have studied. Every section says where it came from. Claims from outside videos are the speakers' own and unverified; treat them as hypotheses until our log confirms them.

## How to use this (read first)
1. **Hierarchy when rules clash:** viewer principles beat formulas; formulas beat taste; the conversion layer sits on top of a video that already holds attention; the engine only executes the plan. A script that breaks a formula and is genuinely compelling beats one that ticks every box and isn't (`content-principles`).
2. **Order of work:** Part 1 pre-flight, then Part 2 script (write 3 hook variants, `references/diagnosis-and-testing.md`), then `references/production-and-delivery.md` before recording, then Part 3 conversion layer, then Part 4 and 5 edit, then Part 6 gates, then Part 7 log and the post-mortem.
3. **The formulas are scaffolds for checking a draft, not templates to fill.** If the script would still work with the subject swapped out, it is formula mode: throw it out and restart from the viewer.
4. **Be honest about what you could not check.** Claude cannot hear or truly feel pacing. Measure what can be measured (frames, durations, word counts, audio levels) and hand the user specific timestamps to check by eye and ear.

## Part 1. Foundations: how the viewer's mind works (pre-flight)
Source: `content-principles`. Answer these for the specific idea before writing a word.
1. **Who is the one person?** Write as if sending the video to one specific person. Put specificity in the object ("a $2,800 Airbnb"), never in the audience label ("if you're a founder").
2. **Value and time cost.** Every scroller asks: is this valuable, and how much time will it cost? The opening makes value feel big and cost feel small. Naming the cost can help ("six objections in 60 seconds").
3. **What is the gap?** The gap between what you know and what they know is the product. No gap, no video.
4. **Is it one of one and legible in ten words?** If the idea takes thirty words, it is muddy or not new yet. Apply the 10-year-old test to every important line: simplify the sentence, not the idea.
5. **Is there a number, name or date instead of a broad summary?** "45 days ago" beats "a while back".
6. **Does line 1 sell line 2, and line 2 sell line 3?** Short form is judged line by line. If a line does not make the next necessary, the rest is never heard.
7. **Which loop is the viewer holding, and when does the next one open?** The hook is the first loop. Open it before explaining. Never let the last loop close before another opens (a fresh loop at roughly 60 to 70 percent of the way). The viewer must be the one holding the question. Never deflate a loop you opened.
8. **Value promised in 3 seconds, value delivered by 5 to 10 seconds.** Platforms test each video on a small sample first; the opening is what the distribution system measures.
9. **Fluff test:** does this line serve what the hook promised? If not it goes, even a favourite line. Average sentence under about 9 words holds better than 16 plus (`content-principles`).
10. **Which objection does this video provoke?** ("this is an ad", "this won't work for me", "this takes 40 seconds to get to the point"). Disarm it in one line right where the doubt lands.
11. **What is the frame doing?** It is how long any one frame is held, not face versus screen. A pure talking head with no cutaways is usually weakest; the same footage in several short visits beats one long visit. Cuts refresh attention, loops create it. Write more distinct beats and the edit gets more places to cut.

## Part 2. Script architecture
### The beats (source: `reel-framework`, learned from kierzacporter)
| Beat | Job |
|---|---|
| Hook | The feeling that stops them (first line, felt not just heard) |
| Super hook | Earn the right to teach: why you are credible or why it matters |
| Open loop | Commit them to the end with a promise that only pays off at the finish |
| Body 1 | Real value |
| Rehook | "Okay, one more" |
| Body 2 | Real value |
| Rehook | "Okay, one more" |
| Body 3 | Real value |
| Payoff / CTA | Close the loop, better than promised, then one clear call to action |
Three bodies with rehooks is the default; cut to two bodies for about 30 seconds. Never drop the open loop or the payoff. **Write the open loop and payoff first, then the bodies, then the hook last.**

Time budget for a 45 to 60 second reel (my adaptation, test it): hook 0 to 3 s; super hook 3 to 8 s; open loop by about 12 s; bodies about 10 s each with a rehook line between; payoff and CTA in the last 6 to 8 s. First genuinely useful or surprising information lands by 5 to 10 s.

### Hook toolkit (all hypotheses from the speakers; test them)
- **Super hook, three lines as one hook inside about 5 to 10 s** (source: TikTok coaching reel in `reel-framework/references/super-hook-formula.md`): (1) pain point that calls out the ideal viewer, (2) social proof or a named authority group the viewer trusts, (3) a rehook that is a small flaw or catch, not a big claim ("but there is one annoying thing about it").
- **S.T.O.R.E.** (talking-head "yap" reel, `references/store-method.md` in `reel-framework`): Shocking opener, Text hook that complements it, Order (most to least interesting so early viewers stay), Retention (every cut earns its place), Element (an ending worth rewatching). It has no super hook or open loop; keep those.
- **Four-step hook: Calibration, Paradox, Breadcrumb, Immersion** (Instagram hook-teaching reel by a content agency owner; speaker's claim, unverified, see `references/four-step-hook-formula.md`): zoom the topic to a problem the viewer already has, remove the fixes they reach for so the solution sounds impossible, hint at the answer without giving it, then swap plain words for pictureable ones ("lying awake at 3am"). Fill-in template and Sustainable Scholars draft hooks are in the reference. Use it as one of the three hook variants in the A/B plan.
- **3-Yes** (Instagram growth 3-step reel): pain and problem in 1 to 3 seconds so the viewer says "that's me"; proof so they say "I believe you"; payoff so they say "this helped me".
- **Three retention triggers** (same reel): open loops, pattern interrupts (change angle, B-roll, graphics), mini payoffs throughout.
- **Signature series** (same reel, hypothesis for us): one repeatable format with a fixed title card, linked episodes. Not covered by the other beats.

### Known tension: Order vs payoff
S.T.O.R.E. says order the middle from most to least interesting; the beats say build to a payoff. Resolve it like this: put the strongest body point first to keep early viewers, but make the Payoff and Element the most rewatchable moment, and open a fresh loop before the viewer feels done.

## Part 3. The conversion layer (when the job is comments, DMs or leads)
Full playbook: `caption-selling-playbook`. Core in five lines:
1. Pick one job per reel: REACH (send CTA, new viewers) or LEAD (keyword CTA, DMs). Default to LEAD only if the deliverable exists, is verified and the automation is tested.
2. End the video on an open loop that points to the caption; close it fully in the caption with real value.
3. Caption: loop-closing answer (keyword in the first ~125 characters), 2 to 3 lines of real proof, one unique keyword CTA that says what they get. The deliverable must also exist outside the comment; the reel must be useful with zero comments (engagement-bait risk, per Meta's spam policy).
4. Do not mix `caption-engine` (discovery, never states the lesson) and caption selling (conversion, closes the loop) in one caption.
5. Instagram's top ranking signals, as reported from its head Adam Mosseri: watch time, likes, sends. Track sends per reach (shares/reach as proxy), likes per reach and average watch time against our own baseline.

## Part 4. Edit and caption craft

### Tight-cut standard (user rule, 2026-12-08)
No audible breath, gap or room tone between one clip and the next, and none inside a clip either. Spec in `references/tight-cut-spec.md`: cut on the last consonant, start on the attack of the next word, zero gap, micro audio crossfade to stop pops, then verify by measurement.

Sources: `video-editing` (HyperFrames editorial look), `reel-framework`, reels in `research/reel-styles.md`, the caption-selling style pack. Choose a **style pack by job**: calm editorial look (`vibe-life`) for teaching; `caption-selling` pack for conversion.

### Rhythm ladder
`reel-framework`: a new visual or line every 3 to 5 seconds. `video-editing`: cuts as fast as 0.2 s when the energy demands, never metronomic 1 s cuts. Caption-selling source reel (measured from the MP4, 2026-12-08): hard cuts about every 5 to 6 s, but a graphic, mockup or caption change every 1.5 to 3 s; captions 3 to 5 words, 0.8 to 1.6 s each. My synthesis, now consistent with that measurement: count visual changes (graphic, caption, mockup, cut), not just face cuts, and default to one every 2 to 3 s; speed up on claims and numbers, slow only for a story beat or emotion; never hold one frame past about 3 s while nothing is changing, EXCEPT while the speaker is talking: clips may run longer when the speech carries the moment, as long as captions, punch-zooms or sound keep changing; never a perfectly even rhythm. Verify with retention data, not feel.

### Craft rules (from `video-editing`)
- **Engineered hook (first 1 to 3 s):** text supers on top, a pattern interrupt, then a move into frame. Never open on a static talking head.
- **A-roll is the spine, B-roll covers and punctuates.** Cut B-roll over the A-roll's audio, not in silence. The stacked split (B-roll top, face bottom) with a seam caption is the workhorse; full-frame B-roll is the exception.
- **Face-safe framing:** eyes in the upper third, face centered in the panel; default 50% 50% crops are almost always wrong.
- **Eased camera motion only:** never linear, never jittery.
- **Captions:** kinetic, timed to the voice, one accent word per frame; one-word-at-a-time captions and a pinned headline banner for the whole video were used by the S.T.O.R.E. reel.
- **Visuals that carried studied reels** (`research/reel-styles.md`, frame review): fake story or phone UI as the screen graphics live in; callout arrows drawn on; label pills with the key word in an accent colour; checklist panels that type in line by line; big number counters; cutaways every 2 to 3 seconds back to the face; a persistent title with a checklist HUD that highlights the current item; an infographic curve drawn live over a small picture-in-picture face with full-screen face for emotional lines; stamps and word-by-word kinetic type.
- **Show the real artifact** (the caption or deliverable as a phone mockup, highlighted line by line as it is named), dim and blur the face to about 30% behind graphics, and place one humour beat around the midpoint (measured pattern from the caption-selling reel; test it).
- **Real numbers only on any counter, metric card or proof graphic.** No fake earnings, followers or comments presented as ours.

### Sound (from `sound-effects`, `video-editing`)
- Voice dominant; SFX quiet under it. A whoosh on a move starts about 2 frames early; a pop or click lands on the frame; a riser ends on the next hit; one impact for the biggest reveal.
- Use recorded sounds (the vault's `sound-effects` default kit is CC0), not oscillator beeps. Note: `video-editing`'s appendix teaches ffmpeg synthesis for SFX and `sound-effects` says never synthesize; prefer real recorded files and flag the conflict if a synthesized sound is used.
- **Meme sounds are approved** (user decision, 2026-12-08): meme sounds may be used throughout, including the first 7 seconds, wherever a clip genuinely matches the moment. Use the cue map and the hook-window plan in `references/sound-cue-library.md`. Licence is unverified: keep `CREDITS.txt`, test the first reel per platform for muting or flags, log any flag. Music still needs a confirmed source.
- Claude cannot hear: measure the exported file, then give the user 5 timestamps to check with headphones.

## Part 5. Choosing the engine
| Engine | Use when | Skill |
|---|---|---|
| HyperFrames | A script plus talking-head media and assets must become a finished 9:16 short with the editorial look | `video-editing` |
| Remotion | You want code-driven frames in React, an interactive Studio preview the user can edit, reusable components, or the Caption JSON pipeline | `remotion-*`, details in `references/remotion-path.md` |
| Motion B-roll | Talking-head video plus transcript, and you want continuous one-shape motion-graphic cutaways timed to spoken words | `motion-broll` |
| ffmpeg and Whisper | Plain trims, silence cuts, burned captions, speed or overlays on an existing file | `video-editing-skill`, `phone-video-editor`, `cut-video` |
Do not mix two render engines in one edit without a reason. Whichever engine: preview first, verify against the gates in Part 6.

## Part 6. Quality gates (before anything is called done)
Full rubric: `references/qa-rubric.md`. Summary:
1. **Script gate:** Part 1 answered for this idea; beats present; open loop and payoff written; every line passes the fluff and 10-year-old tests; claims verified or labelled; objection disarmed.
2. **Edit gate:** first 3 seconds checked on a frame; tight-cut check passed (no breaths or gaps); no static frame longer than about 3 s unless the speaker is talking and something else (caption, zoom, sound) still changes; faces safe; captions legible at phone size and inside the safe area; loops closed only in the right place; sound checked at 5 timestamps; render verified with ffprobe (9:16, duration, codec) and spot-check frames.
3. **Independent watch:** run the finished render through `watch` with the rubric as the question. It is an outside reading, not proof.
4. **Truth gate:** deadlines, amounts and results only from verified sources; no invented proof; no fake urgency.

## Part 7. Learning loop (mandatory success interactions and pattern recognition)
Same rule as the `offer-packaging-positioning` playbook, section 8. First read `references/results-log.md` here and lead with confirmed patterns. For every reel: before posting write the job (REACH or LEAD), success signals and failure signals; after posting log a row in `references/results-log.md` here, and add a short summary row to `.claude/skills/offer-packaging-positioning/references/results-log.md` using that file's own columns. Record hook type, beat structure, cut rate, caption style, engine, CTA, metrics with numbers, outcome (SUCCESS / FAILURE / MIXED / UNKNOWN) and evidence. A pattern is CONFIRMED only after 3 consistent entries; review every 10 entries and monthly; log failures with the same care; never invent data; no personal data about students or parents.

## Part 8. Sustainable Scholars specifics
- Audience: parents of high-school students and students themselves. Write in the buyer's own words, in settings they recognize (`meta-ads-playbook`). Decide per reel which person it is for.
- Formats that already worked for others (outlier research, `scholarship-reel-engine/references/formats.md`): deadline list with keyword CTA; faceless text list; essay story (real, permissioned only); search-hack screen recording; relatable POV; important / not important sorter; stat graphic; real-numbers money reel. Specific number or deadline in the first 3 seconds; proof on screen; one keyword CTA; low production.
- Deadlines and amounts only from verified rows (`scholarship-reel-engine` verification gate). Never "deleting in 24 hours" style urgency.
- Students may be under 18: no personal data in captions or logs; get a human review before collecting emails.
- Valuable beats entertaining-only: every reel should give the viewer something they can use today.

## Reference files
- `references/script-and-shotlist-template.md`: fill-in script and shot list (beats, time budget, edit decision list).
- `references/remotion-path.md`: the Remotion route end to end.
- `references/qa-rubric.md`: gates A to F with handoff block.
- `references/tight-cut-spec.md`: zero-gap cutting, breath removal, how to verify.
- `references/sound-cue-library.md`: functional and meme sound cue map, rules, licence handling.
- `references/diagnosis-and-testing.md`: 3-hook A/B, retention-curve diagnosis table, post-mortem, hook bank.
- `references/production-and-delivery.md`: shoot, audio, delivery, cover frame, publish and repurposing checklists.
- `references/four-step-hook-formula.md`: Calibration, Paradox, Breadcrumb, Immersion hook template, SS draft hooks, measured notes from the source reel.
- `references/instagram-agent-skill-comparison.md`: how this system differs from the Instagram agent skill, and what was adopted.
- `references/ig-agent-skill/hooks-26.json`: 26 named hook formulas (MIT, Jakeschincariol/instagram-agent-skill).
- `scripts/hookscore.py`: scores hook drafts (`python3 scripts/hookscore.py hooks.txt`). `scripts/beats.py`: times a script and flags long beats (`python3 scripts/beats.py script.txt --target 30 --wpm 156`). `scripts/caption.py`: 125-character feed preview and caption lint. Rule-based heuristics, not proof of performance.
- `references/postiz-trial-reels.md`: scheduling Instagram Trial Reels with Postiz, install options and limits.
- `references/results-log.md`: log, signals, hypotheses H-TH1 to H-TH15.

## Source map and confidence
| Section | From | Confidence |
|---|---|---|
| Part 1 | `content-principles` | The author's priors, not rules |
| Part 2 beats | `reel-framework` (kierzacporter) | Shared by the user as proven; time budget is mine |
| Hook toolkit | TikTok coaching reel, yap reel, Instagram growth reel, Instagram four-step hook reel (2026-12-09) | Speakers' claims, unverified |
| Part 3 | `caption-selling-playbook` and research | Mixed; see that file's source table |
| Part 4 | `video-editing`, `sound-effects`, `research/reel-styles.md` | Craft rules from skills; rhythm ladder is a synthesis |
| Remotion path | `remotion-*` skills (`references/remotion-path.md`) | Vendor-skill rules; items marked synthesis are mine |
| Part 5 | vault skills' own descriptions | n/a |
