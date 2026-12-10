# PenPal: three 30-second ad mock-ups (shared brief)

Product: **PenPal** (penpal.cards), a digital business card. Physical NFC card plus QR code plus link. One tap saves you to their phone, no app on either side. A short form ("Share yours") sends their details back to you, and they land in your list and your CRM.

**Mission to sell:** networking goes digital. Your network keeps growing instead of leaking away in a pile of paper cards nobody keeps.
**Audience:** young career professionals (22-32) who go to networking events, career fairs, conferences, meetups. Keep it simple and about *them*: never losing a contact, looking sharp, following up easily. No jargon (no "lead capture", no "CRM" on its own without context; "your CRM" is fine once).

## Format (all three)
- 1080 × 1920 (9:16), exactly **30.0 s**, `window.VIDEO = {w:1080, h:1920, duration:30}`.
- Faceless: on-screen text + synthesised music + sound effects. No voiceover. It must work **muted**: text carries the story.
- **Reels safe zone:** important text and the product stay between y = 260 and y = 1500, with an 80 px side margin. The bottom 420 px is covered by the caption/UI in the app, so keep it decorative only.

## Brand (from penpal.cards)
- Background `#130F1A` (deep plum-black), deeper `#0B0912`. Panels `#1C1726` / `#241E30`, hairlines `#322D3E`.
- Violet `#5100FF` (primary), `#4E03FD`; lavender button `#A58BFA` with dark text `#14101B`; light text `#FBFAFC`; muted text `#9A93A8`. Card gradient blues `#2F6BFF` → `#3FA9FF`.
- Type: **Inter Tight** (variable 100-900). Headlines weight 500-600 with tight tracking (`letter-spacing: -0.045em`, line-height 0.95), like the site's "Opens on any phone." Slams can go to 800. **Instrument Serif italic** for one emotional word at a time. **JetBrains Mono** for tiny labels. All embedded in `shared/fonts.css` (paste it inline into the HTML `<style>`).
- Pills are fully rounded (9999px). Panels radius 28-40 px.

## Real assets (use them, inline as base64 so the HTML is self-contained)
`assets/`: `card-hello.png` (front: "Hello!" + penpal logo, 1440×818), `card-hello-back.png` (back: "scan to register" phone icon), `card-hello-azure.png`, `card-bonjour.png`, `card-bomdia.png`, `card-hello-plum.png`, `card-nice-to-meet-you.png`, `card-stay-in-touch.png` (all 960×545, transparent rounded corners), `logo-wordmark.png` (gradient "penpal" wordmark, 1268×372), `face-1/2/3.png` (176×176 avatars used on their site). Card aspect ratio is 1.76:1. Downscale images before inlining (a card at 900 px wide is plenty) to keep the HTML small.

## The 3D product card (the hero, in every video)
Build it with CSS 3D (`perspective` on a parent, `transform-style: preserve-3d`):
- Front face = `card-hello.png`, back face = `card-hello-back.png` (`backface-visibility: hidden`, back rotated 180°).
- **Thickness:** 6-10 stacked thin layers between the faces (or 4 edge planes), dark violet `#2A0F8F`, so it reads as a real object when it turns edge-on.
- **Specular light sweep:** a diagonal white gradient over each face whose position is driven by the card's rotation (rotY/rotX), opacity 0.15-0.35. That is what sells "3D".
- **Shadow:** a blurred ellipse on a pre-rendered canvas under the card, scaling and fading with the card's height/tilt.
- Moves: slow hero turn, flip to back, fly-in through camera, tap onto the phone (tilt forward, small squash, ripple rings).

## Product UI to rebuild (vector, not screenshots) with real wording
- Phone (dark, rounded 110 px, notch/dynamic island, status `9:41`).
- Tap result: toast **"Contact saved"** with a violet check; card image; **"Your name"** / **"Your role · Your company"**; buttons **"Save contact"** → **"Saved ✓"** (lavender), **"Share yours"** (outline), rows **"Portfolio"**, **"Book a call"**.
- Share yours form: **"Share yours"**, fields Name `Their name`, Email `name@example.com`, Company `Harbor & Vale`, button **"Send"**, then **"Thanks, you're in."**
- Your list rows: **"Recruiter · Harbor & Vale"** `via card tap · 9:41` tag `HubSpot`; **"Designer · Orbit Studio"** `via QR code · 10:15` tag `CSV`; **"Founder · Atlântico Foods"** `via card tap · 11:02` tag `Webhook`. Use the face images as avatars.
- Where contacts go (site: "One tap on your card. Six places."): Their phone, HubSpot, Your team, Your contacts, Webhook, CSV. Other integrations on the site: Slack, Microsoft Teams, Pipedrive, Calendly and Cal.com. No third-party logos: neutral rounded tiles with the name and a simple line icon.

## Real lines you may use
"Turn every hello into a connection." · "Opens on any phone." · "Tap, scan or share a link. Nothing to install." · "One tap opens it. No app." · "No app on either side." · "They save you, and you get them back where you work." · "Their details, back to you." · "One tap on your card. Six places." · "Free for you." · "Create your free card" · "penpal.cards"

## Never
- No invented stats or claims (no "88% of cards get thrown away", no user counts, ratings, testimonials). Scenario numbers inside the story ("you met 40 people") are fine.
- No people's faces generated or drawn, apart from the three supplied avatars.
- No emoji, no stock-template look, no glow on everything, no scene without motion.
- CTA is only: **Create your free card** + **penpal.cards**.

## Build and render (same for all)
- One self-contained HTML file following the page contract in `.claude/skills/explainer-high-energy/SKILL.md` ("How the page must be built"): pure `seek(t)`, seeded randomness, baked simulations, `?render` mode, embedded fonts, `buildAudio(ctx)` synthesised soundtrack. Beat sheet as a comment at the top.
- Render with `shared/render.mjs` (Playwright is already linked in `node_modules/`). Run node from `examples/penpal-ads/`.
  1. Stills: `node shared/render.mjs <dir>/<name>.html <dir>/check.png --stills t1,t2,...` (one time per beat), look at it with the Read tool, fix, repeat until clean.
  2. Draft: `node shared/render.mjs <dir>/<name>.html <dir>/draft.mp4 30 1 1`, then check 6 frames from the MP4 with ffmpeg.
  3. Final: `node shared/render.mjs <dir>/<name>.html <dir>/<name>.mp4 30 3 1` (30 fps, 3-subframe motion blur). The machine has only 4 cores shared by three agents: always 1 worker.
- Delete draft.mp4 and the `_silent.mp4` once the final exists. Keep the HTML, check.png and final MP4.
