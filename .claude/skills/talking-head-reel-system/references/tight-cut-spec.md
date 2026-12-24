# Tight-cut spec: no breaths, no gaps

User rule (2026-12-08): clips may run longer than 2.5 to 3 seconds while the speaker is talking, but cuts must be very concise: not even a breath is audible between one clip and the next. Nothing here is a verified standard; the numbers are starting points to tune by ear and by measurement.

## Principles
1. **Cut on speech, not on silence.** Each clip starts on the attack of its first word and ends on the last consonant or vowel decay of its last word. Pad zero to two frames (about 0 to 66 ms at 30 fps), never more.
2. **Remove breaths everywhere**, including inside a clip: the in-breath before a sentence and mouth noise between sentences. Where a breath sits inside a sentence, cut it out and close the gap.
3. **No silent dead air at joins.** The next clip's first word begins immediately after the previous clip's last word (a J-cut or L-cut is fine if the speech stays continuous).
4. **Avoid pops:** apply a micro audio crossfade of 5 to 10 ms (or a 1-frame fade) at each join so splices do not click.
5. **Hide the cut visually:** pair each audio join with a visual change (punch-in 100% to 112%, caption change, B-roll swap) so jump cuts feel intentional.
6. **Room tone:** if removing a breath leaves a noticeable hole in the background noise, lay a very low continuous room-tone bed under the whole video. Then "no silence" is also true of the bed. Do not add music that makes breaths audible.
7. **Do not clip the first or last syllable.** Protect consonants (t, k, p, s): when unsure keep one extra frame.
8. **Emphasis without silence:** the edit does not use pauses. Use stress in delivery, a sound cue, a punch-zoom or a caption change instead.

## Workflow
1. Transcribe with word timestamps (faster-whisper `word_timestamps=True`, or WhisperX). The word start/end times are the cut candidates.
2. Detect silences and breaths: `ffmpeg -i in.mp4 -af "silencedetect=noise=-35dB:d=0.08" -f null -` (tune `noise` using the loudnorm gating threshold from `remotion-markup/silence-detection.md`; breaths are quiet noise, usually under the speech but above true silence, so also inspect with `-af astats` or by eye on a waveform).
3. Build the cut list from the word timestamps: keep from (word start minus 0 to 2 frames) to (word end plus 0 to 2 frames); drop everything between keep ranges unless it is inside a word.
4. Retakes: choose the cleanest take per beat (you recorded each beat separately); drop false starts and filler ("um", "so", "like") unless the filler carries meaning.
5. Render the rough cut, then run the verification below.

## Verification (measure, do not guess)
- **Gap check:** re-transcribe the exported audio with word timestamps; the largest gap between consecutive words across a join must be under about 0.12 s (starting threshold; tighten if it still sounds breathy). List any gaps above it with timestamps and fix them.
- **Breath scan:** `silencedetect` at `d=0.08`: it should find nothing inside the spoken stretches except natural stop consonants. A hit marks a suspect breath: listen there.
- **Click scan:** look at the waveform around each join for discontinuities, or listen with headphones at the 5 handoff timestamps.
- **Human handoff:** Claude cannot hear. List up to 5 join timestamps (the tightest and the ones with a removed breath) for the user to check by ear.

## Failure modes
- Clipped first consonants (sounds chopped): add one frame at the start.
- Robotic rhythm from uniform gaps: vary which joins carry a visual change; keep natural speech rhythm inside each clip.
- Audible breath returns after loudness normalization (quiet noise is raised): remove breaths before the final loudness pass, then re-check.
- A cut that lands on a visible blink or head turn: shift the cut or hide it with a punch-in.
