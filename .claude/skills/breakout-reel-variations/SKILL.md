---
name: breakout-reel-variations
description: Turns a breakout Instagram reel into a batch of test variations using the "same idea in many formats, same structure on new topics" method. Holds the scripts and machine-readable edit specs for the Sustainable Scholars "Day 5 winter break plan" breakout (5 format variants F1-F5, 5 topic variants T1-T5), a lint script, and a results log. Use when the user wants more videos like a breakout reel, asks for scripts or edit instructions for the winter-break variations, or wants to run the outlier loop on a new breakout.
---

# Breakout reel variations

Method (from the "outlier" reel by @therealbrianmark, DgdbS4dBdZy): when one post beats the account's normal views, (1) rebuild the same idea in as many formats as possible, (2) keep the video's structure and swap the sub-topic. Here it is applied to @sustainable__scholars.

## When to use
- "Make more videos like the one that broke out", "scripts and edit instructions for the variations".
- A new reel hits about 5x the account median (Dec 2026 median is about 1,580 plays, so about 8,000+). Add it to `references/evidence.md` and repeat the method.

## What is in this folder
| File | Use |
|---|---|
| `references/evidence.md` | Numbers, the Day 5 transcript, vidIQ scene breakdowns, what differed from flat reels. Read first. |
| `references/style-tokens.json` | Captions, card, notification, SFX and colour tokens, plus rules the edit must pass. |
| `references/components.md` | Exact build of each reusable on-screen element (UI card, strike, ticker, iOS banner, proof collage). |
| `variants/SCRIPTS.md` | The 10 scripts (voice-over, on-screen text, visuals, post caption, verification flags). |
| `edit-specs/*.json`, `edit-specs/*.md` | Timeline specs per format for the editor to build from. |
| `scripts/lint_variant.py` | Checks a script/spec: speech rate, runtime, reveal gaps, unresolved `[VERIFY]` placeholders. |
| `data/results-log.md` | One row per posted variant. |

## Steps
1. Read `references/evidence.md`, `references/style-tokens.json`, then the variant in `variants/SCRIPTS.md` and its spec in `edit-specs/`.
2. Resolve every `[VERIFY ...]` flag. Scholarship names, awards and deadlines come only from the live database or the official page, checked by a person on posting day. Run `python3 scripts/lint_variant.py variants/SCRIPTS.md` and fix every ERROR.
3. Build with the vault's editor skills: `talking-head-reel-system` / `video-editing` for the cut, `hyperframes` or `remotion-motion-graphics` for cards and banners, `caption-selling-playbook` for the conversion layer, `scholarship-reel-builder` rules (mockups first, render only after the user says "confirmed").
4. Change only the variable named in each variant's "Test variable" line. Keep the series banner and CTA identical so results are comparable.
5. Post, then log plays at 24h and 72h in `data/results-log.md` (and the shared `../offer-packaging-positioning/references/results-log.md`). Tag SUCCESS (>= 5x median), MIXED, FAILURE or UNKNOWN.

## Success and pattern recognition
- Log every result, failures included. 3 consistent entries = CONFIRMED pattern; review every 10 entries or monthly.
- Never invent data. No personal data about students, parents or children in logs, scripts or on-screen examples.
- The reasons the Day 5 reel broke out are hypotheses until three consistent entries confirm them.

## Guardrails
- Facts on screen must be verified and current. Dollar tickers must be computed from the database and labelled with what they sum; never reuse a number you cannot source.
- Winter-break hooks have a shelf life: ship them before roughly Jan 5.
- Do not download or reuse other creators' footage. The reference reels were analysed for structure only.
