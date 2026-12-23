---
name: meeting-summary
description: Writes Sustainable Scholars meeting and recording summaries in the owner's required format (logo, Times New Roman, justified, top takeaways and action items first). Use for any summary of a meeting, call, voice note or recording, and for any Google Doc made from one.
---

# Meeting Summary

Owner's standing format, given 2026-12-23.

## When to use
- Any summary of a meeting, call, interview, voice note or recording.

## Required order
1. Sustainable Scholars logo (`assets/sustainable-scholars-logo.png`), then the title.
2. **Date created**, **meeting date**, **people involved** (name and role).
3. **Summary at a glance**: the most important items, led by how they connect to the business.
4. **Top 3 takeaways**.
5. **Top 3 action items** (who, what, and when if known). Mark whether each was agreed in the meeting or is Claude's recommendation.
6. **Other follow-ups**, if there are more than three.
7. **What was discussed**: a clear account that someone who was not there can follow, including what happens next.
8. Source note (recording length, machine transcription, possible mishearings).

## Style
- Times New Roman throughout, justified body text, easy-to-read spacing (1.15 to 1.5, space between paragraphs).
- Concise and plain. No invented names, dates, numbers or decisions.

## Steps
1. Transcribe or read the source.
2. Ask a short follow-up question when something needed is unknown or unclear (last names, roles, meeting date, what matters most, who will read it). Do not guess.
3. Leave anything said to be private or unannounced, and the owner's personal career matters, out of team copies, and tell the owner what was left out.
4. Write the content in the simple markdown used by `scripts/build_doc.py`, then run
   `python3 -I scripts/build_doc.py summary.md summary.html`. It adds the logo, font, justification and spacing and prints the file's SHA-256.
5. Google Doc: `create_file` with `contentMimeType: text/html` and `base64Content: sha256:<hash>:<absolute path>`.
6. Read the doc back with Google Docs `read_doc` and confirm the logo, font and justification survived. Say so if one did not.
7. If the logo file is missing, ask the owner for it.
8. Before redoing an existing doc, read it so the owner's edits are kept.

## Success log and patterns
Record results and failures below. Three consistent entries make a pattern CONFIRMED; review every 10 entries. Never invent data, and keep no personal data about students, parents or children.

| Date | What happened | Result |
|------|---------------|--------|
| 2026-12-23 | First Google Doc built with `scripts/build_doc.py`: logo, Times New Roman and justification all survived import (checked with `read_doc`). | Success |
