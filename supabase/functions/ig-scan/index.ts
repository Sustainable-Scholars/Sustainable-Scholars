import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Runs every 10 minutes. Scans recent Instagram posts, creates campaigns for new keyword posts,
// checks the bot's health (sender heartbeat, Instagram token), runs the reply sender,
// flags possible misspellings, and emails the admin what needs a person.
// ?dry=1 reports what it would do without writing, sending or emailing.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const SITE = "https://sustainable-scholars.org";
const B44_APP = Deno.env.get("BASE44_APP_ID") ?? "69d8c767f023bd93d843becd";
const B44_KEY = Deno.env.get("BASE44_API_KEY");
const MS_TENANT = Deno.env.get("MS_TENANT_ID");
const MS_CLIENT = Deno.env.get("MS_CLIENT_ID");
const MS_SECRET = Deno.env.get("MS_CLIENT_SECRET");
const WINDOW_DAYS = 5;
const DM_TEXT = "Thank you for your interest in Sustainable Scholars, here is your link😊:";
const STOP = new Set(["the", "and", "for", "of", "at", "in", "to", "a", "scholarship", "scholarships", "program", "programs", "college", "university", "state", "national", "scholars"]);

const norm = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
const tokens = (s: unknown) => String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !STOP.has(t));
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

function lev(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// "Comment XAVIER and I'll send you the link" -> XAVIER. Handles “JSU”, ELKS, USDA and similar.
function keywordFromCaption(caption: string): string | null {
  const m = caption.match(/comment\s*[“"'‘]?\s*([A-Za-z][A-Za-z0-9]{1,19})\b/i);
  return m ? m[1].toUpperCase() : null;
}

async function scholarships(): Promise<any[]> {
  if (!B44_KEY) throw new Error("BASE44_API_KEY is not set");
  const rows: any[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 20; page++) {
    const q = encodeURIComponent(JSON.stringify({ is_active: true }));
    const url = `https://app.base44.com/api/apps/${B44_APP}/entities/Scholarship/v2/list?q=${q}&limit=500` + (cursor ? `&cursor=${encodeURIComponent(cursor)}` : "");
    const res = await fetch(url, { headers: { Authorization: `Bearer ${B44_KEY}` } });
    if (!res.ok) throw new Error(`Base44 HTTP ${res.status}`);
    const b: any = await res.json();
    const items = Array.isArray(b) ? b : (b.data ?? b.items ?? b.records ?? b.entities ?? null);
    if (!Array.isArray(items)) throw new Error("Unexpected Base44 response shape");
    rows.push(...items);
    cursor = b.has_more ? (b.next_cursor ?? null) : null;
    if (!cursor) break;
  }
  return rows.filter((r) => r.supabase_id && r.institution_name);
}

// Institution names are matched by their core: "University", "College", "State", "The" and "Of" are dropped,
// so "North Carolina A & T State University" matches a caption that says "North Carolina A&T".
const core = (name: string) => norm(String(name).replace(/\b(university|college|state|the|of)\b/gi, ""));

// Auto-picks a scholarship only when exactly one record fits the caption; otherwise the admin chooses.
function pickLink(caption: string, schs: any[]) {
  const capNorm = norm(caption);
  const capTokens = new Set(tokens(caption));
  const schoolsByCore = new Map<string, Set<string>>();
  for (const s of schs) {
    const c = core(s.institution_name);
    if (!schoolsByCore.has(c)) schoolsByCore.set(c, new Set());
    schoolsByCore.get(c)!.add(String(s.institution_name));
  }
  const inst = schs.filter((s) => {
    const full = norm(String(s.institution_name).replace(/\b(university|college)\b/gi, ""));
    if (full.length >= 5 && capNorm.includes(full)) return true;
    // Short name (e.g. "North Carolina A&T"): only when no other school shares that core name.
    const c = core(s.institution_name);
    return c.length >= 5 && capNorm.includes(c) && schoolsByCore.get(c)!.size === 1;
  });
  if (!inst.length) return { status: "none", pick: null as any, top: [] as any[] };
  const scored = inst
    .map((s) => ({ s, score: new Set(tokens(s.scholarship_title).filter((t) => capTokens.has(t))).size }))
    .sort((a, b) => b.score - a.score);
  const best = scored[0].score;
  const top = scored.slice(0, 3).map((x) => x.s);
  const winners = scored.filter((x) => x.score === best);
  if (best >= 1 && winners.length === 1) return { status: "auto", pick: winners[0].s, top };
  return { status: "ambiguous", pick: null as any, top };
}

async function sendMail(to: string, subject: string, html: string) {
  if (!MS_TENANT || !MS_CLIENT || !MS_SECRET) throw new Error("Microsoft mail secrets are not set");
  const t = await fetch(`https://login.microsoftonline.com/${MS_TENANT}/oauth2/v2.0/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: MS_CLIENT, client_secret: MS_SECRET, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
  });
  const tok: any = await t.json().catch(() => ({}));
  if (!t.ok || !tok.access_token) throw new Error(`Microsoft token ${t.status}`);
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(to)}/sendMail`, {
    method: "POST", headers: { Authorization: `Bearer ${tok.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: { subject, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: to } }] }, saveToSentItems: true }),
  });
  if (r.status !== 202) throw new Error(`Graph sendMail ${r.status}`);
}

Deno.serve(async (req) => {
  const { data: s } = await db.from("ig_settings").select("*").eq("id", 1).single();
  if (!s || req.headers.get("x-cron-secret") !== s.cron_secret) return new Response("forbidden", { status: 403 });
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  const report: any = { dry, newCampaigns: [], needsLink: [], misspellings: [], waiting: [], health: [], failedDms: [], replies: null, errors: [] };
  const now = Date.now();

  // 1. Recent posts with no campaign yet: pull the keyword, pick the link, create the campaign.
  try {
    const { data: camps } = await db.from("ig_campaigns").select("post_id");
    const have = new Set((camps ?? []).map((c: any) => c.post_id));
    const r = await fetch(`${GRAPH}/${s.ig_user_id}/media?fields=id,caption,permalink,timestamp&limit=25&access_token=${encodeURIComponent(s.page_token)}`);
    const b: any = await r.json();
    if (!r.ok || b.error) throw new Error(b.error?.message ?? `HTTP ${r.status}`);
    const fresh = (b.data ?? []).filter((m: any) => (now - Date.parse(m.timestamp)) / 86400000 <= WINDOW_DAYS && !have.has(m.id));
    if (fresh.length) {
      const { data: al } = await db.from("ig_link_aliases").select("*");
      const alias = new Map((al ?? []).map((a: any) => [a.keyword, a]));
      const sch = await scholarships();
      // National programs (Ron Brown, Coolidge, ...) that a caption can name directly.
      const { data: progRows } = await db.from("scholarship_programs").select("id,program_name").eq("status", "active");
      for (const m of fresh) {
        const caption = String(m.caption ?? "");
        const kw = keywordFromCaption(caption);
        if (!kw) { report.needsLink.push({ key: `link:${m.id}`, post: m.permalink, why: "no 'Comment KEYWORD' in the caption" }); continue; }
        let link: string | null = null;
        let label = "";
        const a: any = alias.get(kw);
        if (a) {
          link = a.link_to_send; label = a.note ?? kw;
        } else {
          const pick = pickLink(caption, sch);
          if (pick.status === "auto") {
            link = `${SITE}/scholarship?id=${pick.pick.supabase_id}`;
            label = `${pick.pick.institution_name}: ${pick.pick.scholarship_title}`;
          } else {
            // No alias and no single school: look for a national program named in the caption (longest name wins).
            const capN = norm(caption);
            const prog = (progRows ?? [])
              .filter((p: any) => { const n = norm(p.program_name); return n.length >= 12 && capN.includes(n); })
              .sort((x: any, y: any) => norm(y.program_name).length - norm(x.program_name).length)[0];
            if (prog) {
              link = `${SITE}/scholarships/program/${prog.id}`; label = prog.program_name;
            } else {
              // Never leave a keyword post without a campaign: use the directory page and tell the admin to set a better link.
              link = `${SITE}/all-scholarships`; label = `${kw} (directory link)`;
              report.needsLink.push({
                key: `link:${m.id}`, post: m.permalink, keyword: kw,
                why: (pick.status === "none" ? "no school or national program matches this caption" : "more than one scholarship fits this caption") + ". A campaign was created with the directory link; add an alias for a specific link.",
                options: pick.top.map((x: any) => `${x.institution_name}: ${x.scholarship_title} ${SITE}/scholarship?id=${x.supabase_id}`),
              });
            }
          }
        }
        const name = `Auto: ${label} (${m.id})`.slice(0, 180);
        report.newCampaigns.push({ keyword: kw, name, post: m.permalink, link });
        if (!dry) {
          const { error } = await db.from("ig_campaigns").insert({ campaign_name: name, keyword: kw, post_id: m.id, post_link: m.permalink, dm_message: DM_TEXT, link_to_send: link, status: "Active" });
          if (error) report.errors.push({ step: "create campaign", post: m.permalink, error: error.message });
        }
      }
    }
  } catch (e) {
    report.errors.push({ step: "scan posts", error: e instanceof Error ? e.message : String(e) });
  }

  // 1b. Health: the reply sender must have checked in recently, the Instagram token must still work,
  // and the sender must not be reporting a setup error. Each problem emails the owner once.
  try {
    const hour = new Date(now).toISOString().slice(0, 13);
    const today = new Date(now).toISOString().slice(0, 10);
    if (s.enabled && s.last_run_at && now - Date.parse(s.last_run_at) > 15 * 60000) {
      report.health.push({ key: `stale:${hour}`, why: `The reply sender has not run since ${s.last_run_at} (it should run every 5 minutes). New comments are not getting DMs.` });
    }
    const tr = await fetch(`${GRAPH}/me?fields=id&access_token=${encodeURIComponent(s.page_token)}`);
    const tb: any = await tr.json().catch(() => ({}));
    if (!tr.ok || tb.error) {
      report.health.push({ key: `token:${today}`, why: `The Instagram token check failed: ${tb.error?.message ?? "HTTP " + tr.status}${tb.error?.code ? ` (code ${tb.error.code})` : ""}. DMs will stop until the token is renewed.` });
    }
    // The Facebook Page must still be linked to the Instagram account. When the link is lost, comments can still be read
    // but every DM fails with "An unknown error has occurred (code 1)".
    const lk = await fetch(`${GRAPH}/${s.page_id}?fields=instagram_business_account&access_token=${encodeURIComponent(s.page_token)}`);
    const lb: any = await lk.json().catch(() => ({}));
    if (lk.ok && !lb.error && String(lb.instagram_business_account?.id ?? "") !== String(s.ig_user_id)) {
      report.health.push({ key: `link:${today}`, why: "The Facebook Page is no longer linked to the Instagram account, so every DM is failing with 'An unknown error has occurred (code 1)' (comments are still being read). Fix: in the Instagram app go to Settings > Accounts Center (or Account type and tools > Page) and reconnect the Sustainable Scholars Facebook Page, and make sure Messages > Connected tools > Allow access to messages is on. Then tell Claude so the failed DMs can be re-sent." });
    }
    // If Instagram refused the follow button on recent DMs, those people got the plain-text version instead. Tell the owner once a day.
    const { data: runs } = await db.from("ig_run_log").select("detail").eq("job", "run").gte("ran_at", new Date(now - 24 * 3600000).toISOString()).limit(300);
    const fell = (runs ?? []).reduce((n: number, r: any) => n + Number(r.detail?.buttonFallbacks ?? 0), 0);
    if (fell > 0) {
      const lastErr = (runs ?? []).map((r: any) => r.detail?.buttonError).filter(Boolean).pop();
      report.health.push({ key: `button:${today}`, why: `Instagram did not accept the follow button on ${fell} DM(s) in the last 24 hours, so those people got the plain-text message with the link instead. Last error: ${String(lastErr ?? "unknown").slice(0, 160)}` });
    }
    const setupError = s.last_run_detail?.setupError;
    if (setupError) report.health.push({ key: `setup:${today}`, why: `The reply sender hit a setup error and stopped sending: ${String(setupError).slice(0, 200)}` });
  } catch (e) {
    report.errors.push({ step: "health check", error: e instanceof Error ? e.message : String(e) });
  }

  // 1c. Once a day, re-assert the Page's feed subscription (the reference guide keeps this call; harmless if it already exists).
  if (!dry) {
    try {
      const day = new Date(now).toISOString().slice(0, 10);
      const { data: done } = await db.from("ig_run_log").select("id").eq("job", "subscription").gte("ran_at", `${day}T00:00:00Z`).limit(1);
      if (!done?.length) {
        const sr = await fetch(`${GRAPH}/${s.page_id}/subscribed_apps`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ subscribed_fields: "feed", access_token: s.page_token }) });
        const sb: any = await sr.json().catch(() => ({}));
        await db.from("ig_run_log").insert({ job: "subscription", detail: { ok: !!sb.success, error: sb.error ? `${sb.error.message} (code ${sb.error.code})` : null } });
      }
    } catch (e) {
      report.errors.push({ step: "page subscription", error: e instanceof Error ? e.message : String(e) });
    }
  }

  // 2. Run the reply sender (DMs + public replies, logged in ig_handled).
  if (!dry && s.enabled) {
    try {
      const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ig-run`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-cron-secret": s.cron_secret }, body: "{}",
      });
      report.replies = await r.json().catch(() => ({ status: r.status }));
    } catch (e) {
      report.errors.push({ step: "reply sender", error: e instanceof Error ? e.message : String(e) });
    }
  }

  // 3. Possible misspellings and unfamiliar comments waiting for a person (no DM is sent for either).
  try {
    const { data: active } = await db.from("ig_campaigns").select("keyword").eq("status", "Active");
    const kws = [...new Set((active ?? []).map((c: any) => norm(c.keyword)).filter((k: string) => k.length >= 4))];
    const { data: open } = await db.from("ig_needs_reply").select("comment_id,username,comment_text,campaign_name").eq("status", "New");
    for (const r of open ?? []) {
      const comment = String(r.comment_text ?? "");
      const words = comment.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
      let hit: { w: string; k: string } | null = null;
      for (const w of words) {
        const k = kws.find((kk: string) => w !== kk && lev(w, kk) <= (kk.length >= 7 ? 2 : 1));
        if (k) { hit = { w, k }; break; }
      }
      if (hit) {
        report.misspellings.push({ key: `misspell:${r.comment_id}`, user: r.username, comment: comment.slice(0, 120), looksLike: hit.k.toUpperCase(), campaign: r.campaign_name });
        if (!dry) await db.from("ig_needs_reply").update({ notes: `possible misspelling of ${hit.k.toUpperCase()}` }).eq("comment_id", r.comment_id);
      }
      report.waiting.push({ key: `review:${r.comment_id}`, user: r.username, comment: comment.slice(0, 120), campaign: r.campaign_name });
    }
  } catch (e) {
    report.errors.push({ step: "check comments", error: e instanceof Error ? e.message : String(e) });
  }

  // 3b. DMs Instagram rejected for good (after every retry): the owner sends these links by hand.
  try {
    const { data: bad } = await db.from("ig_handled").select("comment_id,username,campaign_name,comment_text,error").eq("result", "Failed").gte("handled_at", new Date(now - 3 * 86400000).toISOString());
    for (const r of bad ?? []) {
      report.failedDms.push({ key: `failed:${r.comment_id}`, user: r.username, campaign: r.campaign_name, comment: String(r.comment_text ?? "").slice(0, 60), error: String(r.error ?? "").slice(0, 120) });
    }
  } catch (e) {
    report.errors.push({ step: "check failed DMs", error: e instanceof Error ? e.message : String(e) });
  }

  // 4. Email the admin only about items not already reported.
  try {
    const { data: seenRows } = await db.from("ig_alerts").select("alert_key");
    const seen = new Set((seenRows ?? []).map((r: any) => r.alert_key));
    const news = (arr: any[]) => arr.filter((x) => x.key && !seen.has(x.key));
    const needs = news(report.needsLink), mis = news(report.misspellings), wait = news(report.waiting), hl = news(report.health), fd = news(report.failedDms);
    const count = needs.length + mis.length + wait.length + hl.length + fd.length;
    if (!dry && (count || report.newCampaigns.length || report.errors.length)) {
      const sec = (title: string, body: string) => (body ? `<h3 style="margin:18px 0 6px">${title}</h3>${body}` : "");
      const li = (arr: string[]) => `<ul>${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
      let html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">`;
      html += sec("Needs attention now (the bot may not be sending)", hl.length ? li(hl.map((x: any) => esc(x.why))) : "");
      html += sec("Commenters who did not get their link (Instagram rejected the DM, please send it by hand)", fd.length ? li(fd.map((x: any) => `@${esc(x.user)} on ${esc(x.campaign)}${x.comment ? `: &quot;${esc(x.comment)}&quot;` : ""} (${esc(x.error)})`)) : "");
      html += sec("New campaigns (DMs start on the next run)", report.newCampaigns.length ? li(report.newCampaigns.map((c: any) => `${esc(c.keyword)}: ${esc(c.name)} &rarr; ${esc(c.link)}`)) : "");
      html += sec("Needs your decision (no campaign created)", needs.length ? li(needs.map((x: any) => `${esc(x.post)} (${esc(x.keyword ?? "no keyword")}): ${esc(x.why)}${x.options?.length ? "<br>Options: " + x.options.map((o: string) => esc(o)).join(" | ") : ""}`)) : "");
      html += sec("Possible misspellings (no DM sent)", mis.length ? li(mis.map((x: any) => `@${esc(x.user)} wrote &quot;${esc(x.comment)}&quot; (looks like ${esc(x.looksLike)})`)) : "");
      html += sec("Unfamiliar comments waiting for a person", wait.length ? li(wait.slice(0, 30).map((x: any) => `@${esc(x.user)} on ${esc(x.campaign)}: &quot;${esc(x.comment)}&quot;`)) : "");
      html += sec("Replies this run", report.replies ? `<p>Sent ${esc(report.replies.sent ?? 0)}, repeats skipped ${esc(report.replies.duplicates ?? 0)}, sent to Needs Reply ${esc(report.replies.review ?? 0)}, retrying ${esc(report.replies.retried ?? 0)}, failed ${esc(report.replies.failed ?? 0)}</p>` : "");
      html += sec("Errors", report.errors.length ? li(report.errors.map((e: any) => esc(JSON.stringify(e)).slice(0, 300))) : "");
      html += `</div>`;
      await sendMail(s.owner_email, `Instagram: ${report.newCampaigns.length} new campaign(s), ${count} need you`, html);
      const keys = [...needs, ...mis, ...wait, ...hl, ...fd].map((x: any) => ({ alert_key: x.key }));
      if (keys.length) await db.from("ig_alerts").upsert(keys, { onConflict: "alert_key", ignoreDuplicates: true });
      report.emailed = true;
    }
  } catch (e) {
    report.errors.push({ step: "email admin", error: e instanceof Error ? e.message : String(e) });
  }

  return json(report);
});
