# Instagram agent skill vs our talking-head-reel-system (2026-12-10)

Source reviewed: github.com/Jakeschincariol/instagram-agent-skill (MIT, 13 skills, last push 2026-09-13, about 12.8K stars at review time). Read from a shallow clone: the README, `ig-reel`, `ig-viral`, `ig-caption`, `ig-human`, `ig-audit`, `ig-profile` and the hook, rubric and voice files. The other seven skills (`ig-carousel`, `ig-story`, `ig-plan`, `ig-comment`, `ig-reply`, `ig-dm`, `ig-repurpose` are summarized from the README table only; see "Not yet read" below). Its claims about Instagram (for example the five-hashtag cap dated 18 Dec 2025, the 125-character caption preview) are the author's and unverified by us.

"Our skill" = `talking-head-reel-system`, which folds in `reel-framework`, `caption-selling-playbook`, `content-principles` and `scholarship-reel-engine` references, plus the separate `caption-engine` (discovery captions).

## Different in kind
| | Instagram agent skill | Our system |
|---|---|---|
| Scope | A whole Instagram account: 13 commands (reel, viral research, caption, carousel, story, profile, plan, humanizer, comments, replies, DMs, repurpose, audit) | One format done deeply: the talking-head short, from idea to render to post-mortem |
| Style | Many small skills, each one job, each with a command | One master file plus references, and separate vault skills for engines |
| Tools | **Five runnable Python scripts**: `hookscore.py` (scores a hook on length, specificity, stakes, front-load, address; flags dealbreakers), `beats.py` (times a script and flags a long hook, a beat over 4 s, no loop), `caption.py` (shows the 125-character feed preview and lints), `humanize.py`, `detect.py` | Mostly written rules and checklists. We measure finished files (ffmpeg, loudness, scene cuts) but had no script to grade a draft hook or timing |
| Hook library | 26 named formulas in `hooks.json`, each with template, example, on-screen version, best use and "how it gets ruined" | Four-step hook, super hook, S.T.O.R.E., 3-Yes, plus approved SS hook |
| Voice | `voice.md` template every skill reads (words I use and never say, pace in wpm) | Not formalized. We use `my-writing-style` and per-reel notes |
| Research | `ig-viral`: rank by outlier multiple over the account's own median, collect accounts within about 10x of your size, a swipe file with attribution; hand-browsing only, no scraping | `scholarship-reel-engine` format library plus vidIQ outlier search (automated through vidIQ, not scraping) |
| Measurement | `ig-audit`: rank by outlier multiple and **sends per reach**, hold at 3 s, follows per reach | `results-log.md` with success/failure signals, 3 consistent entries = CONFIRMED, review every 10 |
| Profile | 12-part, 100-point rubric (name field 12 pts, first bio line 12, pinned three 10 ...) | None |
| Safety posture | Never posts, never logs in for you, never fabricates numbers (`{{your number}}` placeholders) | Same spirit plus a truth gate and a ban on student/parent personal data |

## What we have and they do not
- Retention-curve diagnosis table, 3-hook A/B testing (`diagnosis-and-testing.md`).
- Zero-gap tight-cut spec, sound cue library, engine choice (HyperFrames, Remotion, motion B-roll, ffmpeg) and render path.
- QA gates (script, edit, independent `watch`, truth) with a handoff block.
- Conversion layer that closes an open loop in the caption (`caption-selling-playbook`), versus their simpler "one ask" caption.
- A confirmed-pattern learning loop with hypotheses H-TH1 to H-TH11.
- Scholarship-specific verification (deadlines and amounts only from verified rows) and minor-privacy rules.

## What they do better, and what we should take
Ranked by value to us:
1. **Score the hook with a script before recording.** Vendored: `scripts/hookscore.py`. Test run today: our approved hook ("Stop searching for scholarships. Look at which colleges already pay students like yours.") scored 83.0 STRONG (weakest: specificity 75), while a "Hey guys, today I wanted to talk about..." line scored 9.6 WEAK with a greeting dealbreaker. It is a rule-based heuristic, not evidence that a hook will perform. Use it to rank drafts, then let results data decide.
2. **Time the script before shooting.** Vendored: `scripts/beats.py` (default 165 wpm; our measured reference reel ran about 156 wpm, so pass `--wpm 156` if timing matters). It flags a hook past 3 s, a beat over 4 s, a run of beats with nothing concrete, and no loop back to the first line. This turns our "frame held" principle into a pre-shoot check.
3. **26 named hook formulas with the "trap" for each.** Vendored: `references/ig-agent-skill/hooks-26.json`. Useful as a menu for the 3-hook variants step. Several fit Sustainable Scholars directly: #14 The Callout, #19 The Deadline (only with a verified date), #20 Permission, #25 Someone Else's Result (only with a permissioned, real result), #12 The Objection, #16 The Verbatim Question (parents' real questions from calls, with identifying details removed).
4. **On-screen text as a separate script** from the spoken script: six words or fewer per card, up at frame 1, safe zone on 1080x1920 (nothing above y=230 or below y=1440, right 230 px clear). We measured the source reel's graphics cadence but never set a card word limit or safe zone. Add as a rule (hypothesis, test).
5. **Caption preview and lint.** Vendored: `scripts/caption.py`. Its split is useful: Job A (the video already hooked them, so the caption holds the ask and search terms) versus Job B (the caption is the content). This matches our rule not to mix `caption-engine` and caption selling in one caption.
6. **Rank research by outlier multiple against an account's own median, within about 10x of your size.** We already use outlier search; add the size-band rule and always record the median beside the views.
7. **Track sends per reach and hold at 3 seconds, not views.** We already list sends as a top signal; adopt the exact formulas for the results log (shares divided by reach; viewers at 3 s divided by starters).
8. **A `voice.md`.** Create one for Cameron from three real reels, so scripts are written in words he would say aloud. Needs the user's input.
9. **Profile rubric (name field, first bio line, pinned three).** Not part of a reel, but the buyer lands on the profile. Candidate for a later `ig-profile`-style audit of @sustainable__scholars.
10. **Humanizer and detector scripts.** We already have the `humanizer` skill (the user said not to touch it). Do not change it; if wanted later, `humanize.py` plus `slop.json` could back it.

## Where they conflict or are weaker for us
- Their hook scorer rewards concrete money and numbers; scholarship claims with dollar amounts must still pass our truth gate. A high score is not permission to state an unverified number.
- "Never publish" is their rule; ours too. Postiz (see `postiz-trial-reels.md`) schedules posts, so keep a human approval step before anything is queued.
- Their `ig-viral` forbids automated collection; we use vidIQ's API-backed search, which is a different, permitted route. Do not build a crawler.
- Their hashtag guidance (maximum five) is a platform claim we have not verified.

## Not yet read
`ig-carousel`, `ig-story`, `ig-plan`, `ig-comment`, `ig-reply`, `ig-dm`, `ig-repurpose`, `slop.json`, `detect.py`, `swipe.py`. They are on disk in the shallow clone at `/home/user/ext/instagram-agent-skill` for this session only. Worth reading next: `ig-reply` and `ig-dm` (keyword delivery after a comment-CTA reel), and `ig-repurpose`.

## Added to our skill from this review
- `scripts/hookscore.py`, `scripts/beats.py`, `scripts/caption.py` and `references/ig-agent-skill/hooks-26.json` (MIT, copyright notice in `references/ig-agent-skill/LICENSE-instagram-agent-skill-MIT`).
- Hypotheses H-TH12 to H-TH15 in `results-log.md` for testing.
