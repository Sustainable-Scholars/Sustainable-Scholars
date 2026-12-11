---
name: faceless-ad-creator
description: Faceless Ad Creator. Plans and finishes faceless product ads and Reels (motion graphics, on-screen text, music, no presenter) with the fewest rounds of feedback - a one-message intake questionnaire, then the upgrade path from a code-rendered mock-up (explainer-*, HyperFrames, Remotion) to a public-ready ad, with the third-party tools for each layer (3D, footage, voice, music, sound, colour, captions, finishing, delivery specs, QA, rights). Use when someone asks for a faceless ad, promo or product Reel, when a video must be client- or ad-ready, when someone asks "what else could make this higher quality", or before delivering a video to the public.
---

# Faceless Ad Creator

Faceless ads (no presenter on camera: motion graphics, on-screen text, product visuals, music) from brief to public release. Step 0 gets everything needed in one message, so the first render is close to right. The rest is the finishing path.

The explainer skills (`explainer-default`, `explainer-engaging`, `explainer-high-energy`) make strong mock-ups from code with synthesised sound. A public ad needs more in four places: **real 3D and footage, a real voice, licensed music and sound, and a finishing and delivery pass**. This skill lists what to add, layer by layer, and the order to do it in.

Rule: change one layer at a time, re-render, and compare against the previous version. Never claim a tool was used unless it was.

## When to use
- Someone asks for a faceless ad, promo, product Reel or explainer: start with Step 0.
- A mock-up is approved and now has to be delivered, posted, or run as a paid ad.
- The user asks how to make a video look or sound more professional.
- Before any public delivery: run the **Delivery checklist** at the end, whatever tools were used.

## Step 0: The intake (one message, before any work)

Send all of these in **one** message, grouped as below, with your suggested default in brackets so the user can answer "defaults are fine" to anything. Read the product's website and social profiles **before** asking, and pre-fill what you found, so the user only confirms or corrects. Start building as soon as the answers come back; ask nothing else unless an answer is contradictory.

Each question is here because, on the PenPal ads (`examples/penpal-ads/`), leaving it open cost a revision round.

**A. The product and the goal**
1. What is the product, and its website and social links? (Say what you already read there.)
2. What is the **one thing** a viewer must remember? [the product's own tagline]
3. Who is it for (age, job, situation)? What do they care about? [from the site]
4. What should the viewer do at the end: the exact CTA and URL or offer? [the site's main button, e.g. "Create your free card · site.com"]
5. Which 3-5 features must appear, and is anything off-limits?
6. Which numbers or claims may be used, and where are they sourced? [none: no invented stats]

**B. Where it runs and its shape**
7. Platforms: Reels/Stories, TikTok, YouTube Shorts, YouTube pre-roll, LinkedIn, website? [Reels + Shorts]
8. Format: 9:16, 4:5, 16:9, or several? [9:16 at 1080x1920]
9. Length: 6, 15, 30 or 60 s? Also a short cut-down? [30 s plus a 15 s cut]
10. Organic post or paid ad? (Paid ads need licensed music and stricter claims.)

**C. Hook and story**
11. Hook style: bold claim ("Paper cards are dead."), pain point plus promise, POV, or question? [bold claim, with the promise on screen by 2.5 s]
12. Angle: problem/solution, a short story with an emotional turn, a product walkthrough, or one big visual idea (e.g. a network growing)? [show 2-3 angles as separate videos]
13. Pacing: fast (a change every 1-2 s), medium, or slow and cinematic? [one of each if making three]
14. Any line or scene they already want word for word?

**D. Look**
15. Brand assets: logo, product images, colours, fonts? May we use the ones on their website? [yes for a mock-up; ask again before public use]
16. Visual style references: links to 2-3 ads or Reels they love, or "use the saved styles" (`research/reel-styles.md`)?
17. Texture: clean and flat, or film grain / HUD / camera-viewfinder overlays? [clean: overlays read as noise to many viewers]
18. How the product should appear: 3D product, phone UI, real footage of it in use, AI footage? (AI footage and real 3D cost time or credits.)

**E. Sound**
19. Music mood: minimal pulse, chill night house, lo-fi keys, upbeat pop-indie, cinematic? [minimal pulse / chill house, not hype]
20. Voiceover: none (text carries it, works muted), AI voice, or a human? Whose voice may be used?
21. Sound effects: none, subtle, or punchy? [subtle: well under the music, one per scene change]
22. Music source: generated in code (free, mock-up quality), AI music, or a licensed library track for public use?

**F. Process**
23. How many versions or variants, and what does "done" mean (MP4 only, plus editable source, plus captions and hashtags)?
24. Budget for paid credits (AI video, voice, music) and the deadline? [no paid credits unless approved]
25. Who approves, and how will feedback come (timestamps help)?

**Always apply without asking** (lessons from the PenPal rounds):
- Readability: every line stays fully visible and still for at least 0.5 s + 0.25 s per word; one idea on screen at a time.
- The hook text is on screen from frame 0; the promise of value is readable by 2.5 s.
- No screen shake, flashes or stacked impacts; SFX 15-20 dB under the music.
- End on one clear next step, held still for at least 3 s.
- Keep every version (`-v1`, `-v2`...) and send each render as soon as it is checked.

## When the mock-up is approved: the stack, layer by layer

Marks: **[here]** = connected in this account or installed in the cloud container; **[vault]** = a skill in this vault; **[desktop]** = needs the user's own computer or a paid account.

### 1. Composition and motion (the base)
| Tool | Best for | Notes |
|---|---|---|
| HTML + GSAP with `explainer-*` render script **[vault]** | Fast, fully code-driven motion graphics; what the PenPal ads used | Free; Playwright + ffmpeg |
| **HyperFrames** (HeyGen) **[vault]** **[here]** | Same HTML idea with a CLI, 450 registry blocks, cloud render | `hyperframes*` skills; HeyGen MCP for hosted projects |
| **Remotion** **[vault]** | React-based video, typed components, data-driven variants, captions | `remotion-*` skills; check Remotion's licence for company use |
| **Adobe After Effects** **[desktop]** | Hand-keyframed polish, expressions, plugins (Element 3D, Trapcode) | Industry standard for agency motion |
| **Rive** / **Lottie** (Bodymovin) | Light vector animations, UI micro-interactions reused in web and video | Lottie plays inside HTML renders |
| **Figma** **[here]** **[vault]** | Design frames, UI screens and brand tokens before animating | `figma` skill imports into HyperFrames |

### 2. 3D product shots (makes the product feel real)
| Tool | Best for |
|---|---|
| **Blender** (free) | Photoreal product renders: real card thickness, bevelled edges, foil, NFC chip, studio lighting, depth of field. Render PNG sequences with alpha and composite them into the HTML or Remotion video. Higgsfield's scene builder can drive Blender **[here]** |
| **Three.js** / **React Three Fiber** | Real-time 3D inside the HTML or Remotion page (better than CSS 3D for lighting and reflections) |
| **Spline** | Quick designer-friendly 3D scenes, exportable to web |
| **Cinema 4D + Redshift/Octane** **[desktop]** | Agency-grade product hero shots |
| **Higgsfield 3D / product photoshoot** **[here]** **[vault]** | Image-to-3D and AI product stills (`higgsfield-product-photoshoot`, `higgsfield-generate`) |

### 3. Live footage and AI video (people, places, hands)
| Tool | Best for |
|---|---|
| Real shoot (phone in 4K, gimbal, softbox) | Hands tapping a card on a phone, networking-event b-roll: the most trusted look for ads |
| **Higgsfield** **[here]**, **Kling** **[vault]**, **Google Veo**, **Runway**, **Luma**, vidIQ video generation **[here]** | AI b-roll and product-in-hand shots; use image-to-video from the real card art so the product stays on-brand. Spends credits: quote first |
| Stock: **Artgrid**, **Storyblocks**, **Pexels** (free) | Event crowds, handshakes, city nights |
| `object-separation` **[vault]** | Cut a person, hand or product out of footage to put graphics behind them |

### 4. Voice (if the ad is not text-only)
| Tool | Notes |
|---|---|
| **ElevenLabs** | Most natural AI voiceover; the `claude-code-video-toolkit` workspace in this vault already wraps it |
| vidIQ voiceover **[here]**, Higgsfield voices **[here]**, Everygen **[here]** | Voiceover inside the connected tools (credits) |
| Human voice actor (Voices.com, Fiverr Pro) | Best for paid ads that run a long time |
| Never clone or imitate a real person's voice without their consent. | |

### 5. Music (licensing matters most for public use)
| Tool | Notes |
|---|---|
| **Epidemic Sound**, **Artlist**, **Musicbed**, **Soundstripe** | Licensed tracks cleared for ads and social; keep the licence record for each project |
| **Instagram/TikTok in-app trending audio** | Organic posts only; business accounts and paid ads may not use most of it |
| AI music: vidIQ music **[here]**, Higgsfield audio **[here]**, **Suno**, **Udio** | Check each service's terms for commercial and ad use before publishing |
| Synthesised in code (Web Audio, what the explainers do) | Free and fully owned, but sounds like a mock-up; swap it for a licensed track for the public cut |

### 6. Sound design
| Tool | Notes |
|---|---|
| `sound-effects` **[vault]** | Measured SFX pass for motion graphics |
| **Epidemic Sound SFX**, **Soundly**, **Splice**, **Freesound** (check each file's CC licence) | Real taps, paper, whooshes, UI clicks |
| vidIQ sound effects **[here]** | Generate or search SFX |
| Keep SFX 15-20 dB under the music on average; one accent per scene change (the PenPal round 2 lesson). | |

### 7. Audio mix and master
| Tool | Notes |
|---|---|
| `audio-editing` **[vault]** | Order of operations: clean → compress → EQ → normalise |
| **iZotope RX / Ozone** **[desktop]**, **Adobe Podcast Enhance**, **Auphonic** | Voice clean-up and loudness mastering |
| **FFmpeg `loudnorm`** **[here]** | Target about **-14 LUFS integrated, -1 dBTP** for Instagram/TikTok/YouTube (the explainer render script uses -16; raise it for social) |

### 8. Colour and finishing
| Tool | Notes |
|---|---|
| **DaVinci Resolve** (free version is enough) **[desktop]** | Grade, match shots, final assembly of mixed footage + motion graphics |
| `color-grade` **[vault]** | Generates .cube LUTs from reference frames |
| **Topaz Video AI** **[desktop]**, Higgsfield/vidIQ/Everygen upscale **[here]** | Upscale AI or phone footage; add frame interpolation only where it helps |
| Render finals at **60 fps with 4-8 motion-blur subframes** (`render.mjs page.html out.mp4 60 8 4`) for the smoothest motion; 30 fps is fine for drafts. | |

### 9. Captions and text
| Tool | Notes |
|---|---|
| **Whisper** / `omnicaptions-*` **[vault]** | Word-accurate captions when there is a voice |
| `remotion-captions`, `caption-engine` **[vault]** | Animated captions; post captions |
| Text-only ads: obey a readability rule (each line held still for at least 0.5 s + 0.25 s per word) and the platform safe zones. | |

### 10. Review and versioning
| Tool | Notes |
|---|---|
| **Frame.io** (Adobe) | Time-stamped client comments on cuts |
| vidIQ review **[here]**, Vyra **[here]** | Review and timeline edits inside connected tools |
| `video-perception` / `watch` **[vault]** | Let Claude "watch" the final and critique it |
| Git (this vault) | Every version kept: `-v1`, `-v2`, `-v3` |

### 11. Ad testing and delivery
| Tool | Notes |
|---|---|
| **Meta Ads Manager**, **YouTube Ads**, **TikTok Ads Manager** | Run 3-5 hook variants of the same body and keep the winner |
| Higgsfield Meta Ads tools **[here]**, vidIQ `virality_predictor` style scoring | Pre-flight checks (treat as hints, not truth) |
| `higgsfield-youtube-thumbnail`, `reel-studio:create-thumbnail` **[vault]** | Cover images |

## Steps (order matters)
1. **Lock the edit** on the code-rendered mock-up: script, timing, hooks approved.
2. **Upgrade the visuals** that carry the product: a Blender or Three.js 3D product, real or AI hands-on-product footage.
3. **Replace the audio**: licensed music track, real SFX, voiceover if used.
4. **Mix and master** to about -14 LUFS / -1 dBTP.
5. **Final render** at 60 fps with motion blur (or 30 fps if the platform or file size demands), then **colour pass** in Resolve if live footage is mixed in.
6. **QA** with the checklist below, on a real phone, muted and unmuted.
7. **Export the delivery set** and keep the licences.

## Delivery checklist (run before anything goes public)
- [ ] **Specs:** 1080x1920 (9:16) for Reels/Stories/Shorts/TikTok; 1080x1350 (4:5) for feeds; 1920x1080 (16:9) for YouTube pre-roll and LinkedIn. H.264 High, yuv420p, AAC 48 kHz, constant frame rate, `-movflags +faststart`.
- [ ] **Safe zones:** nothing important in the top ~250 px or bottom ~420 px of a 1920-tall frame, or within 80 px of the sides.
- [ ] **Hook:** problem + promise readable by 2 s, with sound off.
- [ ] **Readability:** every line held long enough to read; nothing overlapping text.
- [ ] **Loudness:** about -14 LUFS, true peak ≤ -1 dBTP; listened to on phone speakers and headphones.
- [ ] **Rights:** music and SFX licences saved; brand assets used with permission; no real person's face, voice or name without consent; third-party logos only with permission.
- [ ] **Claims:** every number and claim is true and sourced (no invented stats, ratings or testimonials); CTA uses the client's real URL/offer.
- [ ] **Accessibility:** burned-in captions or on-screen text carry the message; contrast high enough to read on a phone in daylight.
- [ ] **Files:** a master (high bitrate, ProRes or CRF ≤ 16), a platform copy per placement, a thumbnail/cover, and the source project or HTML kept in git.

## Notes
- Worked example of the base layer: `examples/penpal-ads/` (`PROCESS.md` there explains the code-only pipeline and its limits).
- Prices, plan limits and terms change: check each service's current page before recommending a paid tier.
