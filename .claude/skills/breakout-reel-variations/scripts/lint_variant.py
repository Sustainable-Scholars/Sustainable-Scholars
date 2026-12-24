#!/usr/bin/env python3
"""Lint variants/SCRIPTS.md (stdlib only).

For each '## ID Title' section it checks:
  ERROR  unresolved [VERIFY ...] placeholders (must be resolved before filming)
  ERROR  speech rate above 3.0 words/second (VO cannot be spoken in Runtime)
  ERROR  a gap above 6 s between Reveals (or from the last reveal to the end)
  WARN   speech rate below 1.6 words/second (dead air)
  WARN   missing Runtime / VO / Reveals
Sections with 'Runtime: n/a' are static posts and skip the timing checks.
Exit code 1 if any ERROR. Use --allow-verify to downgrade VERIFY to WARN
(for checking scripts before the database lookup).
"""
import re
import sys


def sections(text):
    parts = re.split(r"^## ", text, flags=re.M)[1:]
    for p in parts:
        head, _, body = p.partition("\n")
        yield head.strip(), body


def main(argv):
    allow = "--allow-verify" in argv
    paths = [a for a in argv[1:] if not a.startswith("--")]
    if not paths:
        print(__doc__)
        return 2
    text = open(paths[0], encoding="utf-8").read()
    errors = 0
    for head, body in sections(text):
        sid = head.split()[0]
        msgs = []
        rt = re.search(r"^Runtime:\s*(.+)$", body, flags=re.M)
        vo = re.search(r"^VO:\s*\n(.+?)(?:\n(?=[A-Z][A-Za-z\- ]{0,30}[:(])|\n---|\Z)", body, flags=re.M | re.S)
        rv = re.search(r"^Reveals \(s\):\s*(.+)$", body, flags=re.M)
        for m in re.finditer(r"\[VERIFY[^\]]*\]", body):
            if allow:
                msgs.append(("WARN", "unresolved " + m.group(0)))
            else:
                msgs.append(("ERROR", "unresolved " + m.group(0)))
        if not rt:
            msgs.append(("WARN", "missing Runtime"))
        elif rt.group(1).strip().lower().startswith("n/a"):
            pass
        else:
            secs = float(re.search(r"[\d.]+", rt.group(1)).group())
            if not vo:
                msgs.append(("WARN", "missing VO"))
            else:
                words = len(re.findall(r"[A-Za-z0-9'$,.\-]+", re.sub(r"\[VERIFY[^\]]*\]", "word", vo.group(1))))
                wps = words / secs
                if wps > 3.0:
                    msgs.append(("ERROR", f"speech rate {wps:.2f} w/s ({words} words in {secs}s)"))
                elif wps < 1.6:
                    msgs.append(("WARN", f"speech rate {wps:.2f} w/s ({words} words in {secs}s)"))
            if not rv:
                msgs.append(("WARN", "missing Reveals"))
            else:
                times = sorted(float(x) for x in re.findall(r"[\d.]+", rv.group(1)))
                pts = times + [secs]
                for a, b in zip(pts, pts[1:]):
                    if b - a > 6.0:
                        msgs.append(("ERROR", f"visual gap {b - a:.1f}s between {a} and {b}"))
        if not msgs:
            print(f"OK    {sid}")
        for level, text_ in msgs:
            print(f"{level:5} {sid}: {text_}")
            if level == "ERROR":
                errors += 1
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
