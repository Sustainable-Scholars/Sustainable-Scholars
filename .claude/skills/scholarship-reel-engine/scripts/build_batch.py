#!/usr/bin/env python3
"""Turn scholarship rows into a reel batch plan (stdlib only).

Input: JSON exported from the Base44 app (ExternalScholarship or Scholarship rows).
Either {"entities": [...]} (the query_entities tool output) or a bare list.

It never decides a deadline is true. Every on-screen deadline is marked VERIFY
until a human confirms it on the official page (playbook / app rule).

Usage:
  python3 build_batch.py rows.json [--today 2026-12-02] [--window 45]
                         [--reels 4] [--keyword FULLRIDE] [--out batch.md]
"""
import argparse, datetime as dt, json, re, sys

MONTHS = {m: i for i, m in enumerate(
    ["january", "february", "march", "april", "may", "june", "july",
     "august", "september", "october", "november", "december"], 1)}
MON_RE = "|".join(list(MONTHS) + [m[:3] for m in MONTHS])
RISKY_LANG = re.compile(r"guarantee|no essay needed to win", re.I)
FULL_RE = re.compile(r"full.?ride|full[ _-]?tuition|full[ _-]?cost|100% (of )?(tuition|cost)", re.I)
# Award titles that many colleges share ("Presidential Scholarship"): keep each school's row separate.
GENERIC_TITLE = re.compile(r"president|dean|provost|chancellor|trustee|founder|merit|honors|distinguished|academic excellence", re.I)


def norm_row(r):
    """Map either entity into one shape."""
    name = r.get("program_name") or r.get("scholarship_title") or ""
    sponsor = r.get("sponsor") or r.get("institution_name") or ""
    value = r.get("award_value") or r.get("award_amount") or ""
    cov = r.get("award_coverage") or ""
    dl = r.get("application_deadline") or r.get("final_deadline") or r.get("priority_deadline") or ""
    return {
        "name": (f"{name.strip()} ({sponsor.strip()})" if sponsor.strip() and GENERIC_TITLE.search(name)
                 and sponsor.strip().lower() not in name.lower() else name.strip()), "sponsor": sponsor.strip(),
        "value": (value + " " + cov).strip(), "deadline_raw": dl,
        "audience": r.get("target_audience") or r.get("ideal_candidate_profile") or "",
        "eligibility": r.get("eligibility") or r.get("eligibility_requirements") or "",
        "url": r.get("official_url") or r.get("source_url") or "",
        "status": r.get("verification_status"),
        "last_verified": (r.get("last_verified_at") or "")[:10],
        "risk": r.get("risk_flags") or [],
        "active": str(r.get("currently_active", r.get("is_active", True))).lower() not in ("false", "no", "closed"),
        "effort": r.get("effort_type") or "",
    }


def parse_dates(s, today):
    """Return list of (date, approx) found in a free-text deadline."""
    out = []
    for m in re.finditer(r"(\d{4})-(\d{2})-(\d{2})", s):
        out.append((dt.date(int(m[1]), int(m[2]), int(m[3])), False))
    for m in re.finditer(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", s):
        try: out.append((dt.date(int(m[3]), int(m[1]), int(m[2])), False))
        except ValueError: pass
    for m in re.finditer(r"\b(%s)\.?\s+(\d{1,2}),?\s+(\d{4})" % MON_RE, s, re.I):
        mon = MONTHS.get(m[1].lower()) or next(v for k, v in MONTHS.items() if k.startswith(m[1].lower()[:3]))
        try: out.append((dt.date(int(m[3]), mon, int(m[2])), False))
        except ValueError: pass
    if not out:  # "December 2026" -> approximate, end of month
        for m in re.finditer(r"\b(%s)\.?\s+(\d{4})\b" % MON_RE, s, re.I):
            mon = next(v for k, v in MONTHS.items() if k.startswith(m[1].lower()[:3]))
            last = (dt.date(int(m[2]) + (mon == 12), mon % 12 + 1, 1) - dt.timedelta(days=1))
            out.append((last, True))
    return out


def pick_deadline(s, today):
    ds = parse_dates(s or "", today)
    if not ds: return None, False
    fut = sorted(d for d in ds if d[0] >= today)
    return (fut[0] if fut else max(ds))


def classify(row, today, window):
    d, approx = pick_deadline(row["deadline_raw"], today)
    row["date"], row["approx"] = d, approx
    row["cands"] = {x for x, _ in parse_dates(row["deadline_raw"], today)}
    stale = not row["last_verified"] or (today - dt.date.fromisoformat(row["last_verified"])).days > 120
    row["stale"] = stale
    row["verified"] = row["status"] in ("verified_official", "verified_secondary") and not stale
    if row["risk"] or not row["active"]: row["bucket"] = "excluded"
    elif d is None: row["bucket"] = "no_date"
    elif d < today: row["bucket"] = "past"
    elif (d - today).days <= window: row["bucket"] = "soon"
    else: row["bucket"] = "later"
    row["days"] = (d - today).days if d else None
    row["ambiguous"] = len(row["cands"]) > 1
    return row


def dedupe(rows):
    seen, out = {}, []
    for r in rows:
        key = re.sub(r"[^a-z]", "", r["name"].lower().replace("program", ""))
        key = key[:24]
        if GENERIC_TITLE.search(r["name"]):
            key += "|" + re.sub(r"[^a-z]", "", (r.get("sponsor") or "").lower())[:24]
        cur = seen.get(key)
        if cur is None:
            seen[key] = r; out.append(r)
        else:  # keep the better record: verified, then future date, then has url
            union = set(cur["cands"]) | set(r["cands"])
            cur["cands"] = r["cands"] = union
            cur["ambiguous"] = r["ambiguous"] = len(union) > 1
            score = lambda x: (x["verified"], x["date"] is not None and x["bucket"] in ("soon", "later"), bool(x["url"]))
            if score(r) > score(cur):
                out[out.index(cur)] = r; seen[key] = r
    return out


def short(s, n=140):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def fmt_date(r):
    if not r["date"]: return "date unknown"
    return r["date"].strftime("%b %-d, %Y") + (" (approx)" if r["approx"] else "")


def cand_str(r):
    ds = sorted(r["cands"])
    return ", ".join(d.strftime("%b %-d, %Y") for d in ds) if ds else "none parsed"


def flag(r):
    return " **[CONFLICT: several dates in the data (" + cand_str(r) + "); confirm the true application deadline]**" if r["ambiguous"] else ""


def reel_list(rows, month_label, kw):
    clean = [r for r in rows if not r["ambiguous"]]
    first_close = f"The first one closes {min(r['date'] for r in clean).strftime('%b %-d')}." if clean else "Save this before the deadlines hit."
    items = "\n".join(f"{i}. **{r['name']}**, {short(r['value'], 60)}, due {fmt_date(r)} **[VERIFY]**{flag(r)}" for i, r in enumerate(rows, 1))
    return f"""### Format: Deadline list ("{len(rows)} full rides due {month_label}")
{items}

- **Hook (0-3s, spoken + on-screen):** "{len(rows)} full-ride scholarships due {month_label}. {first_close}"  (use only after the date is confirmed)
- **Beats (reel-framework):** Hook -> Super hook (say you checked each on its official page, ONLY after you actually did) -> Open loop ("the last one has a catch, stay for it", ONLY if one really does) -> one item per beat with the deadline on screen -> Rehook before the last item -> Payoff -> CTA.
- **CTA:** "Comment {kw} and I'll send you the links and the deadline checklist."
- **Visuals:** text-on-screen list over b-roll or screen recording of each official page (proof on screen).
- **Success signal:** keyword comments, saves, shares. **Failure signal:** views under the account median, almost no keyword comments, or any viewer reporting a wrong deadline."""


def reel_spot(r, kw):
    return f"""### Format: Single spotlight ({r['name']})
- **Hook:** "{short(r['value'], 70)}. Due {fmt_date(r)}. Here's what it takes."  **[VERIFY deadline]**{flag(r)}
- **Who it fits (from the database; confirm on the official page):** {short(r['audience'] or r['eligibility'], 220)}
- **Beats:** Hook -> proof (screen recording of the official page) -> who qualifies -> how selection works -> one rehook (a real step from the official page that is easy to miss) -> payoff -> CTA.
- **CTA:** "Comment {kw} for the application checklist."
- **Success signal:** keyword comments and saves above account median. **Failure signal:** low completion, no comments, eligibility confusion in replies."""


def reel_calendar(rows, kw):
    items = "\n".join(f"- **{r['name']}**: {short(re.sub(r'\\(\\s*\\)', '', r['deadline_raw']), 70)}{flag(r)}" for r in rows)
    return f"""### Format: "Save this" calendar / reminder reel
{items}

- **Hook:** "Full rides you can't apply to yet, but should plan for now."  Use only for programs whose next window is unannounced or later than the window.
- **CTA:** "Comment {kw} and I'll remind you when these open."
- **Success signal:** saves and shares. **Failure signal:** low saves (evergreen content that does not get saved is not working)."""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("rows"); ap.add_argument("--today", default=None)
    ap.add_argument("--window", type=int, default=45); ap.add_argument("--reels", type=int, default=4)
    ap.add_argument("--keyword", default="FULLRIDE"); ap.add_argument("--out")
    ap.add_argument("--full-only", action="store_true", default=True)
    a = ap.parse_args()
    today = dt.date.fromisoformat(a.today) if a.today else dt.date.today()
    raw = json.load(open(a.rows))
    raw = raw["entities"] if isinstance(raw, dict) else raw
    rows = [classify(norm_row(r), today, a.window) for r in raw]
    rows = [r for r in rows if r["name"] and FULL_RE.search(r["value"] + " " + r["name"])]
    rows = dedupe(rows)
    soon = sorted([r for r in rows if r["bucket"] == "soon"],
                  key=lambda r: (not r["verified"], r["ambiguous"], r["date"]))
    later = sorted([r for r in rows if r["bucket"] in ("later", "no_date")], key=lambda r: (r["date"] or dt.date.max))
    past = [r for r in rows if r["bucket"] == "past"]
    excl = [r for r in rows if r["bucket"] == "excluded"]

    out = [f"# Reel batch plan, {today.isoformat()}\n",
           f"Source rows: {len(raw)}. Full-ride after dedupe: {len(rows)}. Due within {a.window} days: {len(soon)}. "
           f"Later or no date: {len(later)}. Past: {len(past)}. Excluded (risk flag / inactive): {len(excl)}.\n",
           "> **HARD RULES:** every deadline marked VERIFY must be confirmed on the official page before posting. "
           "Do not post eligibility or award claims you have not checked. No guarantee language. "
           "Unverified or stale (>120 days) rows are leads, not facts.\n"]
    reels = []
    if soon:
        by_month = {}
        for r in soon: by_month.setdefault(r["date"].strftime("%B"), []).append(r)
        for k in by_month: by_month[k].sort(key=lambda r: (not r["verified"], r["ambiguous"], r["date"]))
        for mon, rs in sorted(by_month.items(), key=lambda kv: min(x["date"] for x in kv[1])):
            if len(rs) >= 2 and len(reels) < a.reels:
                pick = rs[:3]; reels.append(("list", pick, mon))
        used = {id(r) for _, p, _ in reels for r in (p if isinstance(p, list) else [p])}
        for r in soon:
            if id(r) not in used and len(reels) < a.reels - 1:
                reels.append(("spot", r, None)); used.add(id(r))
    if later and len(reels) < a.reels:
        v = [r for r in later if r["verified"]] or later
        reels.append(("calendar", v[:4], None))
    out.append("## Recommended batch\n")
    if not reels: out.append("No full-ride deadlines inside the window. Use the calendar format or widen `--window`.\n")
    for i, (kind, payload, mon) in enumerate(reels, 1):
        out.append(f"## Reel {i}\n")
        out.append(reel_list(payload, mon, a.keyword) if kind == "list" else reel_spot(payload, a.keyword) if kind == "spot" else reel_calendar(payload, a.keyword))
        names = ", ".join(r["name"] for r in (payload if isinstance(payload, list) else [payload]))
        out.append(f"\n**Verify before posting (human):** official deadline, eligibility, award value, link still live. Sources: " +
                   "; ".join(r["url"] or "no url on file" for r in (payload if isinstance(payload, list) else [payload])))
        out.append(f"\n**Pre-filled log row** (results-log.md, outcome UNKNOWN until metrics arrive):\n"
                   f"| {today.isoformat()} | {kind} reel: {short(names, 60)} | Consolidation, Transformation | Instagram Reel / TikTok | Parents + seniors | deadline hook + comment {a.keyword} | (fill in) | UNKNOWN | posted, awaiting data |\n")
    out.append("## Data-quality flags\n")
    unv = [r for r in soon if not r["verified"]]
    out.append(f"- {len(unv)} of {len(soon)} in-window rows are NOT verified_official (or are stale). Treat their dates as leads.")
    out.append(f"- {sum(1 for r in soon if r['approx'])} in-window rows have only a month, not a day.")
    out.append(f"- {sum(1 for r in soon if r['ambiguous'])} in-window rows have CONFLICTING dates (multiple dates in the text or across merged duplicates). The date shown is NOT trustworthy until a human confirms it.")
    out.append("- Duplicate programs were merged by name; their dates were pooled, so conflicts are surfaced above.\n")
    out.append("## All in-window rows\n\n| Program | Value | Deadline (DB) | All dates found | Days | Verified | URL |\n|---|---|---|---|---|---|---|")
    for r in soon:
        out.append(f"| {r['name']} | {short(r['value'], 40)} | {fmt_date(r)} | {cand_str(r)}{' ⚠' if r['ambiguous'] else ''} | {r['days']} | {'yes' if r['verified'] else 'NO'} | {r['url'] or '-'} |")
    text = "\n".join(out) + "\n"
    if a.out: open(a.out, "w").write(text); print(f"wrote {a.out}")
    else: print(text)


if __name__ == "__main__":
    sys.exit(main())
