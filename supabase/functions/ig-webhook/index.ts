import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildButtonMessage, buildDm, classify, cleanErr, isQuestion as looksLikeQuestion, keywordMatches, norm, singleUrl } from "./logic.ts";

// Real-time comment alerts from Meta. Meta POSTs each new Instagram comment here (comment id, username, text, media id),
// including comments Instagram will not list through GET /{media}/comments (for example comments on an ad post).
// Each one goes through the same rules as ig-run: ig_campaigns row, one link per person per campaign, DM first, then the
// public reply, logged in ig_handled. ig_handled.comment_id is the claim, so ig-run and this function can never double send.
// Meta dashboard: Instagram webhooks > Callback URL = this function, Verify token = ig_settings.webhook_verify_token, subscribe field "comments".

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const PUBLIC_REPLIES = ["Check your DM’s for the link📩", "Our team has sent you the link, check your DM’s📲", "You ask and you shall receive, check your DM’s🙌"];
const ok = (o: unknown = { ok: true }) => new Response(JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

async function validSignature(req: Request, raw: string): Promise<boolean | null> {
  const secret = Deno.env.get("META_APP_SECRET");
  if (!secret) return null;   // cannot check; the comment is then verified against Instagram instead
  const sig = req.headers.get("x-hub-signature-256") ?? "";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const hex = "sha256=" + [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === sig;
}

async function handleComment(s: any, v: any, signed: boolean | null, out: any) {
  const commentId = String(v?.id ?? "");
  const mediaId = String(v?.media?.id ?? "");
  const username = String(v?.from?.username ?? "");
  let text = String(v?.text ?? "");
  let ts = Date.now();
  if (!commentId || v?.parent_id) return;                                  // replies to comments are not keyword comments
  if (String(v?.from?.id ?? "") === String(s.ig_user_id)) return;           // our own comments
  if (username && username.toLowerCase() === String(s.own_username ?? "").toLowerCase()) return;

  // Without a signature check, trust nothing in the payload: confirm the comment exists on Instagram.
  if (signed !== true) {
    try {
      const c = await graph("GET", commentId, { fields: "id,text,username,timestamp,hidden" }, s.page_token);
      if (c.hidden) return;
      text = String(c.text ?? text); ts = Date.parse(c.timestamp) || ts;
      if (!username && c.username) v.from = { ...(v.from ?? {}), username: c.username };
    } catch (e) { out.skippedUnverified = (out.skippedUnverified ?? 0) + 1; out.verifyError = cleanErr(e); return; }
  }
  const user = String(v?.from?.username ?? username);
  if (!user || !text) return;
  if (Date.now() - ts > s.dm_window_days * 86400000) return;

  const today = new Date().toISOString().slice(0, 10);
  const { data: camps } = await db.from("ig_campaigns").select("*").eq("status", "Active");
  const live = (camps ?? []).filter((c: any) => norm(c.keyword) && c.link_to_send && (!c.ends_on || String(c.ends_on) >= today));
  let camp = live.find((c: any) => String(c.post_id) === mediaId && keywordMatches(text, c.keyword));
  let viaKeywordOnly = false;
  if (!camp) {
    // Comment on a post we have no campaign row for (an ad copy of a reel has its own media id): match by keyword alone, newest campaign first.
    camp = live.filter((c: any) => keywordMatches(text, c.keyword)).sort((a: any, b: any) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
    viaKeywordOnly = !!camp;
  }
  const postForLog = camp ? String(camp.post_id) : mediaId;
  const claim = async (row: any) => {
    const { data } = await db.from("ig_handled").upsert(row, { onConflict: "comment_id", ignoreDuplicates: true }).select("comment_id");
    return (data ?? []).length > 0;
  };

  if (!camp || looksLikeQuestion(text)) {
    const known = live.find((c: any) => String(c.post_id) === mediaId);
    if (!known) return;                                                      // unrelated post: ignore
    if (!(await claim({ comment_id: commentId, campaign_name: known.campaign_name, post_id: mediaId, username: user, comment_text: text.slice(0, 60), result: "Skipped", error: "sent to Needs Reply for a person to answer" }))) return;
    await db.from("ig_needs_reply").upsert({ comment_id: commentId, campaign_name: known.campaign_name, post_link: known.post_link, username: user, comment_text: text.slice(0, 1000), commented_at: new Date(ts).toISOString(), type: looksLikeQuestion(text) ? "Question" : "Other" }, { onConflict: "comment_id", ignoreDuplicates: true });
    out.review = (out.review ?? 0) + 1;
    return;
  }

  // One link per person per campaign.
  const { data: prior } = await db.from("ig_handled").select("comment_id").eq("campaign_name", camp.campaign_name).ilike("username", user).in("result", ["Sent", "Pending"]).limit(1);
  if ((prior ?? []).length) {
    if (await claim({ comment_id: commentId, campaign_name: camp.campaign_name, post_id: postForLog, username: user, comment_text: text.slice(0, 60), result: "Skipped", error: "already sent a link on this post" })) out.duplicates = (out.duplicates ?? 0) + 1;
    return;
  }
  if (!(await claim({ comment_id: commentId, campaign_name: camp.campaign_name, post_id: postForLog, username: user, comment_text: text.slice(0, 60), result: "Pending" }))) return;   // ig-run or an earlier delivery has it

  const dm = buildDm(camp.dm_message, camp.link_to_send, s.bonus_line);
  const recipient = JSON.stringify({ comment_id: commentId });
  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const withButton = buildButtonMessage(dm, singleUrl(camp.link_to_send), s.link_button_title || "View scholarship");
      let sent = false;
      if (withButton) { try { await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify(withButton) }, s.page_token); sent = true; } catch { /* plain text below */ } }
      if (!sent) await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify({ text: dm }) }, s.page_token);
      lastErr = "";
      break;
    } catch (e) {
      lastErr = cleanErr(e);
      if (classify(lastErr) !== "retry") break;
      await sleep(1500 * attempt);
    }
  }
  if (lastErr) {
    await db.from("ig_handled").update({ result: "Failed", error: lastErr, attempts: 1, handled_at: new Date().toISOString() }).eq("comment_id", commentId);   // ig-scan emails failed commenters
    out.failed = (out.failed ?? 0) + 1;
    return;
  }
  let replyOk = true;
  try { await graph("POST", `${commentId}/replies`, { message: PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)] }, s.page_token); } catch { replyOk = false; out.replyFailed = (out.replyFailed ?? 0) + 1; }
  await db.from("ig_handled").update({ result: "Sent", public_reply_ok: replyOk, error: viaKeywordOnly ? "matched by keyword (post id not in campaign)" : null, handled_at: new Date().toISOString() }).eq("comment_id", commentId);
  out.sent = (out.sent ?? 0) + 1;
}

Deno.serve(async (req) => {
  const { data: s } = await db.from("ig_settings").select("*").eq("id", 1).single();
  if (!s) return new Response("not configured", { status: 500 });
  const url = new URL(req.url);

  if (req.method === "GET") {   // Meta's one-time check when the callback URL is saved
    if (url.searchParams.get("hub.mode") === "subscribe" && s.webhook_verify_token && url.searchParams.get("hub.verify_token") === s.webhook_verify_token) {
      return new Response(url.searchParams.get("hub.challenge") ?? "", { status: 200 });
    }
    return new Response("forbidden", { status: 403 });
  }
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  const raw = await req.text();
  const signed = await validSignature(req, raw);
  if (signed === false) return new Response("bad signature", { status: 403 });
  let body: any; try { body = JSON.parse(raw); } catch { return ok(); }
  if (!s.enabled || s.mode !== "live" || !s.page_token) return ok({ skipped: "disabled or dry" });

  const out: any = { events: 0, signed };
  try {
    for (const entry of body?.entry ?? []) {
      for (const ch of entry?.changes ?? []) {
        if (ch?.field !== "comments") continue;
        out.events++;
        try { await handleComment(s, ch.value, signed, out); } catch (e) { out.error = cleanErr(e); }
      }
    }
  } finally {
    if (out.events) await db.from("ig_run_log").insert({ job: "webhook", detail: out });
  }
  return ok();   // always 200 so Meta does not retry the same event; failures are in ig_handled / ig_run_log
});
