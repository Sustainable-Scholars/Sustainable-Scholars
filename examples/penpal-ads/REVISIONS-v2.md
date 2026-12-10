# Round 2 revisions (client feedback, 2026-12-10)

Client said: good start. The fast one is a bit overstimulating and its music too upbeat; sound effects are too much everywhere; the slow one needs more speed; the audience has a short attention span, so **every video needs a hook that tells the viewer, in the first 2 seconds, why staying is worth it**. Even as an ad it has to entertain.

## Rules for all three
1. **Hook = problem + promise, both on screen by 2.0 s.** Text visible from frame 0. The viewer must know "this will show me how to never lose a contact again" before 2.5 s. Hook text big (110-160 px), max 6 words per line, max 2 lines on screen at once.
2. **Sound effects down.** Every SFX about -8 dB from v1 (roughly gain × 0.4). Keep at most one SFX per scene change, plus soft ticks for typing/counters. No stacked impacts, no long noise risers louder than the music. Booms become soft low thumps. Music sits in front; SFX support it.
3. **Less visual noise.** No screen shake. No white/colour flashes. At most 2 moving focal points at a time. HUD (if any) at 30 % opacity, max 2 labels.
4. Keep the length at exactly 30.0 s, 1080x1920, same render steps and safe zone as BRIEF.md. Keep everything else that worked.
5. Version the files: write the new HTML and MP4 as `<name>-v2.html` / `<name>-v2.mp4` (leave v1 in place). Final render: 30 fps, 3 subframes, 1 worker. After the final, view 9 frames from the **final MP4** (not just stills) and fix anything wrong before reporting. Also report the music and SFX levels with `ffmpeg -i x.mp4 -af volumedetect -f null -` (use `-v info`).

## A. Fast: "Lost in the pocket" v2 (keep the flow and the speed of the cuts, calm the intensity ~20 %)
- **Hook (0-2.2 s):** frame 0 shows **YOU MET 40 PEOPLE** (slams can stay, no shake/flash), then **YOUR PHONE SAVED 3.** (counter 40 → 3), then by 2.2 s the promise: **Here's how to keep all 40.** This replaces "There's a better way to say hello." The paper-card rain moves after the promise and shrinks to about 1.2 s with ~20 cards, not 48.
- **Music:** keep the tempo grid (140 BPM) so the cuts still land, but play it **half-time**: kick on beats 1 and 3, soft snare/clap on 3 only, no 16th hi-hats (8ths at low level at most), warm minor-7th chord stabs with a low-pass filter, a deep but soft sub. Think chill/deep house at night, confident, not hype EDM. The drop at 21-25 s is a filter opening, not a wall of noise.
- Remove the violet outline echo on slams, the ring bursts and the flash. Card landing: one soft thump + light sweep.
- Background swaps in TAP / SCAN / LINK: keep, but crossfade over 3-4 frames instead of hard flashing.
- Keep: network scene, card flying past, end card.

## B. Slow: "The one that got away" v2 (faster: ~92 BPM, holds of 2-3.5 s, card on screen by 5 s)
- **Hook (0-2.4 s):** frame 0: **You met someone great last night.** 1.1 s: **Where's their card?** (the paper card is shown being slipped into a pocket and gone). 2.4 s promise: **Never lose one again.**
- Text: words appear fast (whole phrase within 0.4 s, no slow word-by-word fade that leaves half-faded lines on screen).
- **New timing:** 0-2.4 hook · 2.4-4.6 "Most connections don't end. They get *lost.*" while the paper card sinks · 4.6-8.0 the 3D Hello! card reveal turning faster (about 90° over 3 s) "What if every hello *stayed?*" · 8.0-12.0 tap → Contact saved "One tap. You're in their phone." + "No app on either side." · 12.0-16.0 Share yours form fills quickly → "And they're in *yours.*" · 16.0-19.0 NEW beat: the saved card on the phone, finger taps **Book a call** → a simple calendar slot highlights, line **"They can book a call on the spot."** (Calendly/Cal.com is a real integration) · 19.0-22.5 Your list row lands + tags (HubSpot / CSV) "Straight to your list." · 22.5-26.0 constellation grows "Every hello becomes a *connection.*" · 26.0-30.0 CTA.
- **Form values:** use a believable example person, not placeholders: Name `Sam Rivera`, Email `sam@harborvale.co`, Company `Harbor & Vale`.
- **Pocket:** make it read as a real jacket pocket (dark wool texture, stitched welt, slight fold shadow) or drop it and have the card slide off a table edge into darkness. Pick whichever reads instantly.
- **Music:** still warm and cinematic but moving: 92 BPM, soft piano arpeggio in 8ths, pad, a soft kick from 4.6 s, gentle shaker from 12 s. SFX nearly silent (soft taps and one chime on Contact saved).

## C. One-take: "Collect people, not paper" v2
- **Hook (0-2.0 s):** frame 0 **Stop collecting business cards.** plus, under it by 0.8 s, the promise in serif italic: *Watch one card build a network in 30 seconds.* Then "Start collecting *people.*" with the counter.
- **Ending fix:** during the CTA, dim the network to 25 % and blur it, put a soft dark radial plate behind the headline, card, pill and URL so no line or node crosses the text or the button.
- **Pull-out (21.4-26 s):** frame it closer so the network fills about 80 % of the width; fewer, larger nodes (about 30, avatars bigger); hide the station pads' tiny text during the pull-out so it is not clutter.
- Don't let the previous station's pad peek in at the top of the frame; keep the route line out of the caption area (fade it under captions).
- SFX down as above; music stays 112 BPM but softer hats and no big noise riser at the pull-out (use a chord swell).

## Addendum: client taste answers (apply on top of the above)
- **Hooks are bold claims.** The first words on screen are a confident, slightly provocative statement, then the promise follows by about 2.5 s.
  - A: frame 0 **PAPER CARDS ARE DEAD.** (0-1.0) → **You met 40. You kept 3.** (1.0-2.0, counter 40 → 3) → **Keep all 40.** (2.0-2.8). Then the short paper-card rain.
  - B: frame 0 **Your network is leaking.** (0-1.2) → **You met someone great. Where's their card?** (1.2-2.4, paper card into pocket) → **Never lose one again.** (2.4-3.2). Shift the rest by about 0.8 s, still 30.0 s total (trim the constellation beat).
  - C: frame 0 **Stop collecting business cards.** stays (it is already a bold claim), promise line under it as written above.
- **Music:** "minimal pulse" plus "chill night house". A = chill night house (half-time, deep warm chords, soft sub, low-passed). B = minimal pulse with soft keys (a clean bass pulse, soft clicks, sparse warm piano; no busy arpeggio). C = minimal pulse growing into light chill house at the pull-out. No hype, no big risers.
- **Platforms:** Instagram Reels/Stories and YouTube Shorts. Keep 9:16 and the safe zone.
- **Saved style (research/reel-styles.md):** key phrase in a white label pill with the key word in violet, a serif-italic emphasis word per line, tiny mono section labels, and re-engage every 3-5 s with a new visual. Use the label pill for at least one key phrase per video (e.g. "No app", "Six places", "Book a call").
