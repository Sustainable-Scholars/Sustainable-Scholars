#!/usr/bin/env python3
"""Check reel posts against Sustainable Scholars' hard content rules.

Input: a JSON file holding a list of posts (or {"posts": [...]}). Each post may have:
  id, headline, subline, ig_caption, tiktok_caption
Exit codes: 0 = every post passes, 2 = at least one rule failed (details on stderr),
1 = the input could not be read. Exit 2 is what Claude Code stop hooks treat as "keep working".

Rules come from Cameron's saved content rules (Nov 2026 to Dec 2026). Each check says why it exists.
"""
import json, re, sys

DASHES = "\u2014\u2013"  # em and en dash: never used in captions or on-screen text
BANNED_CAPTION = [
    (r"\bUNVERIFIED\b", "UNVERIFIED never appears in anything followers see"),
    (r"\bcheck link\b", "captions do not say 'check link' (robotic line)"),
    (r"\bchecked on\b", "captions do not carry 'checked on' dates (robotic line)"),
    (r"\bnot verified\b", "captions do not say 'not verified' (robotic line)"),
    (r"\b(son|daughter)s?\b", "no gendered son/daughter wording; say 'your child'"),
    (r"link in bio fam|watch till the end", "no creator-speak like 'link in bio fam' or 'watch till the end'"),
]
HASHTAG = re.compile(r"(?<!\w)#\w+")
HANDLE = re.compile(r"(?<![\w.])@[A-Za-z0-9_.]+")


def first_words(s, n=4):
    return " ".join(re.findall(r"[a-z0-9$']+", (s or "").lower())[:n])


def check(post):
    errs = []
    head = post.get("headline") or ""
    if head:
        lines = [l for l in head.splitlines() if l.strip()]
        if len(lines) > 2:
            errs.append("headline is more than 2 lines (hard rule, Nov 18)")
        if any(d in head for d in DASHES):
            errs.append("headline has a dash")
        q = head.rstrip()
        if re.match(r"\s*what if\b", head, re.I):
            if not q.endswith("???"):
                errs.append("'What if' headlines end with '???' (Oct 14)")
        elif q.endswith("?"):
            errs.append("statement headline ends with a question mark (Oct 14)")
    ig = post.get("ig_caption")
    if ig is not None:
        if any(d in ig for d in DASHES):
            errs.append("IG caption has a dash")
        tags = HASHTAG.findall(ig)
        if len(tags) != 5:
            errs.append(f"IG caption has {len(tags)} hashtags; Instagram allows 5 and we use exactly 5 (Nov 9)")
        handles = HANDLE.findall(ig)
        if not handles:
            errs.append("IG caption has no @ handle for the featured college or organization (Nov 7, Nov 24)")
        elif tags:
            last_handle = max(ig.rfind(h) for h in handles)
            if last_handle > ig.find(tags[0]):
                errs.append("@ handles go above the hashtags, at the bottom of the caption (Nov 7)")
        for pat, why in BANNED_CAPTION:
            if re.search(pat, ig, re.I):
                errs.append("IG caption: " + why)
    tt = post.get("tiktok_caption")
    if ig is not None and tt is None:
        errs.append("every live post needs a TikTok caption too (Dec 3)")
    if tt is not None:
        if any(d in tt for d in DASHES):
            errs.append("TikTok caption has a dash")
        if re.search(r"\b(?i:comment)\s+[\"'“]?[A-Z]{3,}", tt):
            errs.append("TikTok caption has a comment-keyword CTA; TikTok can't auto-reply (Dec 3)")
        if "sustainable-scholars.org" not in tt.lower():
            errs.append("TikTok caption must send viewers to sustainable-scholars.org and say what to search (Dec 3)")
        for pat, why in BANNED_CAPTION:
            if re.search(pat, tt, re.I):
                errs.append("TikTok caption: " + why)
    return errs


def main(argv):
    if len(argv) != 2:
        print("usage: check_posts.py posts.json", file=sys.stderr)
        return 1
    try:
        data = json.load(open(argv[1]))
    except (OSError, ValueError) as e:
        print(f"could not read {argv[1]}: {e}", file=sys.stderr)
        return 1
    posts = data.get("posts", []) if isinstance(data, dict) else data
    failed = 0
    seen_head, seen_open = {}, {}
    for i, p in enumerate(posts):
        pid = p.get("id") or f"post {i + 1}"
        errs = check(p)
        h = first_words(p.get("headline"))
        o = first_words((p.get("ig_caption") or "").splitlines()[0] if p.get("ig_caption") else "")
        if h and h in seen_head:
            errs.append(f"same headline opener as {seen_head[h]} in one batch (Nov 3)")
        if o and o in seen_open:
            errs.append(f"same caption first line opener as {seen_open[o]} in one batch (Nov 3)")
        seen_head.setdefault(h, pid) if h else None
        seen_open.setdefault(o, pid) if o else None
        if errs:
            failed += 1
            for e in errs:
                print(f"FAIL {pid}: {e}", file=sys.stderr)
    print(f"{len(posts) - failed} of {len(posts)} posts pass")
    return 2 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
