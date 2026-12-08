# QA rubric: talking-head reel

Score honestly. Anything marked MUST that fails blocks delivery. Anything Claude cannot check directly is listed as a handoff to the human with a timestamp.

## A. Script (before any editing)
MUST
- [ ] One named viewer and one job (REACH or LEAD) written at the top.
- [ ] Value promised within 3 seconds and delivered by 5 to 10 seconds.
- [ ] A specific number, name or date in the first line (scholarship reels: a verified one).
- [ ] Beats present: hook, super hook, open loop, bodies with rehooks, payoff, one CTA. Open loop and payoff were written before the hook.
- [ ] Every line passes the fluff test and the 10-year-old test; average sentence under about 9 words.
- [ ] Every fact, amount and deadline traces to a verified source; claims we cannot prove are removed or labelled.
- [ ] The likely objection is disarmed in one line where it lands.
SHOULD
- [ ] Line 1 makes line 2 necessary, line 2 makes line 3 necessary.
- [ ] A fresh loop opens at roughly 60 to 70 percent of the runtime.
- [ ] The strongest body point is first; the payoff is the most rewatchable moment.
- [ ] The video is useful even if the viewer never comments or DMs.

## B. Edit
MUST
- [ ] First 3 seconds: engineered hook (text super, pattern interrupt, motion); frame 0 checked as an image.
- [ ] No frame held static longer than about 3 seconds unless the speaker is talking and a caption, zoom or sound keeps changing; no perfectly even rhythm.
- [ ] Tight-cut check passed: no audible breath or gap between clips or inside clips (`tight-cut-spec.md` verification).
- [ ] Faces safe: eyes in the upper third, no graphic over the mouth or eyes during speech.
- [ ] All text inside the safe area (about 80 px sides, 100 px top/bottom at 1080 wide; middle ~75% vertically).
- [ ] Captions match the script word for word (names and numbers hand-checked) and are readable at phone size.
- [ ] Only real numbers on counters or proof graphics.
- [ ] Voice is the loudest element; SFX and music sit under it; meme cues allowed throughout including the first 7 seconds when they match; none on sensitive subjects; none that mask a hook word.
- [ ] Footage passes the shoot checklist (light, clean audio, eye-level framing, no personal info visible).
SHOULD
- [ ] A-roll has zero audible gaps (see tight-cut standard); no deliberate silent beats.
- [ ] B-roll or graphic cutaway lands on the spoken word it illustrates.
- [ ] Ending reads as a loop or a clean payoff; the final frame works as a thumbnail or loop point.

## C. Conversion layer (LEAD reels only)
MUST
- [ ] Ending loop is closed fully in the caption, with real value, not a tease.
- [ ] Keyword is unique, spelled out, and what they get is named.
- [ ] Deliverable exists, is verified, and is also available outside the comment.
- [ ] No personal data collection from under-18s without human review.
- [ ] Automation tested end to end before posting.

## D. Technical (measured, not felt)
- [ ] `ffprobe`: 1080x1920 (9:16), expected fps and duration, h264/aac.
- [ ] Spot-check frames at hook, each beat, each cutaway, CTA, last frame (viewed).
- [ ] Audio measured (loudnorm integrated level near the platform target; no clipping); 5 timestamps handed to the user for headphone check.
- [ ] Licences for every sound, font, image and clip recorded; `CREDITS.txt` present.

## E. Independent watch
- [ ] Run the finished render through `watch` with the question: "Where does attention likely drop, is the hook clear in 3 seconds, and what is unclear?" Record the answer in the log. It is an outside reading, not proof.

## F. Handoff block (write this in every delivery)
1. What was checked by measurement (list).
2. What Claude could not judge (hearing, emotion, comic timing) with up to 5 timestamps for the human to check.
3. Which values are unmeasured assumptions (style pack values from an AI description, time budget).
4. What to log after posting (the metrics in `results-log.md`).
