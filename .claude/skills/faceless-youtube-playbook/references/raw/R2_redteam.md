# R2 Red Team: attack on the Round 1 research (written 2026-12-14)

Reviewer role: skeptical expert in YouTube growth, statistics and platform policy. No tools were called for this review except reading the R1 files (BRIEF.md, R1_niches.md, R1_production_policy.md, R1_notes_interim.md, R1_sample.csv). R1_principles.md did not exist when this was written. Numbers quoted below come from those files. My own judgments are marked INFERENCE, as R1 does.

Verdict in one line: R1 found real small-channel breakouts in older-audience niches. It did NOT show that any niche is rising, that the audience is 45-65, or what reaching 100K takes. Its trend labels come from a sampling artifact and are applied inconsistently. Treat the niche ranking as a set of hypotheses, not a result.

---

## 1. Claim-by-claim attack

Severity: CRITICAL = could flip the niche choice or sink the channel; IMPORTANT = changes the plan materially; MINOR = a footnote.

### 1A. Trend direction (R1_niches section 1)

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| T-1 | Bucket counts (0-30/31-60/61-90 d) show trend direction per niche | The capped lists (n=30) span almost the whole 90 days: Bible Sep 15-Dec 5, Nostalgia Sep 16-Nov 28, Classic cars Sep 16-Dec 10. If vidIQ really returned the NEWEST 30 (as R1 assumes), a capped list could not reach back to Sep 15. The list also could not stop on Nov 17/27/28 (recipes, senior health, nostalgia) in a "red" niche unless no qualifying video appeared in the last 2-4 weeks. | The returned 30 were probably picked by some other ranking (relevance or outlier score) and then shown in date order. If so, the buckets are a sample of unknown design, not counts. Every "rising/falling" label for a capped niche (8 of 16) is then unsupported, including "Bible falling hard" and "senior health falling". | CRITICAL |
| T-2 | Social Security has n=34, "not capped" | The call used limit 34 and returned 34, so it hit the cap as well, but it is not marked as capped. | The true 90-day count is unknown and could be much higher. That makes SS look more saturated, not less. | IMPORTANT |
| T-3 | Rule: "rising only if the later bucket is larger in both comparisons" | R1 breaks its own rule. Money history 9/15/5 is labeled "rising", while WWII 7/18/5 is "spike then drop" and senior health 6/16/8 is "falling": all three have the same shape. Aging 12/13/3 is called "rising" although 0-30 < 31-60. SS 13/11/10 is the only niche that strictly meets the rule, yet it is labeled "flat to rising". | The labels follow the narrative R1 expected, not the data. | CRITICAL |
| T-4 | Bucket differences are meaningful | With n of about 10 per bucket, Poisson noise is about ±3 (sqrt n). 13 vs 11 vs 10 is noise. 15 vs 5 (money history) and 13 vs 3 (aging) are the only gaps that are likely real at p < 0.05, and both rest on one keyword string. | Most "trend" calls fall inside sampling noise. | IMPORTANT |
| T-5 | 0-30 d is a lower bound but 31-60 vs 61-90 is "clean" | Long-form for older viewers is mostly found through browse and suggested, and gains views slowly over 60-120+ days (INFERENCE; not measured). The 31-60 bucket is still lagging as well. | A steady niche will look like it is falling (more old hits than new). That bias works against the "falling" labels too. | IMPORTANT |
| T-6 | "Rising over 30/60/90 days" (the founder's core criterion) | No search-demand time series was pulled. keyword_research "rising" mode returned junk or no data (H3). "+46.7% day over day" for "social security" on 12-13 is a one-day spike, and "+49.5% demand growth" for 1970s nostalgia has no stated window. | The founder's main filter (consistent growth) has not been measured for ANY niche. | CRITICAL |
| T-7 | SS and aging "rising" in Oct-Dec | Seasonality is ignored. The COLA announcement (October) and Medicare open enrollment (Oct 15-Dec 7) fall exactly in the 0-60 d window (INFERENCE from the annual calendar, to verify). Nostalgia hits include Christmas content (1985 Kmart at Christmas, Christmas Eve 1972). Q4 is also the high-ad-rate season. | The "rising" signal may be the annual Q4 bump, which reverses in January, the month the channel would launch. | IMPORTANT |

### 1B. Demand and saturation

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| D-1 | "Demand" scores of 1-5 | These are subjective. The supporting keyword volumes are GLOBAL with PK/IN/VN on top (US share 11-17%). "1970s nostalgia" is 5,652/month in the US. | The niche with "big proven demand" was never measured as total niche view volume (for example, monthly views of the top 20 channels). A count of small-channel 100K hits measures open door, not market size. | IMPORTANT |
| D-2 | "Open door" = many small channels with 100K+ views | There is no denominator: how many small channels tried and got 2K views? Survivorship is acknowledged but not quantified. | An open door with a 0.5% hit rate is a lottery. The purple-ocean claim needs a hit rate, not a hit count. | CRITICAL |
| D-3 | Saturation scores | No channel counts, upload velocity or top-channel view share were measured. The scores are INFERENCE presented in a scored table next to measured columns. | The SS niche shows about 8 near-identical "Born Before 1966" titles and 14/34 AI labels. That is the signature of a niche filling up quickly, which may be red by March 2027. | IMPORTANT |
| D-4 | Engagement 0.3-1.0% is "can't tell" | R1_sample.csv medians by niche: nostalgia 0.9%, finance-retire 0.7%, senior-health 1.1%, bible 0.55%, history 0.6%. By the tool's own heuristic (farms 0.2-1%), most of the corpus sits in the farm band. | Some of the breakout evidence may be promoted or botted views (ads to older viewers via Google Ads "in-feed" campaigns are a common faceless tactic; INFERENCE). Paid views inflate "open door" counts. | IMPORTANT |
| D-5 | Repeat winners prove "not one-hit" | One channel (Joan Whitaker) supplies 6 of 28 aging hits; Forgotten US Military supplies 3 of the Vietnam examples. | A niche's "open door" can be one channel's run, so distinct-channel counts matter more than video counts. | MINOR |

### 1C. Audience age

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| A-1 | SS audience = 55-61 ("best measured 45-65 match") | ONE video, TOP comments only, a handful of self-reports. | People who state their age in comments are a biased subset (near-retirees self-identify on retirement topics). n is too small to estimate any share. It is plausible but not measured. | CRITICAL |
| A-2 | Nostalgia targeted at born 1961-1980 will reach 45-65 | By construction, the birth year sets the age. But the only measured Gen X items (Psychology for older Gen X) are AI-labeled, and their comment ages were never pulled. | Younger nostalgia (1980s/90s) audiences skew 35-50 and toward Shorts. A Gen X page may draw 50-60 year olds, which fits, or 35-45 year olds, which only partly fits. Untested. | IMPORTANT |
| A-3 | Money history audience is 45-65 "because they own retirement accounts" | Pure INFERENCE. The only comments (1KaodCnIp6Y) are about index funds, Nvidia and the Anthropic IPO, which suggests a 25-45 investor audience. | The best animation-fit niche may be aimed at the wrong age. | CRITICAL for P3 |
| A-4 | Aging/Vietnam audiences can be reached via "adult children 45-65" | INFERENCE, unmeasured. Measured ages are 70-97 and 75-80. | Caregivers search for different things (costs, care options, dementia) than what the breakout videos show (first-person senior stories). | IMPORTANT |
| A-5 | Viewer country is US | The tool gives no viewer geography. Keyword markets are PK/IN. One nostalgia hit is UK ("Britain's Forgotten Footprints", "UK Remembered"). | RPM depends heavily on geography. A US-titled video can still draw a large non-US share. | IMPORTANT |

### 1D. Benchmarks for time to 100K (R1_production_policy Part C)

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| B-1 | "Typical 6-10 months to 100K for the breakout group" | n=9 channels found BY outlier searches, which select winners only; the base rate of failures is unknown. Two of the 9 have reset or dormant histories (Frank USA, Unknown Frequencies), and their niches mostly differ from the candidates (Ink Explainer, Red File). | The median new faceless channel almost certainly never reaches 10K (INFERENCE). The playbook must plan on the probability of success, not on the survivors' path. | CRITICAL |
| B-2 | Robbi: "Four videos, eight days, 5M views, 18K subs" is "MEASURED from transcript" | It is measured that he SAID it. The video is a lead-gen funnel for a free skill. | Self-report presented as measurement: a hard-rule violation of the BRIEF. It should be checked with channel_stats/channel_videos. | IMPORTANT |
| B-3 | Frank USA: 100K "3 weeks after relaunch" | The channel was dormant, with history reset, a sub count stuck near 1,050 then a jump to 24K in a day, and alarmist titles. | Signs of a bought or repurposed channel, or a paid push (INFERENCE). It should be excluded from benchmarks, not used as the fast end of the range. | IMPORTANT |
| B-4 | "Outcome is mostly the probability of landing a 5-20M-view video" | Top-3 share of 38-71% comes from 4 channels. | Plausible, but it implies the founder needs many distinct swings (videos x packaging tests). It also argues against slow 1-per-10-days cadence for a first-timer whose hit rate is unknown. | IMPORTANT |
| B-5 | Time to 1K/10K | Not measured (R1 says so). | That is the phase that kills most channels. It is the biggest benchmark gap. | IMPORTANT |

### 1E. Policy conclusions

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| P-1 | From 2027-02-01, new YPP entrants need 8,000 watch hours or 20M Shorts views (answer/12843009) | A single page pull, a large change, and no secondary confirmation or exact quote in the file. | If misread (for example, a regional test or a different tier), the watch-hour plan and the time-to-monetization math change. It must be re-verified with an exact quote. | CRITICAL (cheap to fix) |
| P-2 | "Disclosure does not limit reach" | That is the official statement. There is no data on finance or health topics. | Low. | MINOR |
| P-3 | Policy section treats the main risk as "mass-produced" | It omits YMYL treatment. YouTube raises authoritative sources and adds information panels on health and some finance or news topics (INFERENCE from known practice; verify current help text). Senior finance with alarmist titles can be demoted algorithmically without any strike. | SS-news content can be suppressed silently. | IMPORTANT |
| P-4 | Fake first-person senior personas are not discussed | Several breakout channels appear to be persona channels ("My First Night in Assisted Living at 76", with comments saying "This woman speaking is AI"; INFERENCE that the persona is synthetic). | A synthetic persona that claims to be a real 76-year-old is deceptive. It risks the misleading-content and synthetic-content disclosure rules and is the measured source of audience backlash. The playbook must ban it explicitly. | IMPORTANT |
| P-5 | Channel names like "Social Security Daily" | Impersonation or misleading association with a government agency is not assessed. | Naming a channel after the SSA or Medicare, or using official-looking seals, invites impersonation flags and scam suspicion from a scam-wary audience. | MINOR-IMPORTANT |
| P-6 | Stylized cartoons need no disclosure | Correct per the policy text quoted. | The real risk is not disclosure; it is "templated" (every Claude user gets the same 3 Robbi rules). | IMPORTANT |

### 1F. Pipeline cost and time

| # | Claim | Weakest link | How it could be wrong | Severity |
|---|---|---|---|---|
| C-1 | Cost of "single to low-double-digit dollars per video" | INFERENCE. Every figure is self-reported or comes from a 1-minute test. | At "every sentence gets a picture that moves", a 15-minute video means about 2,400 words and roughly 150-250 scenes (INFERENCE). Founder review time, re-renders and fact-check passes likely dominate, not API dollars. Real hours could be 10-30 per video at first. | CRITICAL |
| C-2 | Quality ceiling "high for 2D" | No 15-minute Claude-built video has been inspected for consistency or slop. | Older viewers judge on voice, pacing and legibility, not on 3D. Generic kinetic text with stock-style icons can read as "AI slop" just as fast. | IMPORTANT |
| C-3 | Flow fallback | Measured rate-limit warning. | A pipeline that depends on a consumer UI can break at scale. | MINOR |

---

## 2. Contradictions, unsupported numbers, inference shown as measurement

1. Cap logic contradiction (T-1): "the returned list is then the NEWEST 30" cannot be true for lists spanning Sep 15/16 to late Nov/Dec. The capped niches' buckets are not counts.
2. SS limit 34 = returned 34: an unmarked cap (T-2).
3. Inconsistent trend labels for identical shapes: 9/15/5 "rising" vs 7/18/5 "spike then drop" vs 6/16/8 "falling" (T-3).
4. "Aging in place: clearest rising bucket" but 0-30 (12) < 31-60 (13) fails R1's own rule.
5. Robbi's figures tagged MEASURED (they are self-reports inside a lead-gen video).
6. Credit ledger: R1_niches says balance 1,627 -> 1,322; R1_production cites a BRIEF start of 1,617 that the BRIEF does not contain, and an end of 1,262. Shared-account noise; Round 2 needs a single ledger (balance check before and after every agent).
7. "Purple (fragile)" for SS while 14/34 are AI-labeled and ~8 titles are clones. By R1's own red-flag logic (Bible red at 20/30 AI), SS is moving toward red.
8. Scored columns (Demand, Saturation, Faceless, Claude-anim, Research) sit next to measured counts with no visual distinction. They are all INFERENCE.
9. Money history "Research 4, Claude-anim 5" yet its audience age is "NOT measured". It ranks #3 on weights that put "audience fit (measured where possible)" first.
10. "Typical 6-10 months" is derived from 3 channels outside the candidate niches.
11. R1_sample.csv tags 24 rows "business-collapse" and 20 "finance-retire", but R1_niches does not reconcile them with its "money history" and "SS" sets. Mixed queries (q1-q9) mean the sample cannot be compared across niches.

---

## 3. What a top expert would have measured (missing)

- Audience age proxies: age and birth-year self-reports per 100 comments on 5+ median (not top) videos per niche; grandchildren, retirement or "my kids" vocabulary; Facebook-style comment habits (signing names, "God bless"), which skew 55+; whether the niche has a Shorts audience at all (older viewers lean to long-form on TV; INFERENCE).
- Saturation: distinct channels per niche in 90 d, uploads per week across the niche, share of the top-20 search results held by 500K+ channels, and the hit rate (videos from <10K-sub channels reaching 10K / 100K views).
- RPM by niche: finance and retirement are generally among the highest-CPM YouTube topics, nostalgia and history are mid to low (INFERENCE; not measured). For a channel that must fund 10-30 hours per video, a 3-5x RPM gap changes the economics. Use vidIQ earnings estimates as modeled ranges, not facts.
- Retention: average view duration proxies (vidIQ estimates where available). Long-form for older viewers is watched on TV, which favors 20-40 minute ambient-paced videos. This was not measured for any candidate.
- Seasonality: 12-month keyword curves; Q4 ad-rate and COLA/open-enrollment timing.
- Copyright exposure: nostalgia and Old Hollywood rely on archival photos, brand logos, TV clips and music. Claude-drawn recreations avoid most of it; product names and logos are trademark rather than copyright issues (INFERENCE). Market-history charts built from public data (FRED, BLS) carry almost no exposure.
- YMYL: SS and Medicare rules change yearly and differ by birth year. An error spreads harm to a vulnerable audience and invites "this is wrong" comments that cut trust. Credentialed competitors (CFP, RSSA titles appear in the list) set the trust bar.
- AI-slop perception: the measured backlash was about a realistic AI VOICE pretending to be an elderly person. There is no data yet on how 45-65 viewers react to clearly stylized Claude animation plus an honest narrator. This is testable through comments on stylized videos.
- Founder knowledge gap: no plan exists for how someone who knows nothing about the topic produces accurate content. The fix is to pick topics with primary data (FRED, SSA.gov tables, Census, archived newspapers) and to add a citation-per-claim script format, a separate fact-check pass by a second agent with sources, and an avoid-advice rule (explain mechanisms, never tell viewers what to do).
- Pipeline: nobody has produced one real 10-15 minute video. Time, cost and look are guesses until a pilot exists.

---

## 4. Round 2 verification tests (prioritized; target about 350 vidIQ credits)

Costs use the BRIEF's rates (outliers 5, youtube_search 5, transcript 5, comments 5, channel tools about 5 per call). Keyword research and earnings estimates are "varies", so I budget 5 each and the agent must check vidiq_balance after the first such call. Run vidiq_balance at start and end; one agent owns the ledger.

| # | Question | Tool and parameters | Decision rule | Est. credits |
|---|---|---|---|---|
| 1 | Are R1's buckets real counts or a ranked sample? (the cap artifact) | vidiq_outliers for 6 niches (SS, Gen X nostalgia, money/crash history, aging in place, Vietnam, Bible as a control). Two calls each: (a) publishedWithin thisMonth, contentType long, maxSubscribers 50000, minViews 100000, limit at tool maximum; (b) same with threeMonths. Use the same keyword as R1. | If (a) returns MORE 0-30 d videos than R1's 0-30 bucket for any capped niche, R1's lists were samples: discard all R1 trend labels. Rising = 31-60 >= 1.5x 61-90 AND 0-30 >= 0.7x 31-60; else flat; falling if 61-90 >= 1.5x 31-60. Report counts with sqrt(n) error bars. | 60 |
| 2 | Is the trend robust to keyword choice? | vidiq_outliers threeMonths, same filters, 2 alternate keywords for each of the top 3 niches (e.g. "social security at 62", "retirement income explained"; "born in 1965", "Gen X childhood"; "stock market crash history", "Great Depression explained"). | A niche keeps its label only if 2 of 3 keywords agree. If they disagree, it is labeled "keyword-dependent" and loses its trend points. | 30 |
| 3 | Is the audience 45-65? (stratified age proxy) | vidiq_video_comments on 3 MEDIAN-performing videos (not the top outlier) per niche for 4 niches: SS, Gen X nostalgia, money history, aging. Pull max comments per call. Code each age or birth-year mention, plus "my grandkids" (55+), "my parents" (caregiver), "my 401k at 30" (young). | Fit if >= 50% of age-coded comments fall in 45-65 and the 45-65 share beats 66+ AND under 45. Kill the age claim for a niche if < 25%, or if fewer than 10 age cues come from 3 videos (insufficient data). | 60 |
| 4 | How saturated is each top niche? | vidiq_youtube_search, 3 head queries per niche for 3 niches (9 calls). Record channel subs, publish date and views for the top 20 results. | Purple if <= 50% of the top 20 are from 500K+ sub channels AND >= 4 of 20 are from < 50K channels published within 90 d. Red if >= 75% big channels. | 45 |
| 5 | Do breakout channels sustain, or is each hit a lottery ticket? | vidiq_channel_videos for 7 small breakout channels: Jonathan Funk RSSA, The Woodgrain Years, The Same Chart, The Greenback Stories, Psychology for older Gen X, How It Used to Be, Joan Whitaker. Pull the last 15 uploads. | Repeatable if >= 4 of 7 have a median post-breakout video >= 20K views. Lottery if >= 5 of 7 have a median < 5K: then plan on 60+ videos and a heavy packaging-test regime. | 35 |
| 6 | What is the hit rate (the denominator)? | vidiq_outliers threeMonths, long, maxSubscribers 10000, minViews 1000 (no 100K filter), sort by publishedAt, for the top 3 niches. Count how many reach 10K and 100K. | If < 2% of small-channel videos reach 100K, the niche is a lottery for a newcomer. Prefer the niche with the highest 10K hit rate (a better proxy for steady growth). | 15 |
| 7 | Revenue per view by niche (modeled) | vidiq_video_earnings_estimate (or vidiq_earnings_calculate) on 2 videos per niche for SS, nostalgia, money history and aging. Check balance after the first call. | If the SS or money-history estimate is >= 2x nostalgia, raise its weight. If all are within 1.5x, drop RPM as a ranking factor. Report as a modeled range only. | 30 |
| 8 | Is Gen X / Generation Jones nostalgia a real lane? | vidiq_outliers threeMonths, long, maxSubscribers 50000, minViews 100000, queries "Gen X", "born in 1968", "1980s childhood"; then vidiq_video_comments on the 2 best non-AI-labeled hits. | Promote to #1 if >= 15 distinct channels across the 3 queries AND comment ages are mostly 45-62. Demote to "boomer nostalgia only" if < 8 distinct channels. | 25 |
| 9 | Do 45-65 viewers reject Claude-style stylized animation? | vidiq_video_comments on 3 code-animated or stylized-cartoon videos aimed at older viewers (1KaodCnIp6Y The Same Chart; one Ink Explainer video; one stylized AI-labeled nostalgia video such as vBf1CRMeu1o). Count "AI", "slop", "robot voice" complaints per 100 comments and their like counts. | Green if complaints are < 2 per 100 and none sits in the top 10 by likes. Red if a complaint is a top-3 comment on 2 of 3 videos: then the pipeline must use a human or clearly licensed natural voice and hand-directed visuals. | 15 |
| 10 | Can Claude produce accurate SS/finance content, and do current winners get it right? | vidiq_video_transcript on uQB9hVNXvLo, Nw-SLcneovk (SS), 4RGN5oRYYgY (money history). Then Firecrawl: scrape ssa.gov pages on claiming age, earnings test and COLA 2027, and check every factual claim. | If the winners contain >= 2 material errors each, accuracy is a moat: SS stays in contention with a citation format. If Claude's fact-check cannot resolve > 20% of claims from primary sources, SS is too hard for an unknown-topic founder: drop to #3 or kill. | 15 (plus Firecrawl) |
| 11 | Is the demand rising over 12 months, or a Q4 spike? | vidiq_keyword_research (mode default, country US) for "social security", "great depression", "stock market crash", "gen x", "born in 1965", "aging in place". Firecrawl search for Google Trends 5-year comparisons or published seasonality notes on COLA and open-enrollment interest. | Rising = 12-month US volume trend up and not just Oct-Dec. If a keyword peaks every Q4 and falls back, label it "seasonal" and plan the launch calendar around it, not the niche choice. | 30 |
| 12 | Are the Feb 2027 YPP thresholds and YMYL treatment as stated? | Firecrawl scrape support.google.com/youtube/answer/12843009 and answer/72851 (exact quotes with dates); Firecrawl search for YouTube help text on information panels and authoritative ranking for finance and health; search "Social Security" channel-name impersonation guidance. 0 vidIQ. | If 8,000 h / 20M Shorts is confirmed, plan a long-form-first, 20+ minute format. If finance topics get panels or authority ranking, SS news is demoted in the ranking and evergreen explainers are favored. | 0 |

vidIQ total: 60 + 30 + 60 + 45 + 35 + 15 + 30 + 25 + 15 + 15 + 30 + 0 = 360 (about 350; trim test 7 to 1 video per niche if earnings calls cost more than 5).

Non-credit companion test (do in parallel, decides the pipeline): build ONE 10-12 minute pilot in the top niche with the Remotion/HyperFrames pipeline. Log wall-clock hours by stage, dollars, render time, count of factual corrections, and a blind "does this look AI-made?" check by 3-5 people aged 50-65. Rule: if the pilot takes > 15 founder-hours or fails the look check, simplify the visual style before choosing cadence.

---

## 5. My current ranking and kill list

### Top 3 (current confidence)

1. Money and market history, aimed at people near retirement (crash history, "what 1987/2008 did to a 401(k)", forgotten companies, how money worked). Confidence: MEDIUM-LOW.
   Why: the best fit for Claude-built charts from public data (FRED, BLS), which are verifiable by a founder who knows nothing, carry low copyright risk and avoid advice. It showed the only statistically convincing gap (15 vs 5), it has small channels at 1.6-2K subs hitting 0.6-1M views, and it is finance-adjacent for RPM (INFERENCE). Main risk: the audience age is unmeasured and the one comment sample looks younger (index funds, Nvidia). Tests 3, 4 and 7 decide it. Frame every video through a 50-65 lens (retirement savings, pensions, "your parents in 1929") to pull the age up.
2. Gen X / Generation Jones nostalgia (born about 1958-1975). Confidence: MEDIUM-LOW.
   Why: the birth year sets the audience age, so age fit holds by design. R1 measured few AI labels in nostalgia (5/30), stylized recreation replaces archival photos, and the "If you were born in 19XX" format has a 1.3M-view small-channel proof. Risks: the proven winners target 70+ (born 1955-56), the Gen X lane rests on ~3 videos, of which two are AI-labeled from one channel, likely lower RPM, and a format that is easy to clone. Test 8 decides it.
3. Social Security / pre-retirement money, ONLY as evergreen "explained with math" content, never news alarms. Confidence: LOW-MEDIUM.
   Why: the best measured age signal (weak, n=1), the largest search demand and probably the highest RPM. Against: clone farms (8 near-identical titles, 14/34 AI), an unmarked cap meaning heavier saturation, credentialed competitors, YMYL accuracy burden on an unknown-topic founder, Q4 seasonality, and possible algorithmic demotion. Tests 10 and 12 decide whether it stays.

INFERENCE: the strongest concept may be a hybrid of 1 and 3: "money history for the retirement years" (what each crash, law and inflation wave did to people aged 50-65, with real charts). It keeps the age fit of SS without news-chasing or advice.

### Kill list

| Niche | Reason | Confidence to drop |
|---|---|---|
| Senior health / joint pain | YMYL medical; 16/30 AI-labeled in R1 and 17/23 in the sample; heaviest clone-farm signal; accuracy unachievable for a non-expert | HIGH |
| Bible stories | 20/30 AI-labeled (11/12 in the sample); 1-3 hour "full movie" farms; red | HIGH |
| True crime | Real victims, footage reuse risk (Red File), saturated, age not targeted | HIGH |
| DIY plumbing hacks | Hack farms, not 45-65 specific; poor Claude fit (needs real footage) | HIGH |
| Gardening / homestead | Face- and footage-led; poor Claude-animation fit | HIGH |
| Old-fashioned recipes | Needs real cooking footage; no hits after Nov 17 in R1's list (artifact or not) | HIGH |
| Old Hollywood | Image-rights and likeness risk; animation of real stars is awkward | MEDIUM-HIGH |
| Classic cars | Footage-dependent; trademark-heavy; falling in R1 (unverified) | MEDIUM-HIGH |
| Scams awareness | Off-topic hits (Canada money, bodycam); falling; fear-bait titles carry policy risk | MEDIUM |
| WWII | Saturated (capped, ~1x outliers on big baselines); audience 75+ | MEDIUM |
| Vietnam / Cold War | Audience about 75-80 (measured); footage norms; keep only as a later spin-off | MEDIUM |
| Retire abroad | Credibility needs on-location footage; 0-30 bucket 3 (peaked); visa and tax YMYL | MEDIUM |
| Aging in place (DEMOTE, not kill) | Audience measured at 70-97; the measured AI backlash is in this niche; persona-led winners. Revisit only if test 3 shows a caregiver 45-65 audience | MEDIUM |

Overall confidence that R1's niche ranking order is right: LOW. Confidence that the kill list is right: MEDIUM-HIGH, because those calls rest on production fit and policy, not on R1's trend buckets.
