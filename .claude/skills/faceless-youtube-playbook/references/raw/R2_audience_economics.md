# R2 audience, saturation, sustain, RPM, AI-backlash (tests 3, 4, 5, 7, 9)
Pulled 2026-12-14 via vidIQ (youtube_search, video_comments, channel_videos, video_earnings_estimate, earnings_calculate). All tests completed; none OPEN, but several are thin (see weaknesses).
Credits: MY calls = 185 (8 searches x5, 15 comment pulls x5, 9 channel_videos x5, 4 video earnings x5, 1 calculator x5). Every call billed exactly 5 (video_comments with maxResult 100 also 5). Balance 1222 at start, 867 at end; the 355 drop includes other agents on the shared account. Raw comment text was coded locally; no usernames recorded, only aggregates.
Method note: age cues coded by regex plus hand review. Birth year/graduation year converted to age in 2026. Where the creator invites ages ("what year did you graduate?") the share of cues is inflated.

## Test 3: audience age (self-reported cues)
Comments pulled: newest-first (order=time) on median-ish videos, top-by-relevance on the AI-test videos. N = non-owner comments incl. replies.

| Niche | Videos (N comments) | Comments with explicit age/birth/grad cue | <45 | 45-54 | 55-65 | 66-75 | 76+ |
|---|---|---|---|---|---|---|---|
| Social Security / retirement money | 3 (Erin 106, Retirement Nerds 130, Housing 93 = 329) | 6 (1.8%) | 0 | 0 | 4 | 2 | 0 |
| Money / crash history | 4 (23, 106, 179, 197 = 505) | 5 explicit (1.0%) + 5 "I lived through 1987" implicit | 1 | 0 | 0 | 2 | 2 |
| Nostalgia, 1970s HS/childhood | 2 (65, 107 = 172) | 31 (18%) | 1 | 0 | 7 | 21 | 1 (+1 unplaced) |
| Nostalgia, 1960s candy | 1 (160) | 11 (6.9%) | 0 | 0 | 1 | 7 | 3 |
| Nostalgia, Gen X "born 1965-72" | 1 (184) | 31 (16.8%) | 0 | 5 | 26 | 0 | 0 |
| Aging in place | 4 (129, ~30, 93, 113 = 365) | 25 (6.8%) | 0 | 0 | 0 | 15 | 10 |

Reading (MEASURED unless stated):
- SS: the few self-reports are 62-75 (4 of 6 in 55-65), but only 1.8% of comments carry one, so the share estimate is very noisy (n=6). Decision rule (>=10 cues from 3 videos) NOT met -> age claim UNPROVEN, leaning 55-70. Most SS comments are numbers and Medicare complaints. A cluster of templated "helpful breakdown" praise comments looks like comment-bot activity on small/medium SS channels (INFERENCE).
- Money history: almost no age cues; the top video (1KaodCnIp6Y) reads young (index funds, Anthropic IPO, jokes). The 1929-themed Greenback Stories video had 4 explicit ages, all 69-79. Mixed, fails the rule: UNPROVEN, probably 25-45 on stock-crash topics and 66+ on "how it felt in the Depression/US decline" topics (INFERENCE).
- Nostalgia: age follows the era named in the title. 1970s HS = 66-75 (70% of cues). 1960s candy = 66+ (91%). "Born 1965-72" = 45-65 (100% of 31 cues: 84% 55-65, 16% 45-54). That is the only niche with a MEASURED 45-65 audience, and it is by construction of the title.
- Aging in place: 0 of 25 self-reports are under 66; 40% are 76+. 45-65 only appears as adult-child/caregiver cues (about 6-8 comments, INFERENCE for audience size).
Decision rule (>=50% of cues in 45-65): PASS only Gen X born 1965-72 (100%). SS passes on shares (67%) but fails the minimum-cue count. Fail: 1970s nostalgia (23%), 1960s (9%), aging (0%), money history (0%).

## Test 4: saturation (search, last 90 days from 2026-09-15, US region, 25 results each)
Channel counts and subscribers from the search results. "Small-long" = channel <=50K subs and video >=4 min.

| Niche query | Order | Distinct channels | >500K subs | <=50K subs | small-long | Median views | Videos <10K views | Channels <1K subs |
|---|---|---|---|---|---|---|---|---|
| "social security retirement explained" | viewCount | 20 | 3 (12%) | 9 (36%) | 8 | 410K | 0 | 1 |
| same | relevance | 22 | 4 (16%) | 13 (52%) | 6 | 72K | 9 | 9 |
| "stock market crash history" | viewCount | 23 | 17 (68%) | 4 (16%) | 4 | 951K | 0 | 0 |
| same | relevance | 25 | 3 (12%) | 18 (72%) | 10 | 20K | 10 | 11 |
| "growing up in the 1970s nostalgia" | viewCount | 19 | 0 | 17 (68%) | 14 | ~150K | ~3 | 4 |
| same | relevance | 21 | 0 | 19 (76%) | ~15 | ~1.6K | 15+ | 9 |
| "aging in place seniors living alone" | viewCount | 16 | 1 (4%) | 22 (88%) | 21 | 10.9K | 11 | 10 |
| same | relevance | 23 | 1 (4%) | 23 (92%) | 13 | 226 | 20 | 17 |
Nostalgia rows were counted by hand from the displayed results (no file saved), so +/-2.

- Share of top results from >500K channels: SS 12-16%, MH 12% (relevance) to 68% (viewCount, because the head term is news: Diary of a CEO, CNN, Indian finance channels), nostalgia 0%, aging 4%.
- Share from <=50K channels: aging 88-92%, nostalgia 68-76%, MH 16-72%, SS 36-52%.
- Upload velocity / flooding (MEASURED): relevance lists for aging and nostalgia are dominated by channels with <1K subs posting daily and getting 20-1,000 views. Channels in the sample post about daily (Greenback Stories 50 uploads in 64 days, Front Porch Almanac 50 in 55, Every Topic Explained 50 in 59, Older Gen X channel 50 in 28). Near-duplicate titles are common in aging ("30 Home Hacks Seniors Living Alone" appears on at least 2 channels, "No Nursing Home Needed" on 2, many "10-13 Things That Make Living Alone Easier After 60/70").
- Decision rule (purple = <=50% big AND >=4 of 20 small published in 90d): all four pass the purple test on the rule as written because the rule only counts big channels, so it does not discriminate. A stricter reading, share of results with <10K views (a proxy for being buried): aging 44-80%, nostalgia (relevance) ~60%, MH relevance 40%, SS relevance 36%. Aging is the most flooded; SS is the least flooded among the four but the head term has strong mid-size incumbents (credentialed CFP channels at 450-480K subs, 1M+ Kevin/Erin-type channels).

## Test 5: sustain after a hit (channel_videos, long format, latest uploads; 9 channels)
"Follow-up" = uploads after the breakout video. Views as of 2026-12-14, so the newest videos are still accumulating.

| Channel (niche) | Uploads seen | >=50K views (all) | Follow-ups >=50K after the hit | Median views of all shown | Verdict |
|---|---|---|---|---|---|
| Jonathan Funk RSSA (SS) | 17 (Mar-Oct) | 2 (891K, 80K) | 0 of 2 | ~0.5K | lottery (hit rate ~12%, other 15 videos median 0.5K) |
| Social Security Daily (SS) | 10 | 1 (543K) | 0 of 9 (best 30K) | ~0.7K | lottery |
| The Same Chart (MH) | 11 | 2 (1.0M, 58K) | 1 of 4 (58K, plus 20K) | ~0.4K-2K typical, 11K post-hit | partial |
| The Greenback Stories (MH) | 50 (daily) | 1 listed (78K) plus the 609K hit just outside the list | 1 of ~50 | ~0.2K | lottery (daily output, ~2-4% hit rate) |
| Every Topic Explained (MH/general, AI-labeled) | 50 | 2 (168K, 55K) | 1 | ~0.1K | lottery |
| Joan Whitaker (aging, AI-labeled persona) | 26 | 8 (31%) | 7 | 16K | repeatable |
| Psychology for older Gen X (nostalgia, AI-labeled) | 50 (28 days) | 4 (8%) | 3 of ~35 | ~1K | repeatable-ish (hits cluster; 4 of 50) |
| Front Porch Almanac (nostalgia 1950-70s, AI-labeled) | 50 (daily) | 1 (511K, the first in list) | 0 of 49 | ~0.2K | lottery (best follow-up 1.8K) |
| Canada Rewind (nostalgia) | 30 | 7 (23%) | 6 of 29 | ~2.5K | repeatable |

- At least one follow-up >=50K: 6 of 9. Three or more: 3 of 9 (Joan Whitaker, Older Gen X, Canada Rewind). None: 3 of 9 (Funk, SS Daily, Front Porch).
- Red-team rule (repeatable if >=4 of 7 have post-hit median >=20K; lottery if >=5 of 7 have median <5K): median <5K for 7 of 9 channels, median >=20K for 0. By rule: LOTTERY.
- Hit rate per upload for channels that publish daily is 2-8%; for the three that sustain it is 8-31%. Plan on roughly 15-50 uploads per hit for a formulaic daily channel (MEASURED on these 9; selection bias applies since they were chosen because they hit).
- Sustaining channels share a pillar format that gets re-run (Joan: first-person aging/assisted living; Older Gen X: "Born 1965-72" identity; Canada Rewind: "20 X Only Canadians Who Grew Up in the 1970s Remember").
- Pattern worth noting: all four channels with 10-minute explainer SS/MH formats got <=1 follow-up hit.

## Test 7: modeled RPM (vidIQ model; NOT measured earnings)
One video per niche (5 credits each), US/GB country proxy, all returned category "Lifestyle".

| Niche (video) | Views | Modeled mid earnings | Modeled RPM mid per 1,000 views (low-high) |
|---|---|---|---|
| SS (uQB9hVNXvLo, US) | 891,317 | $2,286 | $2.57 ($1.54-$4.10) |
| Money history (1KaodCnIp6Y, country unknown) | 1,008,508 | $1,552 | $1.54 ($0.62-$3.69) |
| Gen X nostalgia (ZqAkiHQhsRo, GB) | 152,254 | $351 | $2.31 ($1.39-$3.69) |
| Aging in place (2_YQ4mzTpno, US) | 124,105 | $318 | $2.56 ($1.54-$4.10) |
Calculator check: 100,000 monthly views, US, long, category Business = $456 mid = $4.56 per 1,000 (low $2.74, high $7.30), i.e. 1.8x the Lifestyle figure.
- The model keys on category and channel country, not topic. All four were classified Lifestyle, so SS, aging and (US-based) nostalgia come out identical at about $2.56. The differences above are geography (GB, unknown country) rather than niche. Rule "SS or MH >=2x nostalgia": NOT met in the model (SS 1.1x). If YouTube classifies a finance video as Business, the model gives 1.8x; real finance RPM can be higher or lower (UNPROVEN).
- Sanity scale: 100K-view video at $2.5 RPM = about $250 modeled. With production at 10-30 founder hours, per-video income at the 20K-50K-view median is $50-125. Economics depend on hit rate, not RPM.
- Plus caveats: no viewer geography, older audiences skew US (positive), assumes monetized, ignores ad suitability limits on finance/alarmist titles.

## Test 9: AI backlash (top-liked comments, 7 videos, N = 1,029 non-owner comments)
| Video | Style | N | AI/slop/robot-voice complaints | Notes |
|---|---|---|---|---|
| 1KaodCnIp6Y The Same Chart | code-built stylized finance | 179 | 0 | one neutral question "did the creator use AI tools" (9 likes), one comment guessing Claude + Remotion (3 likes) as praise |
| vBf1CRMeu1o Front Porch Almanac (AI-labeled, 1960s candy) | AI images, narrator | 161 | 0 | 1 comment praises the narrator's wit; 11 commenters aged 64-81 |
| 2_YQ4mzTpno Joan Whitaker (AI-labeled persona) | first-person 76-year-old persona | 93 | 3-4 (about 3-4%) | "This video is slop", "Robot with a name", "point of those images is what? I stopped watching"; likes 0-2 |
| MNsIpJwUyVE Ruby Dawson (82-year-old "Meemaw" persona) | persona, AI-labeled | 115 | 0 | engaged tone, viewers aged 69-81 thank the "Ruby" persona |
| hNuWYk9YQsc Housing (AI-labeled SS tax tips) | AI voice, stock-style | 93 | 4 (4.3%) | "AI junk video", "AI crap", "voices drift from one accent to another", "take the word of AI on YouTube?"; likes 0-1; top comment (86 likes) is about the topic |
| ZqAkiHQhsRo Older Gen X (AI-labeled) | AI-style narrated | 189 | 0 | 31 commenters share birth years and personal stories |
| 4RGN5oRYYgY Greenback Stories | narrated chart/stylized | 199 | 1 ("So tired of AI.", 46 likes, ambiguous: may be about AI bubble news) | rest engage with the topic |
- Total clear complaints 8-9 of 1,029 (about 0.8%); none in the top 10 by likes on any video except the ambiguous 46-like "tired of AI" comment on a finance video. By the red-team rule this is GREEN on the sampled videos (complaints <2 per 100 and none top-3 except one ambiguous).
- Prior R1 evidence conflicts: R1 found a 225-like "This woman speaking is AI" on pQEPXtBRhxs (Joan Whitaker, the realistic first-person persona) and a reply thread. So the risk concentrates in realistic first-person synthetic voices (aging persona) and in generic stock-style AI voice + images in finance, not in stylized charts or obviously illustrated narration.
- Engagement with content (comments about the topic, personal stories, corrections, questions) is the large majority in every video.

## Verdict per niche
| Niche | Older-audience fit | Saturation | Economics (modeled) | AI-backlash risk |
|---|---|---|---|---|
| Social Security / pre-retirement | UNPROVEN (self-reports 62-75 but n=6; leaning 55-70) | MEDIUM: head term has 450K+ credentialed incumbents; relevance list 36% of videos <10K views; 5 channels with 0-1 follow-up hits | Modeled $2.6/1K as Lifestyle (up to ~$4.6 if Business); highest plausible RPM; 2 of 2 SS channels were one-hit | MEDIUM: 4% complaints on AI-voiced SS video |
| Money / crash history | UNPROVEN (top video reads young; Depression-themed video older, 66-79) | MIXED: head term 68% from 500K+ news channels; history long tail is open but 40% of results get <10K views | Lowest modeled $1.5/1K (country unknown); upside if Business | LOW: stylized chart channel 0 of 179 |
| Gen X / Generation Jones nostalgia (born 1965-72 framing) | MEASURED for 45-65 (31 of 31 cues are 45-65) on one video; 1960s/1970s eras measure 66-75 | MEDIUM-LOW: 0% big channels, but tiny daily channels flood relevance; hit rate 8%, a lone channel | Modeled $2.3/1K (GB-based channel) | LOW: 0 of 189 on AI-labeled Gen X video |
| Aging in place | MEASURED 66+ (0 of 25 under 66); 45-65 only as caregivers (INFERRED) | HIGH: 88-92% of results from <=50K channels, 44-80% of results <10K views, clone titles, daily uploads | Modeled $2.6/1K | MEDIUM: persona-realism backlash (R1 225-like comment; 3-4% here) |

## Three biggest weaknesses of these results
1. Age evidence is thin and self-selected. Only 1-18% of comments carry an age cue; SS and money history never reached the 10-cue threshold; the Gen X result comes from one video whose title names the birth years (circular), and ages of people who comment are not the age of people who watch. The older-audience fit is MEASURED only for what commenters say, not for watch-time demographics.
2. Sample design. Saturation uses single head queries, one 25-result page per order, and the nostalgia searches were hand-counted; 9 sustain channels were picked because they hit (survivorship) and the Greenback hit video fell outside the 50-upload window; views on December uploads are still accumulating, so follow-up counts understate. Comment pulls on SS videos include apparent bot comments.
3. RPM is a model that ignores topic: all four niches were labeled Lifestyle, so the spread is geography, and the Business calculator check is one data point. There is no measured RPM, no retention, and no viewer country. Economics conclusions (hit rate matters more than RPM) rest on modeled dollars and 9 channels.

## Files and raw data
Search digests and cue-coding scripts: /tmp/claude-0/-home-user/2442c9ac-1f1c-517a-b586-daf5bc0abaf2/scratchpad/yt/work_r2/ (search6.json, cues.py, cues2.py). Comment and channel pulls are in the Claude tool-results folder.
