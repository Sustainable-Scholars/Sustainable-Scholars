# How the PenPal ad videos were made

Three 30-second vertical ad mock-ups for PenPal (penpal.cards, a digital NFC business card), a 15-second network reel, and three rounds of revisions. Everything was made from code: no camera footage, no AI video generator, no paid credits.

## The short version

1. Read the brand (PenPal's site, Instagram, and the user's screenshots).
2. Write one shared brief and three scripts (the orchestrator's job).
3. Each video is **one HTML page** whose every frame is a pure function of time (`seek(t)`), with the soundtrack synthesised in code (Web Audio).
4. A render script opens that page in headless Chromium (Playwright), screenshots every frame, and ffmpeg turns the frames into an MP4 with motion blur and the audio.
5. Check frames, fix, re-render; repeat after each round of feedback.

## Who did what (Claude models)

| Role | Model | Work |
|---|---|---|
| Orchestrator | Claude Opus | Brand research, the brief (`BRIEF.md`), the scripts and hooks (`SCRIPTS.md`), revision notes (`REVISIONS-v2.md`, `REVISIONS-v3.md`), frame checks of every final, commits. |
| Video builders | Claude Sonnet (one sub-agent per video) | Built each HTML page, the 3D card, UI, network animation and music; rendered and checked. |
| Support | Claude Haiku | Downloaded and converted the brand assets; wrote the post captions (`CAPTIONS.md`). |

## Skills used (all in this vault, `.claude/skills/`)

| Skill | Used for | Source repo / author | License |
|---|---|---|---|
| `explainer-high-energy` | **Video A (fast).** Kinetic type, shapes as transitions, beat grid, sound design. Also provided the shared **page contract** (pure `seek(t)`, seeded randomness, baked simulations, embedded fonts, `buildAudio`) and the **`render.mjs`** render script used for every video. | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | MIT |
| `explainer-default` | **Video B (slow, cinematic).** Restraint, one line at a time, camera pushes, product UI rebuilt up close, blur dissolves. | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | MIT |
| `explainer-engaging` | **Video C (one-take)** and the base of **D (network reel)**. One hero (the card) travels through stations on one canvas; the camera never cuts; pull-out reveal. | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | MIT |
| `reel-framework` | Script structure: Hook → Super hook → Open loop → Body → Rehook → Payoff/CTA. | kierzacporter (Porter Productions), shared by the user | n/a |
| `content-principles` | Hook and pacing psychology: one viewer, each line sells the next, specificity, no fluff. | [aiwithremy/content-principles](https://github.com/aiwithremy/content-principles) | none stated (personal use) |
| `caption-engine` | Scored post captions for each video (`CAPTIONS.md`). | [Rob Cressy](https://robcressy.com/caption-skill) | none stated (personal use) |
| `humanizer` | Cleaning AI-sounding wording out of the captions. | [blader/humanizer](https://github.com/blader/humanizer) | MIT |
| `research/reel-styles.md` (vault notes, not a skill) | Style cues the user chose in round 2: white label pill with a coloured key word, serif-italic emphasis word, re-engage every 3-5 s. | The user's saved Instagram references | n/a |

The sub-agents followed each skill by reading its `SKILL.md` directly.

## Third-party software and services

| Tool | What it did | Link |
|---|---|---|
| **Playwright** + **Chromium** (headless) | Opened each HTML page and screenshotted every frame (pre-installed in the cloud container). | [microsoft/playwright](https://github.com/microsoft/playwright) |
| **FFmpeg** | Encoded frames to H.264 MP4, 3-subframe motion blur (`tmix`), mixed and loudness-normalised the audio (`loudnorm` to about -16 LUFS), contact sheets and frame checks (`tile`, `select`), WebP to PNG conversion, `ffprobe` and `volumedetect` checks. | [ffmpeg.org](https://ffmpeg.org) |
| **Node.js 22** | Ran `render.mjs` and the page build scripts. | [nodejs.org](https://nodejs.org) |
| **Python 3** | Some build scripts (inlining fonts and images into one HTML file). | [python.org](https://python.org) |
| **Web Audio API** (`OfflineAudioContext`, in Chromium) | All music and sound effects, synthesised in code: oscillators, filtered noise, envelopes. No music files or licences. | [MDN](https://developer.mozilla.org/docs/Web/API/OfflineAudioContext) |
| **CSS 3D transforms** | The 3D PenPal card: stacked edge layers for thickness, a specular light sweep tied to rotation, a shadow. | built in the pages |
| **Fontsource** (npm) | Fonts embedded as base64: Inter Tight (PenPal's brand font, variable), Instrument Serif italic, JetBrains Mono. All SIL Open Font License. | [fontsource.org](https://fontsource.org) |
| **Firecrawl** (MCP connector) | Read penpal.cards for real copy, features, colours and fonts. | [firecrawl.dev](https://firecrawl.dev) |
| **curl** | Downloaded PenPal's card art, logo and sample avatars from penpal.cards. | |
| **Git / GitHub** | Everything versioned and pushed to `Sustainable-Scholars/Sustainable-Scholars`, branch `claude/practical-hawking-3u5hs0`. | |

### Not used (available in the vault, for comparison)

- **Remotion** (React video, `remotion-*` skills): not used. The explainer skills render plain HTML instead, which needs no build step or Remotion licence.
- **HeyGen HyperFrames** (`hyperframes*` skills and the HeyGen MCP): not used. Same HTML-to-video idea, but its CLI and hosted renderer weren't needed.
- **Higgsfield, vidIQ, Everygen, Kling** (AI image/video/voice generation): not used, so no credits were spent. They are the route for AI voiceover or AI-generated footage if wanted later.

## Brand material used

From penpal.cards, used with the user's OK for a pitch mock-up: card art (Hello!, Hello! back, azure, Bonjour, Bom dia!, plum, nice to meet you, stay in touch), the penpal wordmark, three sample avatars (`assets/`). Brand colours (`#130F1A`, `#5100FF`, lavender `#A58BFA`) and real product wording ("Turn every hello into a connection.", "No app on either side.", "Share yours", "Contact saved", "Create your free card"). No invented stats; scenario numbers like "You met 40" are story, not claims.

## Step by step

1. **Brief intake.** Asked the user three questions (format, audio, brand art): 9:16 vertical, music + on-screen text with no voiceover, real PenPal art.
2. **Research.** Scraped penpal.cards with Firecrawl (copy, features, colours, Inter Tight), studied the screenshots.
3. **Assets** (Haiku): downloaded card art, logo, avatars into `assets/`, converted WebP to PNG with ffmpeg, checked sizes and transparency.
4. **Shared setup.** Embedded fonts (`shared/fonts.css`), copied `render.mjs` from `explainer-high-energy` to `shared/`, linked the pre-installed Playwright into `node_modules/`.
5. **Brief and scripts** (Opus): `BRIEF.md` (format, Reels safe zone y 260-1500, brand, the 3D card spec, product UI with real wording, rules) and `SCRIPTS.md` (three beat sheets with hook, open loop, body and payoff, using `reel-framework` and `content-principles`).
6. **Build** (Sonnet, three in parallel): each wrote a source page plus a small build script that inlines fonts and downscaled images into one self-contained HTML file with `window.VIDEO`, `window.seek(t)` and `window.buildAudio(ctx)`.
7. **Check stills:** `node shared/render.mjs page.html check.png --stills t1,t2,…` makes a contact sheet; look, fix clipping, overlap, readability and safe zone; repeat.
8. **Draft, then final:** `node shared/render.mjs page.html out.mp4 30 3 1` (30 fps, 3 motion-blur subframes, 1 worker, because 4 CPU cores were shared by three renders). The script renders frames into ffmpeg, renders the soundtrack offline in the page, and muxes it with loudness normalisation.
9. **QA** (orchestrator): `ffprobe` for size, duration and audio; sampled frames from every final MP4 with ffmpeg and looked at them; sent anything wrong back to its builder.
10. **Captions** (Haiku): `caption-engine` + `humanizer` gave `CAPTIONS.md`.
11. **Revisions:**
    - **Round 2** (`REVISIONS-v2.md`): bold-claim hooks with the promise on screen by 2.5 s, sound effects about 8 dB down, no shake or flashes, music changed to chill night house / minimal pulse, slow video sped up, label pills.
    - **Round 3** (`REVISIONS-v3.md`): readability rule (each line held still for at least 0.5 s + 0.25 s per word), B gets a new opening (happy moment, then the card thrown on a pile that falls away), A is calmer with no grain or HUD and adds "Introducing penpal", the new 15 s network reel (D), and C ends on the network effect.
12. **Commit and push** after every step (cloud sessions are wiped).

## Files

| Video | Versions | Length |
|---|---|---|
| A fast | `a-fast/penpal-fast.mp4`, `-v2`, `-v3` | 30 s |
| B slow | `b-slow/penpal-slow.mp4`, `-v2` (30 s), `-v3` (32.8 s) | |
| C one-take | `c-onetake/penpal-onetake.mp4`, `-v2`, `-v3` (in progress) | 30 s |
| D network reel | `d-network/penpal-network.mp4` | 15 s |

Each MP4 has a matching `.html` next to it: open it in a browser to scrub and play with sound. Source files (`src*/`, `src*.html`) and build scripts (`build*.py`, `build.mjs`) rebuild the HTML.

## Re-render any video

```bash
cd examples/penpal-ads
# Playwright must be importable: npm i playwright (or link a global install into node_modules/)
node shared/render.mjs b-slow/penpal-slow-v3.html check.png --stills 1,3,5,7   # contact sheet
node shared/render.mjs b-slow/penpal-slow-v3.html out.mp4 30 3 2               # fps, blur subframes, workers
```

## Making it public-ready

These videos are mock-ups: code-made visuals and synthesised music. The vault skill [`faceless-ad-creator`](../../.claude/skills/faceless-ad-creator/SKILL.md) lists the third-party tools that would take them to a public, ad-ready finish (Blender/Three.js 3D, real or AI footage, ElevenLabs voice, licensed music from Epidemic Sound/Artlist, real SFX, -14 LUFS mastering, DaVinci Resolve, Frame.io review, Meta/YouTube ad testing) and the delivery checklist to run before posting.
