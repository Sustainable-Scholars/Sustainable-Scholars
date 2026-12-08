# Sound cue library (including meme sounds)

Decision (user, 2026-12-08): meme sounds are APPROVED for use throughout the reel, including the first 7 seconds, whenever a clip genuinely matches the moment. Licence status is unchanged and unverified: the clips are hosted at `remotion.media` and many are recognisable copyrighted audio. Risk I am flagging, not blocking: a platform may mute, flag or limit a video for copyrighted audio. Mitigations: keep each meme clip short (under about 1.5 s), keep a `CREDITS.txt` (clip, URL, date used), post a first reel on each platform as a test and check it is not muted or restricted, and log any flag in `results-log.md`.

Usage: in Remotion `<Audio src="https://remotion.media/<name>.wav" />` from `@remotion/media`. Prefer downloading to `public/sfx/` so renders do not depend on the network. In HyperFrames, download the file and reference it locally.

## Functional cues (default, use these 90% of the time)
| Cue | Clip | Use | Timing |
|---|---|---|---|
| Move / swipe / slide | `whoosh`, `whip` | text or panel enters, B-roll swap | starts 2 to 3 frames BEFORE the visual lands |
| UI click / tap | `mouse-click`, `switch` | checklist item ticks, button press, toggle | on the frame |
| Notification / proof | `snapchat-notification`, `ding` | a result, a DM, a "you got it" moment | on the frame |
| Page / list reveal | `page-turn` | new list item, new tip card | on the frame |
| Photo / evidence | `shutter-modern`, `shutter-old` | screenshot or document flashes on screen | on the frame |
| Reset / record scratch | `record-scratch` | a "wait, what" turn, interrupting a wrong assumption | on the word |

## Meme cues (approved; use for comedy beats and emphasis, sparingly)
| Moment you want | Clip | Notes |
|---|---|---|
| Absurd or shocking number lands | `vine-boom`, `oh-my-god-vine`, `anime-wow` | the scholarship total or deadline reveal; one per reel max |
| Obvious mistake / what NOT to do | `bruh`, `windows-xp-error`, `spongebob-fail`, `price-is-right-fail`, `omg-hell-nah` | land on the mistake word, 0.5 to 1 s |
| Dramatic or ominous reveal | `dramatic-boomer`, `illuminati-confirmed`, `sanctuary-guardian-what` | the "nobody tells you" line |
| Win / good news | `yippee`, `ding` | the payoff, the money line |
| Pain / ouch | `bone-crack`, `minecraft-hurt`, `wilhelm-scream` | the cost of missing the deadline |
| Slow or loading joke | `loading-lag` | "the website takes forever" |
| Cringe / awkward | `fah`, `mac-quack`, `nelly-ahh`, `romance-meme` | use rarely; check it fits the brand |
| Getting out of there | `skedaddle` | transition away from a bad option |
| Triggered / annoyed | `triggered` | the thing that annoys the viewer |

## Rules that keep it premium, not cheap (synthesis, test them)
1. **Match first, then place.** Use a meme sound only when it fits the line or visual. The user wants them available throughout; there is no fixed cap. Watch the ratio: when meme cues stack so the value is hard to hear, thin them (synthesis; test density against average watch time, H-TH7).
2. **Value first.** A meme cue must land on a line that already holds a point; it amplifies, never replaces, the point.
3. **Audience fit.** Parents and school staff may read heavy memes as unserious. Use more for student-facing reels, less (or functional cues only) for parent-facing and nonprofit reels.
4. **Mix.** Voice stays loudest. Meme clips roughly 6 to 9 dB under the voice peak unless it is a deliberate comedic beat, then check it does not drown the next word. Measure after export.
5. **Never on sensitive subjects** (financial hardship, health, family circumstances, anything about a named student).
6. **Never cover the next spoken word.** If the clip runs long, trim or duck the voice under it by nothing; trim the clip.
7. Record every cue used in the edit notes so the results log can compare "reels with meme cues" against "functional only".

## Music
Not covered by the vault yet. Needs a confirmed source before use (see `video-editing`, `sound-effects`). Bed at about 0.2 to 0.3 volume, ducked under voice; cut on beats if the music is chosen first.

## First 7 seconds: hook sound plan (user priority: the make-or-break window)
The first 7 seconds decide whether the viewer stays. Plan the sound frame by frame (all hypotheses to test):
| Time | Job | Cue options |
|---|---|---|
| 0.0 to 0.3 s | Stop the scroll on the first frame; sound should already be live, no silent lead-in | a short hit (`vine-boom`, `record-scratch`, `whip`) on the first word or the title text |
| 0.3 to 3 s | Land the claim or number | `anime-wow`, `oh-my-god-vine`, `ding`, `dramatic-boomer` on the number; functional `whoosh` on the text entering |
| 3 to 5 s | Pattern interrupt, new visual | `whip`/`whoosh`, `record-scratch` on a "wait" turn, `bruh` on the mistake |
| 5 to 7 s | Open loop or super hook flaw | a light cue (`switch`, `mouse-click`) or `loading-lag` / `dramatic-boomer` for suspense; end the window on a new visual |
Rules: the cue lands ON the word or frame (functional whoosh 2 to 3 frames early); it never covers a hook word (trim the clip or place it in the gap the tight cut leaves); pick the clip that matches the emotion of the line, not whichever is loudest; use 2 to 4 cues in this window at most so the voice stays clear (synthesis); log which cues ran in the first 7 seconds against the 3-second hold.
