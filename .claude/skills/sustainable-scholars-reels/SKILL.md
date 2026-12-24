---
name: sustainable-scholars-reels
description: Start here for any Sustainable Scholars reel, TikTok or short-form post (scholarship hero reels, talking-head videos, breakout variations, weekly batches, captions). Says where the current rules and data live, the one order of steps, and which deeper skill handles each job, so the overlapping reel skills are not loaded side by side.
---

# Sustainable Scholars reels: the one entry point

Use this skill first for any reel or short-form job. Load only the one deeper skill the job needs.

## Where things live
- **Rules:** Cameron's current content rules live in his Claude memory file `instagram-viral-framework` (retired rules are in `instagram-rules-history`; never use those). If you can't read his memory, the hard rules are enforced by `tools/post-check/check_posts.py`, and anything else goes to him as a question.
- **Data:** Supabase project `jbqzuzuloxxnzjrbehgr` (Scholarship Database) is the source of truth. Base44 is retired. Read-only unless he asks for a change.
- **Footage:** his Google Drive, "Cam' Clips" > "Unedited Clips". Approved reels go to "Cam' Clips" > "Edited Content", and their captions to the Google Doc "Social Media Caption Master".
- **Results:** the Monday results review (scheduled) reads keyword comments from Supabase `ig_campaigns` and `ig_handled`, plus his Instagram insights export when it is in Drive. vidIQ is not used.

## The one order of steps
1. **Pick** the scholarship: verified, merit-based, still open, from Supabase.
2. **Verify** every fact on the official page; unconfirmed fields stay marked VERIFY in drafts.
3. **Script** the hook, headline and captions (IG and TikTok).
4. **Check:** run `python3 -I tools/post-check/check_posts.py posts.json` and fix until it exits 0.
5. **Mockup** first; render only after Cameron replies "confirmed".
6. **Save and log** the confirmed reel and caption (Drive folder and caption doc), then add its row to `offer-packaging-positioning/references/results-log.md` after it posts.

After changing `scholarship-reel-engine/scripts/build_batch.py` or `tools/post-check/check_posts.py`, run `bash tests/reels/check.sh`; it exits 2 when a test fails.

Posting is always Cameron's step.

## Which deeper skill for which job
| Job | Skill |
| --- | --- |
| Weekly batch of scholarship reels from the database | `scholarship-reel-engine` |
| Talking-head script (Hook, Super Hook, Open Loop, three bodies with rehooks, Payoff) | `talking-head-reel-system` (its pacing core is `reel-framework`) |
| Turn a breakout reel into test variations | `breakout-reel-variations` |
| Break down a reference reel Cameron shares | `viral-video-decomposer` (or `/watch` to view it) |
| Captions for an existing cut | `caption-engine`, then the post check |
| Render motion graphics | `remotion-*` or `hyperframes` skills |
| Offer reels and CTAs to paid offers | `offer-packaging-positioning` |

`viralforge` and the reel-studio plugin skills overlap with the rows above; use them only when Cameron asks for them by name.
