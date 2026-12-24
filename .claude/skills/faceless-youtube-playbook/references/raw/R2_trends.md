# R2 Trends and demand (red-team tests 1, 2, 6, 8, 11) - pulled 2026-12-14

Source for all numbers: vidiq_youtube_search (type video, videoDuration long, order viewCount, regionCode US, limit 50, publishedAfter/Before) and vidiq_keyword_research (mode research, country US). Raw JSON and the jq scripts are in /tmp/claude-0/-home-user/2442c9ac-1f1c-517a-b586-daf5bc0abaf2/scratchpad/yt/r2/ (files named <set>_w1/w2/w3.json; an.sh, vpd.sh, run.sh).
Items marked INFERENCE are judgement, not measured.

Credits (my own calls only): 26 youtube_search x 5 = 130, plus 4 keyword_research x 5 = 20, total 150 of 160. vidiq_balance: start 1222, end 937 (the account moved by 285 because other agents share it; only 150 is mine).

## 0. Method and three data-quality findings

Windows: W1 = 0-30 d (2026-11-14 to 2026-12-14), W2 = 31-60 d (2026-10-15 to 2026-11-13), W3 = 61-90 d (2026-09-15 to 2026-10-14). Same query string in all three windows. Each cell is the top 50 by viewCount, long-form (>20 min only; "medium" was not pulled, so 4-20 min videos are excluded from every count).

1. publishedBefore leaks. For W2 and W3, 6 of 50 results per call were published AFTER the upper bound (for example W3 returned Dec 2026 videos). publishedAfter was respected. I filtered every result client-side by publishedAt, so n = 44 (not 50) for the Social Security W2/W3 sets. Cost: some cap slots are wasted.
2. regionCode US does not filter language. Arabic, Portuguese, Spanish, Vietnamese, Chinese, Japanese and Hindi titles appear (Vietnam/Cold War W2: 4 of 11 videos at >=100K are non-English; money history 2-3 non-Latin titles per window).
3. Cap check: in every set the 50th result sat far below 100K (minimum views 22K-39K for the Social Security sets), so ">=100K" counts are complete IF viewCount ordering is exact. It is only approximately sorted (a 43K video ranked above a 22K one), so treat counts as near-complete, not exact.

Poisson error is sqrt(count). Two counts differ "beyond noise" only if |a-b| > sqrt(a+b) (about 1 sigma; I also report the 2-sigma bar where it matters).

## 1. Primary keyword, per-window results (test 1)

Columns: n = videos in window; >=100K = videos with 100K+ views (+/- sqrt); small = of those, channels <=50K subs; v/d>=3.3K = videos pacing 100K in 30 days (views per day since publish, a normalisation; it favours NEW videos because early views are front-loaded, while raw >=100K favours OLD ones, so truth lies between the two); med views = median views of all n.

| Niche (query) | Window | n | >=100K | small >=100K | v/d>=3.3K (all / small) | med views | share of results from <=50K-sub channels |
|---|---|---|---|---|---|---|---|
| Social Security ("social security") | W1 0-30 | 50 | 21 +/-4.6 | 1 | 35 / 4 | 68.7K | 14% |
| | W2 31-60 | 44 | 18 +/-4.2 | 4 | 11 / 2 | 89.4K | 34% |
| | W3 61-90 | 44 | 25 +/-5.0 | 4 | 10 / 1 | 109.6K | 15% |
| Money/market-crash history ("stock market crash history") | W1 | 50 | 30 +/-5.5 | 5 | 38 / 9 | 121.1K | 32% |
| | W2 | 50 | 18 +/-4.2 | 3 | 10 / 2 | 52.4K | 40% |
| | W3 | 50 | 11 +/-3.3 | 2 | 5 / 1 | 15.7K | 57% |
| Nostalgia ("growing up in the 1970s and 1980s nostalgia"; only 31/~25/~20 results exist per window) | W1 | 31 | 1 +/-1 | 0 | 1 / 0 | 114 | 96% |
| | W2 | ~25 (read by eye) | 3 +/-1.7 (all one channel: Flashback Dreams music playlists, 43K subs) | 3 | n/a | n/a | n/a |
| | W3 | ~20 (read by eye) | 2 +/-1.4 (Soulful Yesterdays 430K, 33K subs; Flashback Dreams 193K) | 2 | n/a | n/a | n/a |
| Aging in place ("aging in place") | W1 | 50 | 1 +/-1 | 1 (Ruby Dawson, 33.6K subs, 318K) | 2 / 1 | 664 | 90% |
| | W2 | 50 | 0 | 0 | 0 / 0 | 646 | 92% |
| | W3 | 50 | 2 +/-1.4 | 1 (Brookdale Living 26K subs, 123K) | 0 / 0 | 584 | 94% |
| Vietnam/Cold War ("vietnam war cold war history") | W1 | 50 | 3 +/-1.7 | 1 | 10 / 6 | 2.0K | 80% |
| | W2 | 50 | 11 +/-3.3 | 7 | 8 / 5 | 12.0K | 78% |
| | W3 | 50 | 5 +/-2.2 | 1 | 3 / 0 | 1.9K | 74% |

Notes on the table:
- Nostalgia W2 and W3 came back inline, not as files, so those two rows were counted by reading the results, not with jq.
- Social Security small-channel >=100K videos are only 1/4/4 (the 0-30 d window is the LOWEST). The one W1 small hit is a 1,790-sub channel's "Before Social Security, Old Americans Ended Up on the Poor Farm" (552K).
- Median views in the Social Security sets FALL with recency (109K, 89K, 69K) because of the age effect; this is the lag bias, not a decline in demand.

## 2. Alternate keyword (test 2) and the verdict rule

| Niche | Variant query | W1 / W2 / W3 videos >=100K | small >=100K | med views W1/W2/W3 |
|---|---|---|---|---|
| Social Security | "social security at 62 retirement income" | 1 / 4 / 5 | 0 / 2 / 0 | 6.9K / 15.6K / 2.7K |
| Money history | "great depression explained" | 3 / 3 / 6 (W3 returned only 35 results) | 1 / 1 / 4 | 57 / 193 / 303 |
| Nostalgia / Gen X (test 8 doubles as variant) | "if you were born in 1965 gen x" | 0 / 1 (19K views, not 100K) / 0: returned only 4 / 6 / 2 videos in total | 0 / 0 / 0 | max 278 / 19K / 1.2K |

Rule used: a niche is "RISING" only if (a) the later-window count beats the earlier one by more than noise, (b) it still holds after the views-per-day normalisation, and (c) at least 2 keyword variants agree. Nothing passes (c).

- Money history is the only niche that passes (a) and (b) on the primary keyword (30 vs 18 vs 11; 30 vs 18 is +12 against a sqrt(48)=6.9 noise bar, about 1.7 sigma; v/d count 38 vs 10 vs 5). It FAILS (c): the variant gives 3/3/6, which is flat or falling.
- Social Security is flat on raw counts (21/18/25, all within noise) and the variant points the opposite way (1/4/5, more in the oldest window).

## 3. What is driving the money-history "rise" (INFERENCE from titles, measured counts)

The W1 top-30 is a live market-sell-off news cycle ("AI bubble", "gold/silver crash", "Stock market crash coming", Nov 2026 titles), from channels with 22K to 42M subscribers, plus several Hindi/Chinese/Japanese videos. The one history-flavoured small winner is "Stocks Just Did Something Only Seen 6 Times Since WWII" (Finance Essential, 2.1K subs, 214K), and big-channel history-framed ones (Mark Tilbury "In 1929, Buying the Dip Lost You 80%", 208K; Infographics Show "History Is Repeating"). So the rise is a news-cycle surge on a crash keyword, not evidence that evergreen "money history" is growing. The keyword tool agrees it is spiky: "stock market crash" shows searchDemandGrowthPct -41.9% (window not stated) while its latest day is +40.8% day over day.

## 4. Test 11: 12-month demand and seasonality

vidiq_keyword_research (mode research, country US, includeRelated false) returns NO 12-month series. It gives only monthly volume, a single searchDemandGrowthPct (window not stated), and the latest day's change. A rising-mode call was not run (R1 already found it returned junk, and the budget was spent on the windows).

| Keyword | Estimated monthly searches (worldwide) | US-only | searchDemandGrowthPct | Latest day (2026-12-13) |
|---|---|---|---|---|
| social security | 1,855,875 | 272,981 | null (moved less than +/-30%) | 110,761, +46.7% day over day |
| stock market crash | 686,888 | 107,396 | -41.9% | 16,358, +40.8% |
| gen x | 985,779 | 242,719 | null | 17,829, -33% |
| aging in place | 63,799 | 12,152 | -66.6% | not reported |

Reading: Social Security demand is large and not moving by more than 30% (flat on this metric); the +46.7% is a one-day spike (R1 already flagged it). Gen X is flat. "Stock market crash" and "aging in place" show large negative growth, so there is no demand-side support for "rising" in either. Top markets are PK/IN/VN for the Social Security and aging keywords, so these are not US 45-65 volumes. The Q4 seasonality hypothesis (COLA announcement in October, Medicare open enrolment Oct 15 to Dec 7) could NOT be tested: no monthly series, and I did not pull Google Trends. Verdict on seasonality: UNPROVEN. In the supply data the Social Security >=100K count did not jump in Oct-Dec versus September (25 in W3 versus 21 in W1), which is mild evidence against a strong Q4 supply bump, but views-per-day for W1 (35 videos at pace) does show more current velocity, consistent with COLA/benefit-news.

## 5. Test 8: is a Gen X / born 1958-1975 nostalgia lane real?

| Query (long-form) | Window | Videos returned | >=100K | Small (<=50K subs) channels at >=100K |
|---|---|---|---|---|
| "if you were born in 1965 gen x" | W1 | 4 | 0 | 0 |
| | W2 | 6 | 0 (best 19K) | 0 |
| | W3 | 2 | 0 (best 1.2K) | 0 |
| "gen x childhood memories" | 90 d | 50 | 0 (best 78K, 3K-sub channel Factstalgia) | 0 (2 small channels reached 10K+) |
| "1980s childhood we will never see again" | 90 d | 4 | 2 | 2 (Lost America, 10.8K subs, "100 Things From 1970s America We'll Never See Again", 457K, outlier 38.6; Soulful Yesterdays, 33.4K subs, 430K, outlier 185) |

- Distinct small channels with >=100K across ALL nostalgia queries in the last 90 days: 3 (Lost America 457K, Soulful Yesterdays 430K, Flashback Dreams 376K/250K/207K/193K music playlists). The decision rule (promote at >=15, demote at <8) therefore lands on DEMOTE for a Gen X-specific lane. This undercuts R1's "15 hits" claim for the Gen X query, which I could not reproduce (R1's query/time range differed; its 152K "Born 1965-72" video is older or matched a different string).
- Repeat winners: Lost America (10.8K subs) has 456.7K on "100 Things From 1970s America We'll Never See Again" and 64.5K on its 1990s version, i.e. the "100 Things We'll Never See Again" list format works for a small channel in the 1970s decade, not under a Gen X label. Soulful Yesterdays repeats (430K for "Growing Up Black in the 1970s", 10K for the sequel) but sequel performance is 40x lower.
- Age cues: titles that say "born 1965-1980 / Gen X" are dominated by "Psychology of Gen X" clones (8 near-identical titles across 8 channels in W1-W3, typically 0-3K subs, 0-278 views, several with AI-voice or synthetic-narration disclosures in descriptions). The only one above 10K is "Psychology of Gen X Women Born 1965-1980" (Female Psychology with Emma, 9.6K subs, 19.3K views, outlier 16.5). So the age cue is real as a topic but the lane is already crowded with tiny clones and has no 100K proof in the last 90 days.
- Comment ages (second half of the rule) were NOT pulled; no credits left after the date-bounded work.

## 6. Test 6 (hit rate) - adapted, partial

A true hit-rate denominator (all small-channel videos, sorted by date) was not pulled. Partial evidence from the sets above: in the "born in 1965 gen x" pool, 0 of 12 videos reached 100K and 1 of 12 (8%) reached 10K; in "gen x childhood memories" (50 videos), 0 reached 100K and 2 small channels reached 10K+. These pools are search-ranked, not random, so no rate can be quoted. Test 6 stays OPEN.

## 7. Trend verdicts

| Niche | Verdict | Why (counts +/-sqrt, normalisation, keywords) |
|---|---|---|
| Social Security / retirement money | FLAT (not rising) | Primary 21+/-5, 18+/-4, 25+/-5: differences inside noise. Views-per-day count 35/11/10 is higher in W1 but that metric is biased to new videos and the news cycle (benefit changes, COLA). Variant keyword 1/4/5 disagrees. Small-channel >=100K is 1/4/4 (W1 lowest). |
| Gen X and 1970s-80s nostalgia | FLAT at a low level (Gen X-specific lane: not shown) | 1/3/2 on the primary keyword and 0/0/0 on the born-1965 variant; wins come from 3 channels and are one-offs plus music playlists; no Gen X-labelled title reached 100K in 90 days. |
| Money and market-crash history | UNPROVEN (rising on one keyword only) | 30+/-5.5, 18+/-4.2, 11+/-3.3 and v/d 38/10/5 rise, but variant 3/3/6 does not; the rise is a Nov 2026 news-driven sell-off topic; a mix of non-English and large channels; keyword tool shows -41.9% demand growth. |
| Aging in place | UNPROVEN, leaning FALLING/negligible | With the phrase "aging in place" only 1/0/2 videos reach 100K and the median is about 600 views; keyword growth -66.6%. R1's 12/13/3 used other query strings (not reproduced here), so aging winners live under other wordings (assisted living, nursing home), not this term. |
| Vietnam / Cold War | UNPROVEN (noisy, non-monotonic) | 3/11/5, but the W2 bump is partly non-English and non-niche (Arabic, Portuguese, Vietnamese, a Shane Gillis compilation); English small-channel hits about 1/3/0. No variant keyword pulled. |

No niche meets the RISING rule.

## 8. Three biggest remaining weaknesses of this result

1. One query string per niche (variants only for 3 niches, and only a 2nd string). Each niche is defined by an exact phrase, so counts reflect the phrase, not the niche, as the Great Depression versus market-crash split shows. Aging and Vietnam have no variant, so they cannot be called anything but UNPROVEN. The broad "social security" phrase is also dominated by news and big channels; the winners that matter for a small channel (stories, claiming-age explainers) may sit under other strings.
2. The metric still measures supply of views, not demand per window and not a time series. Date-bounded top-50 lists are biased in opposite directions (raw counts penalise new videos, views-per-day favours them), the top 50 may not be exactly the top 50 (approximate view ordering, publishedBefore leaks, language contamination, and only long-form >20 min), and one 30-day window per bucket cannot separate a trend from a news spike. A real trend verdict needs several months of weekly windows or a Google Trends series; the keyword tool gave neither.
3. No audience or hit-rate data. Test 8's comment-age check and test 6's denominator were not run, seasonality (Q4 COLA / open enrolment) was not tested, and the "small channel" counts are tiny (0-7 per cell, so +/-1 to +/-2.6 noise), meaning no small-channel trend difference in this file is statistically meaningful.
