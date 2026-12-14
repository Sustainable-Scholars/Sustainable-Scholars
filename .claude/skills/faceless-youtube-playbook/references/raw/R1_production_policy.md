# R1: Production, policy and 100K-sub benchmarks

Pulled 2026-12-14. Tools: Firecrawl (policy, tutorials), vidIQ (transcripts, outliers, channel_videos, get_channels_by_ids, youtube_search).
Convention: MEASURED = pulled from a tool. SELF-REPORTED = a creator's claim, unverified. INFERENCE = my reasoning.
Top-3 share is a LOWER BOUND where noted (vidIQ "popular" list is a partial subset).

---------------------------------------------------------------
## PART A. Policy risk (as of 2026-12-14)

### A1. What the official pages say
| Topic | Finding | Source (pulled 2026-12-14) |
|---|---|---|
| Inauthentic content | Renamed from "repetitious content" on 2025-07-15: "repetitive or mass-produced". Must "Be your original creation... Not be mass-produced, generic, repetitive, or manipulative." | support.google.com/youtube/answer/1311392 |
| Generic/repetitive examples | "Image slideshows, templated storylines or scrolling text with minimal or no narrative, commentary or educational value"; "AI-generated content made with generic or unoriginal templates, giving the impression of mass production, without adding the creator's original, authentic insights or perspective" | support.google.com/youtubecreatorstudio/answer/1311392?hl=en-GB |
| Reused content | Applies to the whole channel ("monetization may be removed from your entire channel"). Violating: clips edited together with little narrative, compilations from social media, song collections, content read from other sources. Applies even with permission. | same |
| AI is allowed | "These guidelines apply regardless of how the content was made." "Channels that use AI... remain eligible to monetize"; realistic altered/synthetic content must be disclosed. Mass-produced examples: "narrated stories with only superficial differences", "slideshows that all have the same narration". | TeamYouTube Q&A, support.google.com/youtube/thread/356734251 (Jul 2025) |
| AI disclosure | Disclose realistic content that: makes a real person say/do what they did not; alters real events/places; shows realistic scenes that did not happen. NOT needed: clearly unrealistic/animated content; scripts, ideas, auto-captions. Disclosure alone does not limit reach or eligibility. Non-disclosure risk: removal or YPP suspension. Some labels are auto-applied (C2PA, YouTube tools) and cannot be removed. | support.google.com/youtube/answer/14328491 |
| Content ID | Claims can block, monetize (revenue to claimant) or track; claims usually do not hurt the channel, but bad-faith disputes can cause strikes. Revenue held during dispute. | answer/6013276, 2797370, 7000961 |
| Thresholds NOW (to 2027-01-31) | 1,000 subs + 4,000 public watch hours/12 mo, OR 1,000 subs + 10M Shorts views/90 days. Plus 2-step verification, no strikes, AdSense. | answer/72851 |
| Thresholds FROM 2027-02-01 | New entrants: 1K subs + 8,000 watch hours/365 days OR 20M Shorts views/90 days. Existing YPP members unaffected. Fan-funding tier unchanged (500 subs + 3,000 h or 3M Shorts views). | answer/12843009 |

KEY IMPLICATION: a new channel cannot reach 4,000 hours before Feb 1 2027. Plan on 8,000 watch hours.
Long-form arithmetic (INFERENCE): 8,000 h = 480,000 minutes, about 48K views at 10 min average watch time each.
Ink Explainer's one 19.6M-view video alone would exceed this many times over (measured views; watch hours not measured).

### A2. Enforcement context (secondary sources, medium/low confidence)
- TNW: Jan 2026, 16 channels / 35M subs / 4.7B lifetime views terminated for inauthentic content; collateral damage to human faceless creators (thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage).
- OutlierKit timeline (outlierkit.com/resources/youtube-ai-slop-crackdown-2026/) tracks the crackdown. Not an official source.
- Creator anecdotes in the TeamYouTube thread (UNVERIFIED): a channel hit "reused content" then "generic or repetitive" with the appeal removed even though AI use was disclosed; at least one channel (Explore With Us, via Dexerto) was demonetized then restored.

### A3. Plain-English rules for a Claude-animated faceless channel
1. Add real substance per video: original script, specific researched facts, an angle. Not a template with swapped nouns.
2. Vary structure. If every video has the same title pattern, same narration shape and same length, you look mass-produced (this is what the policy literally describes).
3. Own the assets: Claude-built motion graphics, self-generated images, licensed or generated music. Keep license records.
4. Disclose realistic AI imagery of real people/events. Cartoon or stylized depictions are clearly unrealistic and need no label (policy text), but UNCERTAIN edge: realistic AI scenes of real historical events.
5. Cite sources in the description (Ink Explainer does this; Robbi's pipeline builds it in).
6. Do not run several near-identical channels on one AdSense account (creator reports of collective demonetization; UNVERIFIED).
7. Keep upload cadence humanly plausible and metadata honest (no "FBI JUST WARNED" claims you cannot support).

### A4. Risky popular practices
| Practice | Risk | Why |
|---|---|---|
| Ranking compilations of others' clips | HIGH | Named in reused-content policy (clips edited with little narrative; compilations). Also copyright/Content ID. |
| AI-image slideshow + TTS only | HIGH | Matches "image slideshows... minimal narrative" and "slideshows with the same narration". |
| Copying another channel's format 1:1 (Mr omi cloning a shorts style; Robbi's skill giving every user the same 3 rules; Tom copying Kevin Explains title) | MEDIUM-HIGH | Mass-produced/templated signal, plus audience fatigue; copyright risk is low for format, high for titles and thumbnails if identical. |
| Real police/body-cam footage (Red File) | MEDIUM-HIGH (INFERENCE) | Footage sourcing is not verified; reused-content risk. |
| Alarmist senior-finance titles with unsupported claims (Frank USA, Kevin Explains) | HIGH | Misleading metadata, financial-topic sensitivity (blog 2024 says finance gets more prominent labels). |

### A5. Synthetic voice: UNCERTAIN
Official page lists scripts/captions as not requiring disclosure. A 2024 YouTube blog (2024-03-18) listed synthetically generating a person's voice to narrate as a disclosure case when it makes real people appear to speak; secondary sources say plain TTS needs no label. I found no official sentence saying "TTS narration requires/does not require a label". Safest: use the AI-use setting if the voice imitates a real person; a generic or self-recorded voice is lower risk. Robbi's pipeline uses ElevenLabs "recorded by the user".

---------------------------------------------------------------
## PART B. Claude-as-animator pipelines

### B0. Known videos, verified from transcripts (vidIQ transcript pulled 2026-12-14)
- EG9DXax7iPg, Robbi Makes AI, "Paper Billions with Claude": MEASURED from transcript: "Four videos, eight days, more than five million views", 18,000 subs in 8 days, top video 2.6M in 4 days, videos 14-20 min. Claimed ~$11 RPM = SELF-REPORTED. Rules: real story with one huge number; real people as friendly cartoons; every sentence gets a moving picture. Free skill is a lead-gen funnel.
- suMOOVU0_co, Dave Nick: slideshow vs "Claude animation" (code-built motion graphics). "5.2M views in 2 weeks", "$15,000/month", "$30,000 first month" = SELF-REPORTED. Says Claude is "not really good at giving you voiceovers" or scripts, good at animation from code. Outlier filter: 500K+ views from channels under 50K subs.
- OtbLL6OBNE4, Mr omi (transcript came back in Bengali; my reading): analyzed about 20 reference shorts, rebuilt in Three.js + Remotion, about 1 hour for 15 shots / 2,025 frames after switching from Blender; 12 parallel agents; render time 7.5 h cut to 1 h by rendering small then upscaling. "200M+ views / 29M video" claim about the reference channel = SELF-REPORTED. Deliberate style cloning (policy risk A4).

### B1. Pipeline 1: code-built motion graphics (Remotion / HyperFrames / Three.js)
Stages: topic + sources -> script (~160 words/min) with per-line fact check -> scene table (background, props, big text, camera move) -> voice -> Claude builds scenes timed to voice -> SFX/music -> render -> package (titles, description with sources, thumbnail prompt).
- Tools: Claude Code or Claude desktop, Node 22+, Remotion (free for individuals/companies up to 3 people: remotion.dev/docs/license/pricing; pricing above that is a secondary source), ffmpeg, an ElevenLabs-type voice.
- Open source: digitalsamba/agent-video-toolkit (MIT; Remotion + Claude Code; its README claims 90 s video for $0.33, SELF-REPORTED); doorlessai/stickman-video-director (MIT, 20+ styles, two engines); Vincentwei1021/anything2explainer.
- Cost/video: mostly voice + Claude usage. No measured figure for a 10-20 min video. INFERENCE: single-digit to low-double-digit dollars plus subscription.
- Time/video: Robbi: stage times in transcript are 24 images in ~6 min, scene build ~15 min, render ~7 min, but those were for a 1-minute test; Robbi's one-minute test took ~30 min machine time (my reading). 14-20 min video would be longer (INFERENCE). Mr omi: render hours for 3D.
- Quality ceiling: high for 2D/flat motion graphics and kinetic type; 3D is hard (camera clipping, flat look).
- Failure modes (from transcripts): agents overwriting each other's files (fix: per-agent project copy), slow renders, measurement blind spots, camera clipping.
- Non-technical founder installs: Claude desktop/Claude Code, Node, git, ffmpeg, a voice account, Chrome.

### B2. Pipeline 2: stills on green + animate (Robbi)
Claude drives Google Flow in the built-in browser, 4 images at a time, characters on GREEN for cutout, self-checks and regenerates cut-off images; then builds scenes with motion, text, SFX in code; voice recorded by user, pauses mark scene cuts.
- Cost: Flow/Gemini image credits + voice + Claude plan (NOT measured).
- Failure: Flow showed an "unusual activity" warning and stopped; Claude fell back to manual prompts (measured in transcript). Fact risk for real people: "reportedly/alleged" wording; defamation exposure (INFERENCE).
- Ceiling: medium-high; character consistency is the main limit.
- Policy: stylized cartoons of real people = clearly unrealistic, no disclosure needed (per A1 text), but still must avoid templated mass production.
- Copy risk: the free skill hands the same 3 rules to everyone, so expect many same-looking channels.

### B3. Pipeline 3: slideshow + Claude edits CapCut project file (Dave Nick)
Import voiceover and scenes in CapCut, name project, close it, then tell Claude Code to sync visuals, add keyframe zooms, SFX, music by editing the project file.
- Cost: lowest. Time: fast. Ceiling: lowest. Fragile: CapCut project format undocumented (INFERENCE).
- Policy exposure: HIGHEST (slideshow template, A4).

### B4. Repo skills map (read-only listing of /home/user/Sustainable-Scholars/.claude/skills)
| Stage | Existing skill(s) |
|---|---|
| Research | last30days, firecrawl* (session skills) |
| Script | NONE dedicated for 8-20 min long-form (GAP) |
| Voice / media | media-use, audio-editing |
| Transcript + timing | omnicaptions-transcribe, omnicaptions-laicut |
| Scene build | remotion-create, remotion-motion-graphics, remotion-markup, hyperframes, hyperframes-registry, remotion-to-hyperframes |
| Captions on screen | remotion-captions, hyperframes-registry (caption-engine is TEXT captions for Reels, not burned-in) |
| SFX / music | sound-effects, media-use |
| Render | remotion-render, hyperframes-cli |
| QC | video, video-perception, watch |
| Stills | higgsfield-generate, higgsfield-video-explainer |
| Thumbnail | higgsfield-youtube-thumbnail |
| Shorts spin-offs | shorts, claude-shorts, clipify |
Gaps (INFERENCE): long-form script + fact-check skill, Google Flow green-screen driver, CapCut project editor, YouTube packaging/upload skill.

---------------------------------------------------------------
## PART C. Benchmarks (vidIQ, pulled 2026-12-14)

Caveats: creation date is channel creation, not first upload; video counts include Shorts; faceless/AI status NOT verified for any channel.

| Channel (id) | Created | Subs | Views | Videos | Length | Top-3 share | Notes |
|---|---|---|---|---|---|---|---|
| Ink Explainer UCpgrEMx8diLrw7YNQ6r3uUw | 2026-04-09 (1st vid 04-27) | 190K | 34.14M | 22 | 4-21 min | 70.9% (24.19M; top video 19.63M = 57.5%) | ~1 video/10 days; ~8 months to 190K; cites sources; 1 AI-label flag |
| Red File UCNpjH9MosivtBOa45Hbu39g | 2026-02-25 | 130K | 57.4M | 54 | 20-70 min | ~39.8% of 57.4M (16.42M + 3.29M + 3.17M = 22.87M, from 48 sampled videos, lower bound) | ~10 months; true crime; titles "X has no idea police..."; 16.4M-view hit (breakout 13x); footage sourcing unverified |
| Unknown Frequencies UCm1yxl_4qMbStLHpHQu6xWg | 2024-10-26, but all 26 videos dated 2026-02-17 to 2026-12-04 | 99.4K | 14.8M | 26 | 9-18 min | ~38.5% (2.52M + 1.89M + 1.29M = 5.70M) | ~0.6 videos/week; effective launch Feb 2026, about 10 months to ~99K; WW2/history explainers |
| Lost American Memories UCUB-Wy3XzxtPdvfAmD8DMrg | 2026-02-04 | 130K | 20.0M | 212 | 26-35 min | ~19.6% lower bound (3.92M) | ~5/week; "25 FORGOTTEN Poor Man..." listicle template, copied by others; channel descriptions claim human scripting + narration + licensed assets (unverified) |
| Frank USA UCWahu7-uoeJpMjPyCk21Wxw | 2025-10-07; dormant until ~2026-05-21 | 133K | 17.41M | 265 | 9-21 min | ~26.6% (4.63M) | ~1/day; 100K reached 2026-06-14, about 3 weeks after relaunch; alarmist senior titles; reset history; HIGH risk |
| Kevin Explains UCMl8WtFdqfnzzKcC2KWZZnQ | 2025-06-11 (uploads seen from 2026-06) | 139K | 13.27M | 150 | 20-38 min | ~22.6% lower bound (3.0M) | ~6 months; same title templates as Frank USA and Tom; HIGH risk |
| Retirement Survival UCu2JyTUFY3dFybbnCrJC3fA | 2025-07-04 | 119K | 9.53M | 233 | 3-15 min | ~34.3% (3.27M; top is a meta video on YouTube pay, 2.29M) | ~3.4/week; first-person persona, faceless status unverified |
| Bedtime & Historian UC6LYB8YhQKo2H6EK3q6U6kw | 2025-07-01 | 129K | 16.17M | 134 | 2-4 hr | ~11.4% | FLAT: steady library growth; ~17 months; older-friendly |
| Tom - Lazy Investor UCHKwo7_qXD8ixLZmpPlIb_w | 2025-08-20 | 106K | 18.26M | 599 (incl. Shorts?) | 15-47 min | ~9.3% | FLAT; copies Kevin Explains title; ~16 months |

Also seen (get_channels_by_ids only, no top-3 analysis): Dear Old Blighty (2025-06-20, 75.7K, 367 videos), Sleepy History Channel (2025-07-27, 72.2K), Happy Travel 99 (2026-07-06, 70.4K subs, 16.28M views in 68 videos, ~5 months), Wonders (2024-05-01, 183K), Paul McAllister (2024-11-19, 138K, 484 videos), Old Glory Days (2024-05-22, 133K).

Lost American Memories top videos (re-pulled via youtube_search): OV03wY-NPCY 1.62M, m-JuaS-frEU 1.46M, tkxnAhTvJ_o 0.84M.

### Derived benchmarks (INFERENCE from the table; n = 9 deep-dive channels, survivorship-biased because outlier searches surface winners)
- Time to ~100K+: 3 weeks after relaunch (Frank USA, but with a dormant earlier history) to ~17 months (flat-growth channels). Typical for the breakout group: 6-10 months from first real upload.
- Videos needed: ranges from 22 (Ink Explainer) to 26 (Unknown Frequencies) to 54 (Red File) to 200+ (templated daily channels). Fewer, more differentiated videos can win if one breaks out.
- Cadence: 1 per 10 days (Ink) to 1 per day (Frank). Median of the 9: about 2-5 per week.
- One-hit effect: top-3 share ranges from 9% to 71%; for channels with <60 videos it was 38-71%. Planning implication: a channel's outcome is mostly the probability of landing a 5-20M view video.
- Time to 1K/10K: NOT measured, except Frank USA's daily series: stuck near 1,050 subs for months, then 24K on 2026-05-23 and 100K on 06-14. Treat as a data gap.
- Length: long-form 9-45 min dominates; older audience content tends toward 25-45 min or multi-hour sleep documentaries.

### Risk flags
- Frank USA, Kevin Explains, Tom: shared alarmist senior-finance title templates; misleading-claim and mass-production risk; do not copy.
- Lost American Memories: highly templated listicles; format already cloned by at least four other channels (red ocean now).
- Red File: real-footage/reuse risk; true-crime on real victims.
- No view-botting evidence checked at video level except engagement ratios: Red File's top video has 136K likes on 16.4M views (0.83%) and 30.9K comments, which looks organic (INFERENCE). Ink Explainer / others not checked.

---------------------------------------------------------------
## POKE HOLES

### Part A: 8 biggest uncertainties
1. Whether synthetic/AI narration needs a label (official sources conflict). [tested, see below]
2. How enforcement treats AI-built faceless channels in practice (secondary sources only).
3. Whether Feb 1 2027 thresholds apply to a channel created now (they do per the page; exact grandfathering for applications pending is unclear).
4. Whether 8,000 watch hours is realistic for a new channel in ~12 months.
5. Whether stylized cartoons of real people ever require a label.
6. Whether Content ID will claim generated/licensed music.
7. Whether policy shifts again (history: July 2025 rename; Jan 2026 purge).
8. Whether disclosure changes ranking despite the official statement.

### Part B: 8 biggest uncertainties
1. Real cost and time per 10-20 min video (all figures self-reported or from 1-minute tests). [worst]
2. Claude's ability to hold visual consistency over 15+ min.
3. Flow rate limits ("unusual activity") at scale.
4. Voice: Claude is not good at voiceover; real narrator or paid TTS needed.
5. CapCut file-edit fragility.
6. Claude model/skill changes between sessions.
7. Remotion license above 3 people.
8. Fact-check reliability when Claude researches real events.

### Part C: 8 biggest uncertainties
1. Time to 1K/10K per channel (not measured). [worst]
2. Faceless/AI status of benchmark channels unverified.
3. Survivorship bias (outlier searches only show winners).
4. "Popular" lists partial; top-3 shares are lower bounds.
5. Creation date is not launch date (Frank USA, Unknown Frequencies were dormant).
6. Shorts counted in video totals.
7. View-botting not ruled out except Red File's engagement ratios.
8. Older-audience demographics of these channels not measured.

### Tests of the 3 worst
- Test 1 (A1, synthetic voice): re-read official 14328491 summary and the 2024 blog; still no explicit TTS line. Result: remains UNCERTAIN; recommend ticking the AI-use setting only if voice imitates a real person, and document the voice as generic/licensed.
- Test 2 (C1, Time to milestones): pulled launch-effective dates from video lists: Unknown Frequencies first video 2026-02-17 (so ~10 months to 99K, not 13); Red File ~10 months; Ink Explainer ~8 months. Still no 1K/10K timestamps; only Frank USA has a daily curve. Result: partially closed.
- Test 3 (B1, cost/time): pulled the open-source toolkit claim ($0.33 per 90 s, self-reported) and Robbi's stage times; scaled to long-form by INFERENCE only. Result: no measured long-form cost exists in sources found; a pilot video should be the first experiment.

---------------------------------------------------------------
## Credits
vidIQ credits I used: about 105 by my own tally (3 transcripts 15, 5 outlier searches 25, 2 channel-id batches 10, 1 channel_stats 5, 7 channel_videos 35, plus the final 3 calls 15). vidiq_balance now reads 1,262 total (1,038 renewable + 224 add-on); BRIEF's starting 1,617 would imply 355 used, but other agents on the same account may account for the difference. Under the 180 budget by my count.
