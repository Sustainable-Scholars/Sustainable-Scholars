import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { MAX_ATTEMPTS, STALE_PENDING_MS, buildButtonMessage, classify, cleanErr, isQuestion as looksLikeQuestion, keywordMatches, norm, shouldPoll, singleUrl } from "./logic.ts";

// Facebook Page comment-to-DM. Same rules as the Instagram bot (ig-run): a comment containing a campaign keyword gets one private
// reply (DM) with the link plus a short public reply. Campaigns are created automatically from "Comment KEYWORD" captions on the
// Page's Reels and posts, reusing the link already chosen for the matching Instagram campaign.
// Every run is also a heartbeat (ig_settings.fb_last_run_at). Needs a Page token with pages_read_user_content (read comments),
// pages_messaging (private reply) and pages_manage_engagement (public reply); see meta-auth.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const SITE = "https://sustainable-scholars.org";
const MS_TENANT = Deno.env.get("MS_TENANT_ID");
const MS_CLIENT = Deno.env.get("MS_CLIENT_ID");
const MS_SECRET = Deno.env.get("MS_CLIENT_SECRET");
const WINDOW_DAYS = 5;
const DM_TEXT = "Thank you for your interest in Sustainable Scholars, here is your link😊:";
const PUBLIC_REPLIES = [
  "Check your messages for the link📩",
  "Our team has sent you the link, check your messages📲",
  "You ask and you shall receive, check your messages🙌",
];
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

async function graph(method: "GET" | "POST", path: string, params: Record<string, string>, token: string) {
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = method === "GET"
    ? await fetch(`${GRAPH}/${path}?${body}`)
    : await fetch(`${GRAPH}/${path}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const out: any = await res.json().catch(() => ({}));
  if (!res.ok || out.error) {
    const e = out.error ?? {};
    throw new Error(`${e.message ?? "HTTP " + res.status}${e.code ? ` (code ${e.code}${e.error_subcode ? "/" + e.error_subcode : ""})` : ""}`);
  }
  return out;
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

// "Comment XAVIER and I'll send you the link" -> XAVIER.
function keywordFromCaption(caption: string): string | null {
  const m = caption.match(/comment\s*[“"'‘]?\s*([A-Za-z][A-Za-z0-9]{1,19})\b/i);
  return m ? m[1].toUpperCase() : null;
}

Deno.serve(async (req) => {
  const { data: s } = await db.from("ig_settings").select("*").eq("id", 1).single();
  if (!s || req.headers.get("x-cron-secret") !== s.cron_secret) return new Response("forbidden", { status: 403 });
  if (!s.fb_enabled) return json({ skipped: "disabled" });
  const token: string = s.fb_page_token || s.page_token;
  if (!token) return json({ error: "no Page token" }, 500);
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  const report: any = { dry, newCampaigns: [], sent: 0, failed: 0, retried: 0, duplicates: 0, replyFailed: 0, errors: [], alerts: [] };
  const beat = async (detail: unknown) => { if (!dry) await db.from("ig_settings").update({ fb_last_run_at: new Date().toISOString(), fb_last_run_detail: detail }).eq("id", 1); };

  // Health: can this token read people's comments and reply publicly? Without those permissions Facebook returns no comments at all.
  try {
    const appId = Deno.env.get("META_APP_ID") ?? "1750057199438380";
    const d = await graph("GET", "debug_token", { input_token: token }, token).catch(() => null);
    const scopes: string[] = d?.data?.scopes ?? [];
    const missing = ["pages_read_user_content", "pages_manage_engagement", "pages_messaging"].filter((x) => scopes.length && !scopes.includes(x));
    if (missing.length) {
      report.alerts.push({ key: `fbscope:${today}`, why: `The Facebook bot cannot do its job yet: the Page token is missing ${missing.join(", ")}. Without pages_read_user_content Facebook shows the bot no comments at all. Open https://jbqzuzuloxxnzjrbehgr.supabase.co/functions/v1/meta-auth in a browser while logged in to Facebook to reconnect with the right permissions.` });
    }
    void appId;
  } catch (e) { report.errors.push({ step: "scope check", error: cleanErr(e) }); }

  // 1. Find Reels and posts from the last few days and create a campaign for each "Comment KEYWORD" caption.
  try {
    const items: { id: string; created: string; caption: string; link?: string }[] = [];
    const reels = await graph("GET", `${s.page_id}/video_reels`, { limit: "25", fields: "id,created_time,description,permalink_url" }, token).catch((e) => { report.errors.push({ step: "list reels", error: cleanErr(e) }); return { data: [] }; });
    for (const r of reels.data ?? []) items.push({ id: String(r.id), created: r.created_time, caption: String(r.description ?? ""), link: r.permalink_url });
    const posts = await graph("GET", `${s.page_id}/posts`, { limit: "25", fields: "id,created_time,message,permalink_url" }, token).catch((e) => { report.errors.push({ step: "list posts", error: cleanErr(e) }); return { data: [] }; });
    for (const p of posts.data ?? []) items.push({ id: String(p.id), created: p.created_time, caption: String(p.message ?? ""), link: p.permalink_url });

    const { data: have } = await db.from("fb_campaigns").select("post_id");
    const known = new Set((have ?? []).map((c: any) => c.post_id));
    const fresh = items.filter((m) => (now - Date.parse(m.created)) / 86400000 <= WINDOW_DAYS && !known.has(m.id));
    if (fresh.length) {
      const { data: al } = await db.from("ig_link_aliases").select("*");
      const alias = new Map((al ?? []).map((a: any) => [a.keyword, a]));
      const { data: igc } = await db.from("ig_campaigns").select("keyword,link_to_send,campaign_name,created_at").eq("status", "Active").order("created_at", { ascending: false }).limit(300);
      for (const m of fresh) {
        const kw = keywordFromCaption(m.caption);
        if (!kw) continue;
        // The Page cross-posts the Instagram Reels, so the matching Instagram campaign (same keyword, created within 3 days) already has the right link.
        const twin = (igc ?? []).find((c: any) => c.keyword === kw && Math.abs(Date.parse(c.created_at) - Date.parse(m.created)) <= 3 * 86400000 && c.link_to_send && !/\/all-scholarships$/.test(c.link_to_send));
        const a: any = alias.get(kw);
        let link = twin?.link_to_send ?? a?.link_to_send ?? null;
        let label = twin?.campaign_name ?? a?.note ?? kw;
        if (!link) {
          link = `${SITE}/all-scholarships`; label = `${kw} (directory link)`;
          report.alerts.push({ key: `fblink:${m.id}`, why: `Facebook post ${m.link ?? m.id} says "Comment ${kw}" but no matching scholarship link was found, so the general directory link is being sent. Add a row to ig_link_aliases for ${kw} to fix it.` });
        }
        const row = { campaign_name: `FB: ${label}`.slice(0, 180), keyword: kw, post_id: m.id, post_link: m.link ?? null, dedupe_key: norm(m.caption).slice(0, 80), dm_message: DM_TEXT, link_to_send: link, status: "Active" };
        report.newCampaigns.push({ keyword: kw, post: m.link ?? m.id, link });
        if (!dry) {
          const { error } = await db.from("fb_campaigns").insert(row);
          if (error) report.errors.push({ step: "create campaign", post: m.id, error: error.message });
        }
      }
    }
  } catch (e) { report.errors.push({ step: "scan posts", error: cleanErr(e) }); }

  // 2. Read comments on active campaigns and answer keyword commenters.
  try {
    const { data: camps } = await db.from("fb_campaigns").select("*").eq("status", "Active");
    const { data: retryRows0 } = await db.from("fb_handled").select("post_id").in("result", ["Retry", "Pending"]);
    const retryPosts = new Set((retryRows0 ?? []).map((r: any) => String(r.post_id)));
    const minuteUtc = new Date(now).getUTCMinutes();
    const active = (camps ?? []).filter((c: any) => shouldPoll(c, now, retryPosts, minuteUtc));
    const todoAll: any[] = [];
    const batchKeys = new Set<string>();
    const expired: string[] = [];
    // One link per person per post (a post and its Reel share a dedupe key).
    const keys = [...new Set(active.map((c: any) => c.dedupe_key).filter(Boolean))];
    const sentKeys = new Set<string>();
    if (keys.length) {
      const { data: done } = await db.from("fb_handled").select("user_id,dedupe_key").eq("result", "Sent").in("dedupe_key", keys);
      for (const r of done ?? []) sentKeys.add(`${r.dedupe_key}|${r.user_id}`);
    }
    for (const c of active) {
      let comments: any[] = [];
      try {
        let after: string | undefined;
        for (let page = 0; page < 5; page++) {
          const out = await graph("GET", `${c.post_id}/comments`, { fields: "id,message,created_time,from", limit: "100", filter: "toplevel", ...(after ? { after } : {}) }, token);
          comments = comments.concat(out.data ?? []);
          after = out.paging?.next ? out.paging?.cursors?.after : undefined;
          if (!after) break;
        }
      } catch (e) { report.errors.push({ post: c.post_id, error: cleanErr(e) }); continue; }
      const ids = comments.map((x) => String(x.id));
      const handled = new Set<string>();
      const retryRows = new Map<string, any>();
      for (let i = 0; i < ids.length; i += 100) {
        const { data } = await db.from("fb_handled").select("comment_id,result,attempts,handled_at").in("comment_id", ids.slice(i, i + 100));
        for (const r of data ?? []) {
          const again = (r.result === "Retry" && (r.attempts ?? 0) < MAX_ATTEMPTS) || (r.result === "Pending" && now - Date.parse(r.handled_at) > STALE_PENDING_MS);
          if (again) retryRows.set(String(r.comment_id), r); else handled.add(r.comment_id);
        }
      }
      comments.sort((a, b) => Date.parse(a.created_time) - Date.parse(b.created_time));
      for (const cm of comments) {
        const id = String(cm.id);
        if (!id || handled.has(id) || todoAll.some((t) => t.commentId === id)) continue;
        const uid = String(cm.from?.id ?? "");
        if (!uid || uid === String(s.page_id)) continue;           // our own replies
        const text = String(cm.message ?? "");
        const ts = Date.parse(cm.created_time);
        if (!ts || !keywordMatches(text, c.keyword) || looksLikeQuestion(text)) continue;
        const prior = retryRows.get(id);
        if (now - ts > s.dm_window_days * 86400000) { if (prior) expired.push(id); continue; }
        const key = `${c.dedupe_key}|${uid}`;
        const base = { retry: !!prior, attempts: prior?.attempts ?? 0, commentId: id, userId: uid, username: String(cm.from?.name ?? ""), text, ts, campaign: c.campaign_name, postId: c.post_id, dedupeKey: c.dedupe_key };
        if (sentKeys.has(key) || batchKeys.has(key)) { todoAll.push({ ...base, dup: true }); continue; }
        batchKeys.add(key);
        todoAll.push({ ...base, link: c.link_to_send, dm: `${c.dm_message} ${c.link_to_send}`.trim(), reply: PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)] });
      }
    }
    todoAll.sort((a, b) => a.ts - b.ts);
    const dups = todoAll.filter((t) => t.dup);
    const todo = [...todoAll.filter((t) => !t.dup && !t.retry), ...todoAll.filter((t) => !t.dup && t.retry)].slice(0, s.max_dms_per_run);
    report.wouldDm = dry ? todo.map((t) => ({ user: t.username, campaign: t.campaign })) : undefined;

    if (!dry) {
      const rowOf = (t: any, extra: any) => ({ comment_id: t.commentId, campaign_name: t.campaign, post_id: t.postId, dedupe_key: t.dedupeKey, user_id: t.userId, username: t.username, comment_text: t.text.slice(0, 60), ...extra });
      const claim = async (row: any) => { const { data } = await db.from("fb_handled").upsert(row, { onConflict: "comment_id", ignoreDuplicates: true }).select("comment_id"); return (data ?? []).length > 0; };
      const claimRetry = async (commentId: string) => {
        const cutoff = new Date(Date.now() - STALE_PENDING_MS).toISOString();
        const { data } = await db.from("fb_handled").update({ result: "Pending", handled_at: new Date().toISOString() }).eq("comment_id", commentId).or(`result.eq.Retry,and(result.eq.Pending,handled_at.lt.${cutoff})`).select("comment_id");
        return (data ?? []).length > 0;
      };
      for (const id of expired) { await db.from("fb_handled").update({ result: "Failed", error: "private reply window has passed (7 days)" }).eq("comment_id", id); report.failed++; }
      for (const t of dups) {
        if (t.retry) { await db.from("fb_handled").update({ result: "Skipped", error: "already sent a link on this post" }).eq("comment_id", t.commentId).in("result", ["Retry", "Pending"]); report.duplicates++; }
        else if (await claim(rowOf(t, { result: "Skipped", error: "already sent a link on this post" }))) report.duplicates++;
      }
      let consecutive = 0;
      for (const t of todo) {
        const claimed = t.retry ? await claimRetry(t.commentId) : await claim(rowOf(t, { result: "Pending" }));
        if (!claimed) continue;
        try {
          const recipient = JSON.stringify({ comment_id: t.commentId });
          const withButton = buildButtonMessage(t.dm, singleUrl(t.link), "View scholarship");
          let ok = false;
          if (withButton) { try { await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify(withButton) }, token); ok = true; } catch (be) { report.buttonError = cleanErr(be); } }
          if (!ok) await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify({ text: t.dm }) }, token);
        } catch (e) {
          const msg = cleanErr(e), cls = classify(msg);
          const attempts = t.attempts + (cls === "retry" ? 1 : 0);
          const result = cls === "final" || (cls === "retry" && attempts >= MAX_ATTEMPTS) ? "Failed" : "Retry";
          await db.from("fb_handled").update({ result, attempts, error: msg, handled_at: new Date().toISOString() }).eq("comment_id", t.commentId);
          if (result === "Failed") report.failed++; else report.retried++;
          if (cls === "setup") { report.setupError = msg; break; }
          if (cls === "retry" && !t.retry && ++consecutive >= 3) { report.stoppedEarly = "three temporary errors in a row"; break; }
          continue;
        }
        consecutive = 0;
        let replyOk = true;
        try { await graph("POST", `${t.commentId}/comments`, { message: t.reply }, token); } catch (re) { replyOk = false; report.replyFailed++; report.replyError = cleanErr(re); }
        await db.from("fb_handled").update({ result: "Sent", public_reply_ok: replyOk, error: null, handled_at: new Date().toISOString() }).eq("comment_id", t.commentId);
        report.sent++;
      }
    }
  } catch (e) { report.errors.push({ step: "comments", error: cleanErr(e) }); }

  // 3. Tell the owner once about anything that needs a person, then record the heartbeat.
  try {
    if (report.setupError) report.alerts.push({ key: `fbsetup:${today}`, why: `The Facebook bot hit a setup error and stopped sending: ${report.setupError}` });
    if (report.failed) {
      const { data: bad } = await db.from("fb_handled").select("comment_id,username,campaign_name,error").eq("result", "Failed").gte("handled_at", new Date(now - 3 * 86400000).toISOString());
      for (const r of bad ?? []) report.alerts.push({ key: `fbfailed:${r.comment_id}`, why: `${r.username || "A commenter"} on ${r.campaign_name} did not get their link (${String(r.error ?? "").slice(0, 100)}). Please send it by hand.` });
    }
    if (!dry && report.alerts.length) {
      const { data: seenRows } = await db.from("ig_alerts").select("alert_key").in("alert_key", report.alerts.map((a: any) => a.key));
      const seen = new Set((seenRows ?? []).map((r: any) => r.alert_key));
      const fresh = report.alerts.filter((a: any) => !seen.has(a.key));
      if (fresh.length) {
        await sendMail(s.owner_email, `Facebook comment bot: ${fresh.length} thing(s) need you`, `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5"><ul>${fresh.map((a: any) => `<li>${esc(a.why)}</li>`).join("")}</ul></div>`);
        await db.from("ig_alerts").upsert(fresh.map((a: any) => ({ alert_key: a.key })), { onConflict: "alert_key", ignoreDuplicates: true });
        report.emailed = true;
      }
    }
  } catch (e) { report.errors.push({ step: "alerts", error: cleanErr(e) }); }

  await beat({ at: new Date().toISOString(), sent: report.sent, failed: report.failed, retried: report.retried, errors: report.errors.length, setupError: report.setupError });
  return json(report);
});
