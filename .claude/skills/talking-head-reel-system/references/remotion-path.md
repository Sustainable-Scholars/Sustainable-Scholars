# Remotion path for talking-head reels

Everything here comes from the vault's Remotion skills (`remotion-best-practices`, `remotion-create`, `remotion-markup`, `remotion-captions`, `remotion-render`, `remotion-motion-graphics`, `sound-effects`). The `video-editing` skill (HyperFrames) contains **no Remotion content**; this file is the bridge. Where a number is mine it is marked (synthesis).

## 1. When to pick Remotion over HyperFrames
- You want a live Studio preview the user can scrub and edit, with changes written back to code.
- You want reusable React components (title card, checklist HUD, counters) shared across a series.
- You want the Caption JSON pipeline (`@remotion/captions`) and word-level active-word highlight.
- Otherwise default to `video-editing` (HyperFrames) because its editorial look, face-safe framing and style packs are already tuned for talking heads. Never mix both engines in one edit.

## 2. Session rules that override habit
1. **Preview first, render only on explicit request.** Start Studio (`npx remotion studio`, or `--no-open` plus the in-app browser) as soon as the project runs, before writing the composition. "Make a video" means preview, not an MP4.
2. **Render only when the user says** "render", "export" or "give me the MP4": `npx remotion render src/index.ts <CompId> out/video.mp4 --codec h264 --crf 16` (platforms re-compress, so keep headroom).
3. **Never overwrite user edits made in Studio or code**; if the file changed under you, assume it was intentional.
4. Chromium is needed for render and `still`; if auto-download fails use `--browser-executable=/opt/pw-browsers/...` (headless_shell if full Chrome complains about "Old Headless mode").
5. Always pass `--overwrite` on re-renders so you never inspect a stale file.

## 3. Project skeleton
```bash
npx create-video@latest --yes --blank --no-tailwind my-reel   # non-empty folder: scaffold into a subfolder
cd my-reel && npm i
npx remotion add @remotion/captions @remotion/transitions @remotion/media @remotion/rough-notation
```
Composition: 1080x1920, 30 fps (60 only for heavy fast motion), `durationInFrames` from the clip length (`ffprobe` the file first). Footage goes in `public/` and loads with `staticFile()`. Use `<Video>` from `@remotion/media`, or `<OffthreadVideo>` per `remotion-motion-graphics` (that skill says never plain `<Video>`; check which the installed Remotion version expects and keep one).

One theme file at the top (colors, easings, spring presets, fonts); never inline hex or easing in a component. Start from `remotion-motion-graphics/assets/theme.ts`, then take the colors and fonts from the chosen style pack (`vibe-life` or `caption-selling`).

## 4. Layout minimums (from `remotion-create/video-layout.md`, 1080 px wide)
- Main headline at least 84 px; important supporting text at least 44 px; scale with width.
- Key text at least 80 px from the sides and 100 px from top and bottom.
- Keep critical text in the middle ~75% vertically; platform UI covers top and bottom (`remotion-motion-graphics`).
- Decide the one thing the viewer should notice first in each scene and build the frame around it; no redundant elements.
- Pixel gaps (not `em`) between large text blocks in flex containers.

## 5. Timeline structure (from `remotion-markup/video-editing.md`)
- Non-overlapping clips with independent start times: a named `Track`, with `from`, `trimBefore`, `durationInFrames`, `playbackRate` on each clip.
- Clips that stay adjacent and reflow when a duration changes: `TransitionSeries`, with `durationInFrames` on each `TransitionSeries.Sequence`. Account for transition overlaps in total duration.
- **One clock per shot:** put the shot's video, captions and source-synced overlays under one `Sequence` or `TransitionSeries.Sequence` and apply `trimBefore`, `durationInFrames`, `playbackRate` there once. Captions as a sibling of a trimmed `<Video>` do not inherit the trim.
- Every clip the user may edit separately is its own JSX node with inline `name` and props.
- Seconds-to-frames expressions use `fps` from `useVideoConfig()`, kept on the JSX node (`trimBefore={4 * fps}`).
- Talking-head mapping (synthesis): A-roll shot = one `TransitionSeries.Sequence`; B-roll cutaway = its own Sequence layered above with `from`; each beat in the script is a named group so a rewrite can move it.

## 6. Captions
1. Captions are JSON in the `Caption` type (`@remotion/captions`): `{text, startMs, endMs, timestampMs, confidence, pageBreakAfter?}`.
2. Transcribe per `remotion-captions/transcribe-captions.md` (local `@remotion/install-whisper-cpp`, or Whisper elsewhere; `@remotion/whisper-webgpu` needs a GPU). Import `.srt` per `import-srt-captions.md`.
3. Display with the **Basic Captions** element (copy `basic-captions.tsx` from remotion.dev/elements/captions unchanged), or build TikTok-style pages with `createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds})` and highlight the active token against current time.
4. Inline the caption array literal on the `<BasicCaptions captions={[...]}/>` node so the Studio caption editor can write back; passing a variable breaks that.
5. Style (from the vault, packs override): heavy display weight, 2 to 4 words per page, active word in the accent colour, around 65% height inside the 9:16 safe zone. For conversion reels use the `caption-selling` pack (Montserrat Black, one accent word per frame); for teaching reels use the calm `vibe-life` look.
6. Check the transcript against the script before styling: wrong words in kinetic type are the most visible error in a reel. Fix words, names and numbers by hand.

## 7. Highlights and annotations
`@remotion/rough-notation` gives `<Highlight>`, `<Circle>`, `<Underline>`, `<StrikeThrough>`, `<CrossedOff>`, `<Box>`, `<Bracket>`. Drive `progress` from `useCurrentFrame()` with an eased, clamped `interpolate`. Use them for the key number or word on the line the speaker says it, not for decoration (maps to the "label pill with accent word" and "callout arrow" visuals in Part 4).

## 8. Motion craft rules (non-negotiable, from `remotion-motion-graphics`)
1. No linear interpolation; every `interpolate()` has an easing and `extrapolateLeft/Right: "clamp"`; prefer `spring()` for entrances.
2. Entrances animate 2 to 3 properties (opacity + translateY + scale); a lone fade is forbidden.
3. Stagger lists, words and cards by 3 to 6 frames; nothing enters simultaneously.
4. Exits exist and are faster than entrances (about 10 frames vs 20).
5. Five-layer stack per scene: background, assets, graphics/type, grade, grain + vignette. With a talking-head video as the base the video is the asset layer; keep grade/grain subtle so skin tones stay natural (synthesis).
6. Every still image gets slow Ken Burns (scale 1 to 1.08 plus pan).
7. Idle elements on screen longer than 2 s get micro-motion.
8. All timing derives from `fps`; no magic frame numbers.
9. One theme object; one hero colour; at most one hero-coloured or glowing element per frame.
10. Scene rhythm: something moves in the first 15 frames; never more than 90 frames (3 s at 30 fps) without a new visual element. This agrees with the rhythm ladder in the main skill.
11. Holds are a design tool: fast move, complete stillness, next move. Constant motion reads amateur. Take care not to leave the speaker's face covered by a graphic.
12. Draw icons with CSS/SVG in theme colours; no emoji as icons.
13. Fonts: load a display font via `@remotion/google-fonts` or `@font-face`; never default fonts for hero text.

## 9. Sound in Remotion
- Use `<Audio>` from `@remotion/media`; whoosh/click starts 2 to 3 frames before the visual lands; bass hit ON the cut; music bed at about 0.2 to 0.3, ducked under voice.
- Prefer recorded CC0 files from the vault's `sound-effects` kit saved into `public/sfx/`. The `remotion-motion-graphics` skill suggests synthesizing a kit with a Node script when none exist, while `sound-effects` says never synthesize; resolve by using the vault kit first and flagging any synthesized fallback to the user.
- `remotion-markup/sfx.md` lists `remotion.media` hosted clips, including meme sounds. The user approved meme sounds on 2026-12-08; use the cue map in `sound-cue-library.md`. Licence is still unverified: keep `CREDITS.txt` and test for platform muting.
- Silence removal: `remotion-markup/silence-detection.md` measures loudness with `loudnorm`, then runs `silencedetect` at the gating threshold (`d=0.5`); use it to find dead air. Tightening is the user's rule: remove every audible breath and gap, not just long silences. Use a shorter `d` (about 0.08 to 0.12) plus the checks in `tight-cut-spec.md`.

## 10. Verification loop (mandatory)
1. `npx remotion still src/index.ts <CompId> out/check_<frame>.png --frame <n> --overwrite` for the hook (frame 0, 15, 45), each beat boundary, each B-roll cutaway, the CTA and the last frame.
2. Look at each image: text inside safe area, face not covered, captions legible at phone size, no element visible before its entrance or after its exit, one hero colour, layers in the right order.
3. Preview suspicious motion at 0.25x in Studio.
4. Only when the user asked for the MP4: render, then `ffprobe` (1080x1920, fps, duration, codec), extract spot-check frames from the file with `ffmpeg -v error -ss <t> -i out/video.mp4 -frames:v 1 check.png`, run the QA rubric.
5. Run the finished file through `watch` and treat the result as a second reading, not proof.
Fix, re-render, re-check. Never deliver an unverified render.

## 11. Interactivity (why it matters here)
Structure the markup so Studio edits write back: props and inline arrays on JSX nodes, named sequences, one node per editable thing. This lets the user fix a caption word or retime a cutaway without a new Claude pass.
