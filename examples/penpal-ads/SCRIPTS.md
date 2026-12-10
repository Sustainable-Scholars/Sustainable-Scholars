# Scripts (written by the orchestrator; builders follow these, timings may move ±0.3 s to land on beats)

Structure follows `reel-framework` cut to 30 s: Hook → Super hook → Open loop → Body 1 → Rehook → Body 2 → Payoff/CTA. Psychology from `content-principles`: one viewer ("you"), each line sells the next, specific over generic.

---

## A. "Lost in the pocket": FAST (140 BPM, a change every 0.4-1.3 s)
Folder `a-fast/`, file `penpal-fast.html`. Skill: `explainer-high-energy` (kinetic type, HUD, objects as transitions), stretched to 30 s.
Beat = 60/140 = 0.4286 s. Bar = 1.714 s.

| Time | Beat | On screen | Motion / sound |
|---|---|---|---|
| 0.0-0.9 | HOOK | **YOU MET 40 PEOPLE** (word slams, 1/8 notes) | Black. Hard type slams, kick on each word. |
| 0.9-1.7 | HOOK | **LAST NIGHT.** then small mono `contacts saved: 3` | Counter flickers from 40 down to 3, red-ish blip. |
| 1.7-3.4 | SUPER HOOK | 30+ white **paper** business cards (skeleton lines, a name, a phone number) rain down in 3D, tumbling, out of the bottom of the frame. Text: **The rest?** / *gone.* (serif italic) | Whoosh + paper flutter (filtered noise ticks). The last paper card crumples (scaleX squish + rotate) and drops. |
| 3.4-4.3 | OPEN LOOP | **There's a better way to say hello.** | A violet dot appears in the centre and floods the screen (impact). |
| 4.3-6.0 | REVEAL | The 3D **Hello!** card flies through camera from behind, spins 540° on Y, lands centre with overshoot. `penpal` wordmark appears below. | Riser into a boom on landing. Light sweep across the card on landing. |
| 6.0-9.4 | BODY 1 (triplet, 2 beats each... 4 beats each) | **TAP.** card dips onto a phone, ripple rings, toast *Contact saved* · **SCAN.** viewfinder brackets lock on the card back's QR/scan icon · **LINK.** pill `penpal.cards/you` slides in, cursor clicks | Each word a hard swap of background (violet / plum-black / lavender with dark text). Tonal blips. |
| 9.4-10.7 | BODY 1 tag | **No app.** / **Either side.** | Two quick slams, card flips to back and front. |
| 10.7-13.3 | REHOOK | **They save you.** phone shows the saved contact card (Your name / Your role · Your company, Saved ✓) → **You get them back.** the "Share yours" form types in Name/Email/Company and Send → *Thanks, you're in.* | Camera whip-pans between the two phones. Typing blips. |
| 13.3-17.6 | BODY 2 | **Straight to your list.** three rows slam in one per beat (Recruiter · Harbor & Vale / Designer · Orbit Studio / Founder · Atlântico Foods with via-labels and tags HubSpot / CSV / Webhook) | Row hits on beats. |
| 17.6-21.0 | BODY 2 | **One tap. Six places.** the card in the middle, six tiles (Their phone, HubSpot, Your team, Your contacts, Webhook, CSV) burst out around it, connector lines draw on | Each tile a hit; lines draw on 1/16. |
| 21.0-25.3 | REHOOK / MISSION | The tiles become nodes; the graph keeps branching outward into a big network of dots and lines (camera pulls back). Other card designs (Bonjour, Bom dia!, azure, plum) fly past in 3D. Text: **Your network.** / ***Never lost.*** | Build-up, snare roll into the drop. |
| 25.3-30.0 | PAYOFF / CTA | Network collapses into the hero card, which settles with a slow turn. **Turn every hello into a connection.** then lavender pill **Create your free card** + mono `penpal.cards` | Final boom, ring-out, music resolves. Hold the last 1.5 s still-ish. |

HUD (small, 50 % opacity): corner brackets, `SCENE 03 / 09`, bottom-left label (`THE PROBLEM`, `TAP`, `YOUR LIST`...), timecode with a violet dot. Keep it above y = 1500.

---

## B. "The one that got away": SLOWER, cinematic (76 BPM, holds of 3-6 s)
Folder `b-slow/`, file `penpal-slow.html`. Skill: `explainer-default` craft (restraint, camera pushes, one short line at a time, the product UI up close), on PenPal's dark palette. Emotional, warm, premium. Soft piano/pad chords plus a gentle low pulse; no hard drums until a soft kick enters at the reveal.

| Time | Beat | On screen | Motion / sound |
|---|---|---|---|
| 0.0-3.8 | HOOK | Macro of a plain white paper business card lying in darkness, lit by one soft warm light. Text types word by word above it: **The best connection you made this year** … then (beat) **is in a jacket pocket.** | Slow camera push-in. A single piano note per phrase. |
| 3.8-7.8 | SUPER HOOK | The paper card slides into a dark pocket shape / sinks into black; its printed text fades. Line: **Most connections don't end.** → **They just get *lost.*** (serif italic) | Slow tilt down, gentle swell. |
| 7.8-12.0 | OPEN LOOP + REVEAL | Darkness. A slow violet light sweep, then the 3D **Hello!** card emerges, turning slowly (about 40° over 4 s), specular highlight sliding across it. Line: **What if every hello *stayed*?** | Pad opens up, soft kick enters on 76 BPM. |
| 12.0-17.0 | BODY 1 | The card glides to a phone and taps it gently. Soft ripple. Phone shows **Contact saved** and the saved card. Line: **One tap. You're in their phone.** then smaller **No app on either side.** | Camera rides with the card, then eases out to show the phone. A soft chime on save. |
| 17.0-22.0 | BODY 2 (rehook) | **And they're in yours.** The "Share yours" form fills slowly (Name, Email, Company), Send, *Thanks, you're in.*, then the row **Recruiter · Harbor & Vale** `via card tap · 9:41` slides into **Your list** | Slow push into the list row as it lands. |
| 22.0-26.0 | MISSION | Camera pulls far back: that one row is a glowing point, and more points light up one by one around it, joined by thin lines: a constellation. Line: **Every hello becomes a *connection*.** | Chord lifts. |
| 26.0-30.0 | PAYOFF / CTA | The constellation folds into the card, which settles centre. `penpal` wordmark. Lavender pill **Create your free card**, mono `penpal.cards` under it. | Final chord rings out to silence at 30.0. |

No HUD. Soft vignette and very light grain. Cross-dissolves with a short blur between scenes; the camera never stops drifting.

---

## C. "Collect people, not paper": the builder's pick, a one-take network build (112 BPM, steady escalation)
Folder `c-onetake/`, file `penpal-onetake.html`. Skill: `explainer-engaging` (one hero travels through stations on one big canvas, the camera follows, never cuts, then pulls out to reveal the whole journey). Hero = the 3D PenPal **Hello!** card. A persistent counter top-left: mono `CONNECTIONS` with a big number.

| Time | Beat | On screen | Motion / sound |
|---|---|---|---|
| 0.0-2.2 | HOOK | A messy pile of white paper cards fills the frame. Big text: **Stop collecting business cards.** The pile gets swept away to the side by the PenPal card sliding in. | Swipe whoosh, kick. |
| 2.2-3.8 | SUPER HOOK / OPEN LOOP | **Start collecting *people*.** Counter appears: `CONNECTIONS 0`. Small line: *watch one card build a network* | Counter tick sound. |
| 3.8-9.0 | STATION 1: TAP | The card travels (camera follows) to a phone station, tilts and taps. Ripple. Phone: **Contact saved**. A contact node pops out (face-1, **Recruiter · Harbor & Vale**, `via card tap`). Counter 1. Caption at top: **Tap.** | Each interaction has a hit; counter ticks. |
| 9.0-13.5 | STATION 2: SCAN | Card flips to its back; a phone camera viewfinder locks onto it (corner brackets close in), scan line passes. Node 2 (face-2, **Designer · Orbit Studio**, `via QR code`). Counter 2. Caption **Scan.** | |
| 13.5-17.5 | STATION 3: LINK | The card drops a link pill `penpal.cards/you` into a chat bubble / email signature; tapped; node 3 (face-3, **Founder · Atlântico Foods**, `via link`). Counter 3. Caption **Or share a link.** | |
| 17.5-21.5 | STATION 4: BACK TO YOU | The "Share yours" form fills by itself and sends; the three nodes fly into a **Your list** panel and get tags HubSpot / CSV / Webhook. Caption **They land in your list.** | Counter keeps climbing quickly as more small nodes arrive: 4, 5 … 12. |
| 21.5-26.0 | PULL-OUT (climax) | Camera pulls far out: all the stations are laid out on one canvas, the card's path is a glowing line through them, and around it a network of nodes keeps lighting up and linking. Counter races to `48`. Caption **One night. Nothing lost.** | Biggest swell; the pull-out is the "aha". |
| 26.0-30.0 | PAYOFF / CTA | Camera dives back to the card, which turns to face us. **Turn every hello into a connection.** Lavender pill **Create your free card**, mono `penpal.cards`. | Resolve, ring-out. |

Canvas: dark plum with a faint dot grid; stations are small rounded UI panels. Keep the camera framing so the active station sits between y = 300 and y = 1450.
