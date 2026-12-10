# Round 3 (client feedback, 2026-12-10)

Client: **B (slow) is the favourite**: "really, really good", everything after the opening is perfect. The **network effect** (branches connecting people) is the strongest idea in the whole set: keep it in A and B, and make a new 15 s reel that is only about it. **A (fast)** has too much going on, not enough clarity, the opening changes too often, and info flashes by too fast to read. Remove the "staticky" filter look.

## Readability rule (all videos, non-negotiable)
Every text line must be **fully visible and still** (not animating in or out) for at least `0.5 s + 0.25 s × words`. Example: "Most connections don't end." (4 words) = at least 1.5 s fully visible. Never two different text blocks changing within the same 1 s. One idea on screen at a time.

## B v3: "The one that got away" (only the opening changes)
Keep everything from the 3D card reveal ("What if every hello *stayed?*") to the end **exactly as v2** (tap, Share yours, Book a call, Your list, constellation, CTA). Rebuild only the opening, slower and as a little story with an emotional turn:

| Time (approx) | Text (fully readable) | Picture |
|---|---|---|
| 0.0-1.9 | **Your network is *leaking.*** | Dark, warm light, a few paper cards drifting slowly in the background, out of focus. |
| 1.9-3.9 | **You met someone *great.*** | The happy moment: a clean paper business card slides in toward the camera into the warm light, a small playful bounce, a soft sparkle or light flare, upbeat. It feels like a win. |
| 3.9-5.6 | **Then their card goes *here.*** | Boom: the card is tossed (spinning arc) onto a big messy pile of dozens of other paper business cards on a dark surface. Soft paper "thwap". The pile is clearly a "never looked at again" pile. |
| 5.6-7.3 | **Most connections don't *end.*** | The floor under the pile drops away: the cards slide and tumble down through the bottom of the frame, slowly, into darkness. |
| 7.3-8.8 | **They get *lost.*** | Last few cards fall away, the frame empties to darkness, warm light fades. |
| 8.8 → | (v2 from the reveal onward, unchanged) | |

- No jacket pocket any more.
- Total length may grow to at most **33.0 s** to keep everything readable. If needed, trim at most 0.6 s from the constellation beat; do not touch the other v2 beats.
- Music: same v2 minimal pulse. In the hook, a light, warm, slightly happy piano figure on "You met someone great", which drops out (a single low note, a hush) when the card hits the pile, and the pulse returns at the reveal. SFX stay quiet.
- Files: `b-slow/penpal-slow-v3.html` / `.mp4`. VIDEO.duration = the new length.

## A v3: "Paper cards are dead" (clearer, calmer, readable; network ending is the payoff)
- **Remove the filter look completely:** no film grain/noise, no HUD (corner brackets, scene numbers, labels, timecode), no scan lines, no animated vignette. Use a clean plum-black background (`#130F1A`) with at most one soft, static violet glow behind the hero.
- **Fewer, longer scenes (about 3.5-4.5 s each), one idea each.** Keep the chill night house music and its tempo grid, but cut on bars, not beats.

| Time (approx) | Text | Picture |
|---|---|---|
| 0.0-2.4 | **PAPER CARDS ARE DEAD.** (white label pill, DEAD in violet) | Paper cards fall slowly behind the text, out of focus. |
| 2.4-4.6 | **You met 40. You kept 3.** | Counter 40 → 3 (slower count, lands by 3.6 s, then holds). |
| 4.6-7.6 | **Introducing penpal** (penpal wordmark) | The 3D Hello! card flies in, turns once and settles. One soft thump. |
| 7.6-11.6 | **Tap. Scan. Or share a link.** then the pill **No app on either side.** | One phone. The card taps it → Contact saved. Small icons for scan and link appear one after the other beside it (not three separate full-screen scenes). |
| 11.6-15.6 | **They save you.** → **You get them *back.*** | Phone shows the saved card, then the Share yours form fills (Sam Rivera / sam@harborvale.co / Harbor & Vale) → Thanks, you're in. |
| 15.6-19.2 | **Straight to your *list.*** | The three rows land one per bar, with tags. No skeleton rows. |
| 19.2-25.6 | **Your network.** → ***Never lost.*** | The v2 network ending, given more time: branches grow outward connecting people (avatars), camera pulls back slowly. Keep the other card designs drifting past, but fewer. |
| 25.6-30.0 | **Turn every hello into a connection.** + pill **Create your free card** + `penpal.cards` | Card settles; the next step is crystal clear and holds still for at least 3 s. |

- Drop the "One tap. Six places." scene and the separate TAP / SCAN / LINK scenes.
- Files: `a-fast/penpal-fast-v3.html` / `.mp4`, 30.0 s.

## D (new): "Your network, mapped": 15 s network reel
Folder `d-network/`, files `penpal-network.html` / `.mp4`, 1080x1920, **15.0 s**. The whole video is the network effect, in the B v2 / A v2 visual language (constellation + branches, avatars, violet lines, the 3D Hello! card as the root). Clean, no grain or HUD. Same readability rule.

| Time | Text | Picture |
|---|---|---|
| 0.0-2.2 | **Your network is bigger than you *think.*** | Darkness, one glowing dot (you) at centre. Hook text above it. |
| 2.2-4.6 | **One tap.** | The 3D Hello! card taps the dot; it becomes the root. A first branch shoots out to an avatar: **Recruiter · Harbor & Vale** (`via card tap`). |
| 4.6-7.2 | **One *connection.*** | Second and third branches: **Designer · Orbit Studio** (`via QR code`), **Founder · Atlântico Foods** (`via link`). Each new node pulses when it connects. |
| 7.2-11.0 | **Then their *network.*** | Each of those nodes branches again, and again: the map grows into a big branching tree of people (about 60-90 nodes, the three avatars plus simple person icons), lines drawing on. Camera pulls back slowly to reveal the whole map. |
| 11.0-15.0 | **Turn every hello into a connection.** + pill **Create your free card** + `penpal.cards` | The map dims behind a soft dark plate; card at centre; CTA holds still for 3 s. |

- Music: minimal pulse → light chill house swell as the map grows. One soft chime per early connection, then a gentle shimmer; SFX quiet.
- Never invent claims: the map is an illustration of one person's network, no numbers claimed as stats.

## For every video
- Same render and checking steps as before: stills check, draft, final at 30 fps / 3 subframes / 1 worker (4 cores shared by three renders). Check 9+ frames **from the final MP4**, including every text beat, and confirm each line is readable (fully visible, not overlapped). Report volumedetect levels.
- Don't commit; the orchestrator does.

## C v3: one-take, new network ending (client add-on)
Client likes the zoom-out that reveals where the card has travelled. Keep everything up to and including that reveal (about 21.4-23.5 s). Then end on the **network effect** from B and A, made beautiful:
- From the revealed route, the card's path becomes the trunk: each contact node sprouts branches that grow outward (organic curves, staggered draw-on), their own contacts branch again, and the whole frame fills with a glowing branching map of people (avatars and person dots, violet lines with soft light pulses travelling along them toward the centre).
- Camera keeps a slow, smooth pull-back plus a slight rotation; depth with near/far nodes (size, blur, opacity) so it feels 3D.
- Last 3.5 s: the map softly dims behind a dark radial plate; the card at the centre, "Turn every hello into a connection.", pill "Create your free card", `penpal.cards`, held still. Nothing crosses the text.
- Same readability rule and quiet SFX; music swells gently with the branching.
- Files: `c-onetake/penpal-onetake-v3.html` / `.mp4`, 30.0 s. Start after D is finished (shares the same network code, so reuse it).
