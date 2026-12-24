---
name: scholarship-reel-engine
description: Weekly engine that finds winning short-form formats in the scholarship niche, pulls full-ride programs from the Sustainable Scholars Supabase database, turns them into a ranked reel batch (hooks, beats, CTAs, verification checklist, pre-filled log rows), and logs results to improve. Use when the user asks for the next batch of reels, "what should we post today", reel ideas from our scholarship database, or to run the weekly content loop.
---

# Scholarship reel engine

Scholarship version of the "find outliers, reverse-engineer, reuse, measure" loop. Built from the vault's own pieces; it does NOT scrape Instagram or TikTok and never clips other people's footage.

## When to use
- "Next batch of reels", "what do we post today", "full-ride reels from our database".
- The weekly content run, or a review of what formats are working.

## The loop
1. **Learn first (mandatory):** read `../offer-packaging-positioning/references/results-log.md` and `patterns.md`. Lead with confirmed success patterns, avoid confirmed failure patterns, and say when deviating.
2. **Find outliers (research, optional):** use `references/formats.md` as the current format library and the weekly results review. Do not use vidIQ (Cameron stopped using it in Dec 2026). For a reference reel he shares, break it down with `viral-video-decomposer` or `/watch`.
3. **Pull data:** one read-only SELECT on Supabase project `jbqzuzuloxxnzjrbehgr` (Scholarship Database, the source of truth; Base44 is retired). National and state programs come from `scholarship_programs` with deadlines from `program_cycles`; college awards from `institutional_scholarships` (`c_status = 'verified'`, `status = 'active'`). Map columns to the keys `build_batch.py` reads (program_name, sponsor, award_value, award_coverage, target_audience, eligibility, application_deadline, official_url, verification_status, last_verified_at, currently_active). The weekly scheduled run's prompt holds the exact mapping. Save the JSON to a scratch file.
4. **Build the batch:** `python3 scripts/build_batch.py rows.json --today YYYY-MM-DD --window 45 --reels 4 --keyword FULLRIDE --out batch.md` (stdlib only; a dated sample is in `data/`). It dedupes, classifies (soon / later / past / excluded), flags unverified, stale (>120 days), approximate and CONFLICTING dates, and writes reel plans: deadline lists, spotlights, a save-this calendar, each with hook, beats, CTA, success and failure signals and a pre-filled log row.
5. **Human verification gate (never skip):** for every reel, a person confirms deadline, eligibility, award value and link on the official page. Rows marked CONFLICT need the true application deadline picked by a human. Fix wrong rows in Supabase only through its review queues, and ask before editing the database.
6. **Write and produce:** expand the chosen plan with `reel-framework` (S.T.O.R.E., 3-line super hook), `content-principles`, `caption-engine` for the post caption; render with Remotion/HyperFrames or record manually. Put the official page on screen as proof.
7. **Check the posts:** put each reel's headline, IG caption and TikTok caption in a JSON list and run `python3 -I tools/post-check/check_posts.py posts.json` from the repo root. Fix every failure until it exits 0.
8. **Publish and log:** after posting, add the pre-filled row to `results-log.md` with the real metrics and tag SUCCESS / FAILURE / MIXED / UNKNOWN; update `patterns.md` per playbook section 8 (3 consistent entries to confirm a pattern; review every 10 entries or monthly).

## Guardrails
- Only verified, current facts on screen. Unverified rows are leads. No claims like "nobody applies for this" unless true and sourced.
- No guarantee language, no fake urgency, no invented winners or testimonials. Permissioned stories only.
- No student or parent personal data in logs.
- Respect platform terms: do not scrape or clip others' content; research through public pages and Cameron's own results data.

## Notes
- Hosting: a cloud session is temporary. For an always-on loop, schedule the weekly run (a scheduled task) and have it commit the log.
- The sample data is a 2026-12-01 snapshot (104 external rows), for tests only; real runs read Supabase.
- Known data issues (2026-12-01): duplicates (SMART x4, Gates x2, Terry x3), stale cycle years, multi-date strings. The script surfaces them; fixing the database is a separate, approved step.
- Tests: `python3 -I scripts/build_batch.py data/sample-external-fullride-2026-12-01.json --today 2026-12-02` should show 4 reels and flag SMART and Morehead-Cain as CONFLICT.
