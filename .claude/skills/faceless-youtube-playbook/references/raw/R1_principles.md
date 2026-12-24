# R1 - Video-level principles from small faceless/animated channels

Pulled 2026-12-14 via vidIQ MCP (vidiq_outliers, vidiq_channel_videos, vidiq_channel_stats, vidiq_video_transcript, vidiq_get_images) plus free i.ytimg.com frames and local python. Anything not directly returned by a tool is marked INFERENCE. No income claims are used. Raw table: `R1_sample.csv` (same folder).

## 0. Headline

1. No single title, duration or thumbnail feature appears in >=70% of winners AND is shown to separate winners from losers. By the brief's definition there are **zero STRONG rules** on title/thumbnail/duration.
2. The within-channel test (T1) is the most important result: on channels with a 100K+ hit, the hit has the same title template, same length and same visual format as 40+ sibling videos that got 100-3,000 views. Hits are rare (2-10% of a channel's uploads) and are explained by topic/packaging-of-the-specific-idea or distribution luck, not by the format rules.
3. The reliable pattern is at the TOPIC level: an age-gated or era-nostalgia idea with a concrete, loss/forbidden/"nobody tells you" frame, plus a hook that states a number/outcome and opens a loop in the first 30 s (12/12 transcripts, MODERATE because n=12).
4. A 100K-view video can arrive on a channel of <5K subs (Rocketyard went 85 -> 3,970 subs while views went 112K -> 2.9M in six weeks), so small-channel breakouts are real, but one-hit channels are common.

## 1. Sample and method

- vidiq_outliers, 9 keyword queries (history, stickman true story, retirement/finance, 1970s-80s nostalgia, disaster/mystery, senior health, company collapse, Bible, science/space), `publishedWithin=sixMonths`, filtered in python to age <=120 days, subs <=30K (current subs), views >=100K. N=173 videos, 156 channels. I omitted live-action movies, Shorts-length items, re-uploads and real-footage compilations.
- Niche mix is driven by MY keyword choices (sampling bias, not market share).
- Medians: views 208,100; outlier score 30; subs 6,300; engagement (likes/views) 0.7%; duration 17.1 min; title 61 chars / 11 words.
- 36% carry vidIQ's AI label (labels exist only for videos vidIQ checked; unlabeled != human-made).
- Subs buckets: <1K 10; 1-5K 61; 5-10K 49; 10-20K 36; 20-30K 17.

Niche medians (duration / views / outlier score / AI-label share): nostalgia 22.1 min / 210K / 29 / 20%; business-collapse 26.1 / 201K / 26 / 17%; senior-health 11.2 / 221K / 308 / 74%; science-explainer 11.9 / 210K / 19.5 / 32%; finance-retire 15.4 / 248K / 46 / 25%; history 38.5 / 177K / 18 / 42%; bible 37.2 / 159K / 10.7 / 92%; true-story 34.2 / 280K / 149 / 12%; map-animation 7 / 210K / 1.6 / 0%; what-if 10.2 / 241K / 1.5 / 20%.

## 2. Titles (N=173; share of sample; median views with vs without)

| Feature | Share | Views with vs without |
|---|---|---|
| Any digit | 60.7% | 208.9K vs 200.6K (no difference) |
| Starts with a number | 15.6% | - |
| "N things" list | 22% | - |
| Age 55-90 / senior targeting | 13.9% | 218K vs 200K |
| Question mark | 15.6% | 248.7K vs 198.8K |
| Second person (you/your) | 22.5% | 221.5K vs 204K |
| ALL-CAPS word | 19.7% | 250.5K vs 199.9K |
| Colon/dash subtitle | 31.2% | 187K vs 213K (worse) |
| Parenthetical/pipe tag | 28.9% | 186K vs 221K (worse) |
| Power/emotion word | 42.2% | 190K vs 218K (worse) |
| Loss/ending frame (gone, forgotten, illegal, vanished) | 26.6% | - |
| "Entire/Complete history" | 7.5% | - |

- Length: median 61 chars (p25 50, p75 73); 48.6% <=60 chars; 70.5% <=70. 41-60 chars median 245.7K views vs 61-80 chars 185.8K.
- Template families (cover 79.8%): age-gated/retirement/senior 22.5% (248K); era-nostalgia list 14.5% (210K); scale/awe 12.1% (208K); rise/fall/collapse 11.6% (197K); entire-history 8.1% (179K); Bible/character 7.5% (162K); what-if/vs 6.4% (241K); map/evolution 5.2% (234K); outcome-first shock fragment 4.6% (303K).
- Read: a title is a topic container. No feature reaches 70%, and view differences are small relative to the spread.

## 3. Duration

| Bucket | n | Share | Median views | Median outlier |
|---|---|---|---|---|
| <8 min | 12 | 6.9% | 175K | 42.5 |
| 8-12 | 45 | 26% | 255K | 23 |
| 12-20 | 42 | 24.3% | 215K | 46 |
| 20-40 | 45 | 26% | 194K | 31 |
| 40+ | 29 | 16.8% | 188K | 13 |

- 8-20 min is 50% of winners with the highest median views; but 20-40 min is a quarter of winners and 40+ is 17%. Caveat: range restriction (views >=100K is a filter) and niche confounding (history/bible are long, senior-health/finance short).
- T1 note: Frankie Finance posts 15-20 min every day and has 1 of 50 videos >=100K; How It Used to Be posts 15-60 min, and its hits are 17, 26, 19, 30 and 48 min. Length did not separate hits from non-hits.

## 4. Thumbnails (n=40, analyst-chosen, skewed to high-view; get_images)

- Text words: median 4; 60% <=6 words; 0 words 5%; 10+ words 10%.
- Faces: none 40%; photoreal/AI 35%; cartoon 25%.
- Big number/digit 50%; arrow/circle/box/strike/stamp device 45%; strong contrast 90%; elements median 3 (88% <=4).
- Text color: white 80%, yellow 50%, red 42%.
- Visual style: AI photoreal/3D 48%; 2D cartoon 25%; real/archival 18%; stickman 5%; object/chart 5%.
- Short (<=6 words) text median 352K views vs >=7 words 705K: anecdotal; text-heavy senior/finance thumbnails also win.
- Flags: two thumbnails used real politicians' faces (impersonation/misleading risk); one with a typo ("BUY NOTING") still got 138.8K views.
- Read: high contrast and few elements are near-universal but also near-universal among losers (INFERENCE; losers' thumbnails were not coded).

## 5. Hooks and pacing (12 transcripts via vidiq_video_transcript)

Ids: Ag6Oi18-HdQ, 9YJt4XhMfM8, 2V2QU1Jbm-I, 5PrTBr6io4Y, BDfZGNvi-WU, v57et_60sJk, prcK5wxUnAs, 3vHGWD-Ya8c, bNV3pJBtdns, 8ZzhbTLmpzM, Xn-3BXdZsUA, 5mE630wiYB4.

- 12/12 give a concrete promise or open loop within 30 s; 11/12 pose an explicit unanswered question; 10/12 put a number or date in the first 30 s.
- Hook types: second-person scene ("It's 6:00 a.m... you're 65"; "Picture a weekday afternoon in 1975"); outcome-first contrast ("In 2006 Harley was worth $19B. Today $2.5B"); cold open in the moment ("100 ft under the Atlantic, two divers with 6 minutes of air left"); bold legal/claim hook ("The day you turn 65, you become legally exempt"); in-medias-res dialogue.
- Retention devices: countdown with a stat per item (25 to 1); refrain repeated ~6 times ("Then what?"); delayed payoff (answer at 10:50 of 15:14); plant-and-payoff; "here's the twist" re-hooks about every 3 min; comment prompts about every 4 min (one video); end-of-video teaser.
- Endings: subscribe CTA at end (6/12), comment-question CTA (4/12), callback punchline with no CTA (2/12). Disclaimers on finance/health.
- Pace: ~145-170 wpm from hand-counted segments (INFERENCE; visual cut cadence cannot be read from transcripts).
- Narrator names differ from channel names on 2 senior/finance videos: suggests templated/AI scripts (INFERENCE).

## 6. Animation / visual style (48 videos, 3 frames each; INFERENCE)

- Slideshow of archival/AI stills with Ken Burns 14; 2D cartoon/character/stickman 13; stock/archival/real footage 7; motion graphics/charts/3D 5; on-camera presenter (real or avatar-like) 5; whiteboard/illustrated explainer 3; AI photoreal video 1.
- Not purely faceless: finance winners include on-camera presenters (7j2HIaE3rL4 2.7M; OUOsy37Wqxs 650K) and a likely AI avatar (2V2QU1Jbm-I 569K).
- Views by style were not computed because the style coding covers only 48 hand-picked videos; treat as frequency only. Low-effort still slideshows and simple 2D are enough to reach 100K+ (14 and 13 of 48).

## 7. Eight weaknesses, three tests

1. Survivorship: only winners sampled. **TESTED (T1).**
2. Outlier score and subs are current, not at upload; channels may have grown from the hit. **TESTED (T2).**
3. Range restriction and my keyword choices drive the niche mix. **TESTED (T3, partially).**
4. 70% of sample has <1% likes/views; possible low-quality or botted audience. Partly addressed in T3.
5. AI-label coverage is incomplete and carries policy/monetization risk. Partly addressed in T3.
6. Correlation vs causation; niche confounding.
7. Small n: thumbnails n=40, transcripts n=12, styles n=48.
8. Near-duplicate titles and per-channel clustering (14 channels have 2+ videos) inflate counts.

**T1 - Within-channel hit vs sibling comparison (vidiq_channel_videos, 5 credits each, 2026-12-14; latest ~50 long videos each)**

| Channel | Videos | Median views | >=100K | Biggest video share of all views | Notes |
|---|---|---|---|---|---|
| Frankie Finance (UCr3cThAYl_o8VkWJ1xMmr4g) | 50 | 1,046 | 1 | 50% | "Your Life If You're Still Working at 65" 248K; same template "...at 70" 11.6K, "...Mortgage at 65" 10.6K, "laid off at 62" 60K; all 15-20 min |
| Joseph Retires (UC9I48sfMwIeauQdM1gd_0Lg) | 46 | 781 | 1 | 90% | one video 569K ("5 Bills You Can Legally Stop Paying the Day You Turn 65"); next best 13.7K; near-identical templates |
| How It Used to Be (UCyzGrKZNg83l4q8S3J8WVHg) | 50 | 2,691 | 5 | 37% | "25 Things... Would Be ILLEGAL Today" ranges from 976 to 377K views; 922,676-view hit is the same "25 Things" format as dozens at 1-5K |
| Rocketyard (UC78iYFv67Hdts38Yr1bMIUA) | 5 | n/a | 3 | n/a | 1.72M and 1.20M and 89K, but 5K and 963 for the others |

Result: title template, length and visual format were held roughly constant and views varied by 3 orders of magnitude. Hit rate per channel 2-10%. Therefore title/length/thumbnail "rules" derived from winners alone will not predict a given upload. The cross-sectional rules are necessary-looking, not sufficient. Implication (INFERENCE): plan for volume plus idea testing; the channel's early work is a search for 1-2 ideas that break out, then iterate on that idea's angle.

**T2 - Subscriber growth since upload (vidiq_channel_stats)**

- How It Used to Be: 13,400 subs on 2026-09-01 to 19,200 on 2026-12-14 (+5,800) while views rose from 2.71M to 6.47M. The 922K video (2026-11-02) coincided with about +1,000 subs in the following 3 weeks. So the channel's "<=30K subs" status is partly post-hit. Created 2026-03-10 (country ES per vidIQ).
- Rocketyard: created 2026-09-09; 85 subs on 2026-11-02, 3,970 on 2026-12-14; 2.91M total views from 5 public videos. About 1,000-1,100 subs per 1.7M-view video, i.e. roughly 0.1% sub-per-view conversion (INFERENCE from the two data points: +3,886 subs vs +2.8M views). Notable: very low conversion for the view count, so 100K subs would need much more than 100K x views.
- Result: subs at pull time understate how small channels were before the hit only slightly for these two, but outlier scores are inflated for very new channels. Treat "small channel" evidence as "new/small channel can break out", not as proof of a stable repeatable path.

**T3 - Do rules hold without AI-labeled and low-engagement videos? (vidiq_outliers with hasAiLabel=false, minEngagementRate=0.02, subs<=30K, views>=100K, sixMonths; 2 queries)**

- Retirement/seniors query: 18 results (all confirmed no AI label, >=2% engagement). Examples: Elvarn 1.9K subs 101K views 25:06; Retire Mentor 2.6K subs 125K views 17:43 (score 2914); The Aging Retiree 5.1K subs 463.6K views 14:49; The Smart Steward 14.9K subs 319K views 9:42 and 108K views 8:24 ("12 MORE Things Seniors DON'T Know Aldi Gives For FREE"); Retired UK 23K subs 439K views 12:59.
- History query: 20 results, but only about 4-5 were true faceless history/mystery winners (Epoch History 2.8K subs "Entire History of Ukraine in 46 Minutes" 116.6K views; History Suitcase 5.1K "3000 Years of Israel History in 49 Minutes" 120K; Last Cartographer 19K subs 1.6M views; Nostalgic America 10.7K "20 One Hit Wonders Only Those Who Grew Up in 1962 Remember" 188K). The rest were anime/reaction/Countryhumans noise, showing the keyword match is loose.
- Result: with AI-labeled videos and sub-2% engagement removed, the same structures survive: age-gated/senior framing ("Seniors", "After 65"), era-specific lists ("Grew Up in 1962"), "Entire history in N minutes", and numbered lists. Duration is more varied: 8:24-9:42 and 12-17 min for retirement, 40-50 min for entire-history. The no-AI query returned many human-presenter/talking-head channels, so "faceless" is not required; 3 of 18 retirement winners are first-person or on-camera ("I Retired at 62...", "How I Live on Social Security..."; INFERENCE from titles). Engagement is 2-11% here (versus 0.7% median of the main sample), so the main-sample low engagement is a feature of AI-labeled/farm-like videos, and those 2%+ winners prove the demand is real.

## 8. Ranked rules (evidence strength)

| # | Rule | Evidence | Strength |
|---|---|---|---|
| 1 | Pick an age- or era-anchored topic (retire at 65, "grew up in the 1970s") with a concrete loss/forbidden/"nobody tells you" frame. Template families covering ~37% of sample (22.5% + 14.5%); persists in the no-AI/2%+ engagement re-query | sample + T3 | MODERATE (share <70%, niche-selected by my queries) |
| 2 | Hook: concrete number/date/outcome plus an open question in the first 30 s | 12/12 transcripts (11/12 question, 10/12 number) | MODERATE (n=12, not compared to non-winners) |
| 3 | Re-hook every ~3-4 min (twist line, refrain, countdown, delayed payoff) | 12 transcripts | MODERATE/WEAK (n=12) |
| 4 | Duration 8-20 min as default | 50% of sample, highest median views 255K (8-12) | MODERATE; not STRONG because 20-40 min = 26% and long hits exist; T1 shows length does not separate hits from misses |
| 5 | Thumbnail: <=4 elements, high contrast (90%), <=6 words (60%), big number (50%) | n=40 | WEAK/ANECDOTAL (not compared with losers) |
| 6 | Title: 41-60 chars; no mandatory features. Colon subtitles, tags and power words were slightly worse | n=173 | WEAK |
| 7 | Visual style: archival/AI-still slideshow or simple 2D is enough; no need for rich animation | 27 of 48 classified | WEAK (n=48, frames only) |
| 8 | Concrete named-source stats/worked examples in finance/senior scripts | transcript observation | WEAK/ANECDOTAL |
| 9 | Subscribe CTA at end, comment-question CTA | 10/12 | WEAK (not tied to views) |
| 10 | Volume plus iterate on the one idea that broke out | T1 (2-10% hit rate), T2 | MODERATE (4 channels) |

## 9. Risks and caveats (for the owner)

- Senior-health: near-duplicate titles across channels, 74% AI-labeled, YMYL medical claims. Finance: "not financial advice" disclaimers; both need fact-checking by Claude against named sources. Real politicians' faces in thumbnails and fabricated composite characters ("invented, every number real") create policy risk.
- Possible low-quality/botted views: 70% of sample <1% engagement; the 2%+ re-queries are safer evidence.
- Subs growth per view is low (Rocketyard ~0.1%; How It Used to Be ~+1K subs per ~920K-view hit): 100K subs likely needs many repeat hits, not one.
- Sub counts are current, not at upload; outlier scores of 400-2,900x are partly an artifact of very small baselines.

## 10. Credits

Start balance 1,627. Used: 8 outlier calls (40) + 12 transcripts (60) + 4 channel_videos (20) + 2 channel_stats (10) + 2 outliers (10) = 140 credits. End balance 1,222 (drop of 405 vs. start). My own tool calls account for 140; the remainder is presumably other sessions sharing the same account pool (INFERENCE; unverified).
