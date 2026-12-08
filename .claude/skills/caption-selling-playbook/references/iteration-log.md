# Iteration log: red-team passes on this playbook (2026-12-08)

The playbook was enhanced from the original reel-only version using vault strategies plus web research, then attacked in three passes. Each pass lists holes found and what changed.

## Pass 1 (v1 to v2)
Holes found:
1. The method optimized comments, a weak ranking signal, and had no lever for sends. 2. The replay-lifts-watch-time claim sat unquestioned. 3. No guidance on how to build a loop. 4. No rule for choosing reach vs lead mode. 5. Nothing about what happens after the comment (DM rules). 6. No baseline or stop rule for measurement. 7. A real risk was unchecked: the keyword gate may count as engagement bait. 8. Stale deliverables sent by automation.
Fixes: send CTA, hypothesis H1b, loop types and a loop test, mode decision default, first-DM design with Meta's rules, baseline and stop rule, engagement-bait research and the stair-not-gate rule, freshness rule.

## Pass 2 (v2 to v3)
Holes found:
1. The "deliverable also outside the comment" fix contradicted the source reel's "closed only by commenting" and was not explained. 2. The mandatory success and pattern-recognition clause had been shortened to one line. 3. Research confidence was overstated for Meta rules quoted by vendors. 4. The cheat sheet was too dense. 5. The vault's winning strategies were not tied in. 6. No worked example. 7. Instagram-only scope not stated.
Fixes: "where we deliberately differ" table; full mandatory protocol restored; confidence downgraded to M with a verify note; cheat sheet trimmed; stack-with table; worked example with verified placeholders; scope note.

## Pass 3 (v3 to final)
Checks run: description length (505 characters, no angle brackets), every referenced skill exists, hypothesis labels consistent.
Holes found: H1b was cited but not defined; the sources table made the skill too long; the worked example asserted facts that may not be true ("a human reads the replies", "also on our site"); the results log had old columns.
Fixes: H1b defined; sources moved to `research-sources.md`; conditional markers added in the example; results log rebuilt.

## Remaining open risks (not fixable by editing)
- Untested: no reel has used this yet. The first 5 reels are a pilot.
- Research is from secondary and vendor pages read as excerpts. Meta rules must be verified on Meta's documentation before any automation is built.
- How Instagram treats keyword-comment CTAs is not published. The mitigation reduces, not removes, the risk.
- Minors and data collection: needs a human legal review before collecting emails.
- Vendor DM benchmarks are not used.
- The reel's own numbers are unverified claims.
