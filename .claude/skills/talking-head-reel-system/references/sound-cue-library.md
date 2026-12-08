# Sound cue library (including meme sounds)

Decision (user, 2026-12-08): meme sounds are APPROVED for use. Licence status is unchanged and unverified: the clips are hosted at `remotion.media` and many are recognisable copyrighted audio. Risk I am flagging, not blocking: a platform may mute, flag or limit a video for copyrighted audio. Mitigations: keep each meme clip short (under about 1.5 s), keep a `CREDITS.txt` (clip, URL, date used), post a first reel on each platform as a test and check it is not muted or restricted, and log any flag in `results-log.md`.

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
1. **Meme sound is punctuation, not wallpaper.** At most 1 meme cue per 15 to 20 seconds and at most 2 per reel. More than that reads as noise and hides the value.
2. **Value first.** A meme cue must land on a line that already holds a point; it amplifies, never replaces, the point.
3. **Audience fit.** Parents and school staff may read heavy memes as unserious. Use more for student-facing reels, less (or functional cues only) for parent-facing and nonprofit reels.
4. **Mix.** Voice stays loudest. Meme clips roughly 6 to 9 dB under the voice peak unless it is a deliberate comedic beat, then check it does not drown the next word. Measure after export.
5. **Never on sensitive subjects** (financial hardship, health, family circumstances, anything about a named student).
6. **Never cover the next spoken word.** If the clip runs long, trim or duck the voice under it by nothing; trim the clip.
7. Record every cue used in the edit notes so the results log can compare "reels with meme cues" against "functional only".

## Music
Not covered by the vault yet. Needs a confirmed source before use (see `video-editing`, `sound-effects`). Bed at about 0.2 to 0.3 volume, ducked under voice; cut on beats if the music is chosen first.
