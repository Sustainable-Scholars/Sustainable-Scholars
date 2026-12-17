# Reusable on-screen components

Build each as a HyperFrames/Remotion component with props, so every variant reuses the same look. Tokens come from `style-tokens.json`.

## C1 `UICard`
Props: `subheader`, `title`, `titleTone` (`positive` blue | `negative` red), `items[]` each `{text, state: pending|check|strike, at_s}`.
Behaviour: card enters at `t_in`; items reveal at their `at_s` with pop + tick SFX; `strike` draws a red line left to right in 220 ms with the scratch SFX. Card exits with a 150 ms fade 0.3 s before the next card enters.

## C2 `HookCard` (first 4 seconds)
`UICard` with `titleTone: negative`. Item 1 shown at 0.0s, item 2 at about 2.0s, strike on item 2 at about 3.0s. Hook wording per script. Sub-bass hit at 0.0s.

## C3 `OpenLoopCard`
Card titled with the plan name; step 3 row blurred (CSS blur 6px) with a blue numbered badge "3". Shown when the promise is spoken (by 30% of runtime).

## C4 `NotificationBanner`
Props: `app` (small caps), `title`, `body`, `icon`. Drops from top, holds 1.8 s, slides out. Used twice per long video: open-loop repeat ("Step 3 saves the most time" / "Stay for the last step") and the end ("Day {N} of 52 complete | Follow for Day {N+1}").

## C5 `Ticker`
Props: `label`, `from`, `to`, `format`, `source`. Count-up over 1.2 s, green bold, chime at end. A visible small label states what is summed, for example "Total of 12 verified scholarships on this list". If no sourced number exists, do not use a ticker. The database counter may show "10,000+" only if the database still holds at least that many verified-or-listed rows on posting day (check in Base44).

## C6 `ProofCollage` (7-second format)
Props: `images[]` (the speaker's own permissioned photos or documents), `interval_s` (about 0.8-1.1). Each image pops in with a white border and a 105% to 100% scale settle, placed along the lower third. Only use real, owned, permissioned images. No student or parent photos or letters.

## C7 `RedOval`
Hand-drawn red ellipse that draws on around a word in 300 ms. Used to circle the deadline or the "3 Steps" phrase in the first second.

## C8 `SiteMockup`
Phone or browser frame showing `sustainable-scholars.org` (hyphenated, as in the real URL). Use a real screen recording, 2-4 s max in talking-head formats. Never show an account page or any student data.

## C9 `CaptionTrack`
Word-synced captions per `style-tokens.json`. Highlight rule: one yellow keyword per chunk.
