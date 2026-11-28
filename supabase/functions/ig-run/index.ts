import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Instagram comment-to-DM. Replaces the Activepieces "Instagram Comment-to-DM (master)" flow.
// Every run: read comments on each Active campaign post, DM + publicly reply to keyword commenters,
// and send everything else (questions, off-topic) to ig_needs_reply for a person.
// mode: dry = report only (no sends, no writes), live = send and log.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const QUESTION_START = /^\s*(how|what|when|where|why|who|which|is|are|do|does|did|can|could|will|would|should)\b/i;
// keyword matching ignores capitalization, spaces and punctuation ("OHIO STATE" matches OHIOSTATE)
const norm = (s: string) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
const PUBLIC_REPLIES = [
  "Check your DM’s for the link📩",
  "Our team has sent you the link, check your DM’s📲",
  "You ask and you shall receive, check your DM’s🙌",
];
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

// Failed DMs are sorted by cause, so a temporary Instagram hiccup never costs a commenter their link.
//   retry = temporary (network, 429/5xx, codes 1, 2, 4, 17, 32, 341, 613, 80000-80010): try again next run, up to MAX_ATTEMPTS
//   setup = affects every comment (dead token 190/102, wrong endpoint 100/2534039): stop sending, alert the owner, no attempt used
//   final = anything else (permission errors, closed window): mark Failed
const MAX_ATTEMPTS = 5;
const STALE_PENDING_MS = 5 * 60 * 1000;   // a "Pending" claim older than this means a run died mid-send
const RETRY_CODES = new Set([1, 2, 4, 17, 32, 341, 613]);
function classify(msg: string): "retry" | "setup" | "final" {
  const m = msg.match(/\(code (\d+)(?:\/(\d+))?\)/);
  if (m) {
    const code = Number(m[1]), sub = m[2] ? Number(m[2]) : 0;
    if (code === 102 || code === 190 || (code === 100 && sub === 2534039)) return "setup";
    if (RETRY_CODES.has(code) || (code >= 80000 && code <= 80010)) return "retry";
    return "final";
  }
  if (/^HTTP (429|5\d\d)/.test(msg)) return "retry";
  if (/^HTTP \d+/.test(msg)) return "final";
  return /error sending request|connection|network|timed? ?out|dns|fetch failed|tls|reset|eof/i.test(msg) ? "retry" : "final";
}
const cleanErr = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/access_token=[^&\s"]+/g, "access_token=[removed]").slice(0, 400);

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

async function fetchAll(table: string, cols: string, build: (q: any) => any) {
  const rows: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(db.from(table).select(cols)).range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return rows;
}

Deno.serve(async (req) => {
  const { data: s } = await db.from("ig_settings").select("*").eq("id", 1).single();
  if (!s || req.headers.get("x-cron-secret") !== s.cron_secret) return new Response("forbidden", { status: 403 });
  if (!s.enabled) return json({ skipped: "disabled" });
  if (!s.page_token) return json({ error: "ig_settings.page_token is empty" }, 500);
  const live = s.mode === "live";
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);

  const { data: camps } = await db.from("ig_campaigns").select("*").eq("status", "Active");
  const active = (camps ?? []).filter((c: any) => norm(c.keyword) && c.post_id && c.link_to_send && (!c.ends_on || String(c.ends_on) >= today));
  const byPost = new Map<string, any[]>();
  for (const c of active) byPost.set(c.post_id, [...(byPost.get(c.post_id) ?? []), c]);

  // One link per person per post, however many campaigns or keywords share that post.
  const sentRows = byPost.size
    ? await fetchAll("ig_handled", "post_id,username", (q) => q.eq("result", "Sent").in("post_id", [...byPost.keys()]))
    : [];
  const sentKeys = new Set(sentRows.map((r: any) => `${r.post_id}|${String(r.username ?? "").toLowerCase()}`));

  const todoAll: any[] = [];
  const reviewAll: any[] = [];
  const errors: any[] = [];
  const batchKeys = new Set<string>();
  const expired: string[] = [];   // retry candidates that passed Instagram's 7-day private reply window
  // Heartbeat: written on every live run, even an idle one, so ig-scan can tell if this job has stopped.
  const beat = async (detail: unknown) => { await db.from("ig_settings").update({ last_run_at: new Date().toISOString(), last_run_detail: detail }).eq("id", 1); };

  for (const [postId, group] of byPost) {
    let comments: any[] = [];
    let after: string | undefined;
    try {
      for (let page = 0; page < 5; page++) {
        const out = await graph("GET", `${postId}/comments`, { fields: "id,text,username,timestamp,hidden", limit: "100", ...(after ? { after } : {}) }, s.page_token);
        comments = comments.concat(out.data ?? []);
        after = out.paging?.next ? out.paging?.cursors?.after : undefined;
        if (!after) break;
      }
    } catch (e) {
      errors.push({ post: postId, campaign: group[0].campaign_name, error: e instanceof Error ? e.message : String(e) });
      continue;
    }
    const ids = comments.map((c) => String(c.id));
    const handled = new Set<string>();
    const retryRows = new Map<string, any>();   // comments to try again: Retry rows, and Pending rows left behind by a crashed run
    for (let i = 0; i < ids.length; i += 100) {
      const { data } = await db.from("ig_handled").select("comment_id,result,attempts,handled_at").in("comment_id", ids.slice(i, i + 100));
      for (const r of data ?? []) {
        const again = (r.result === "Retry" && (r.attempts ?? 0) < MAX_ATTEMPTS) || (r.result === "Pending" && now - Date.parse(r.handled_at) > STALE_PENDING_MS);
        if (again) retryRows.set(String(r.comment_id), r); else handled.add(r.comment_id);
      }
    }
    comments.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
    for (const cm of comments) {
      if (!cm?.id || handled.has(String(cm.id)) || cm.hidden) continue;
      const username = String(cm.username ?? "");
      if (!username || username.toLowerCase() === s.own_username) continue;
      const text = String(cm.text ?? "");
      const ts = Date.parse(cm.timestamp);
      if (!ts) continue;
      const matched = group.find((c) => norm(text).includes(norm(c.keyword)));
      const isQuestion = text.includes("?") || QUESTION_START.test(text);

      if (matched && !isQuestion) {
        const prior = retryRows.get(String(cm.id));
        if (now - ts > s.dm_window_days * 86400000) {              // too old for a private reply
          if (prior) expired.push(String(cm.id));
          continue;
        }
        const key = `${postId}|${username.toLowerCase()}`;
        if (sentKeys.has(key) || batchKeys.has(key)) {
          todoAll.push({ dup: true, retry: !!prior, commentId: String(cm.id), username, text, ts, campaign: matched.campaign_name, postId });
          continue;
        }
        batchKeys.add(key);
        todoAll.push({
          retry: !!prior, attempts: prior?.attempts ?? 0,
          commentId: String(cm.id), username, text, ts, campaign: matched.campaign_name, postId,
          dm: `${matched.dm_message} ${matched.link_to_send}`.trim(),
          reply: PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)],
        });
      } else {
        if (now - ts > s.review_window_days * 86400000) continue;
        const c = matched ?? group[0];
        reviewAll.push({ commentId: String(cm.id), username, text, ts, campaign: c.campaign_name, postId, postLink: c.post_link, type: isQuestion ? "Question" : "Other" });
      }
    }
  }

  if (byPost.size > 0 && errors.length >= byPost.size) {
    const detail = { error: "Instagram rejected every comment read", first: errors[0] };
    await db.from("ig_run_log").insert({ job: "run", detail });
    if (live) await beat({ ...detail, setupError: String(detail.first?.error ?? "").includes("(code 190") || String(detail.first?.error ?? "").includes("(code 102") ? detail.first.error : undefined });
    return json(detail, 502);   // a green run must mean a real check
  }

  todoAll.sort((a, b) => a.ts - b.ts);
  reviewAll.sort((a, b) => a.ts - b.ts);
  const dups = todoAll.filter((t) => t.dup);
  // New commenters go first, retries after them, so a comment Instagram keeps rejecting can never hold up fresh ones.
  const todo = [...todoAll.filter((t) => !t.dup && !t.retry), ...todoAll.filter((t) => !t.dup && t.retry)].slice(0, s.max_dms_per_run);
  const review = reviewAll.slice(0, s.max_review_per_run);

  if (!live) {
    return json({
      mode: "dry", activePosts: byPost.size, errors,
      wouldDm: todo.map((t) => ({ user: t.username, text: t.text.slice(0, 30), campaign: t.campaign })),
      wouldSkipDuplicates: dups.length,
      wouldReview: review.map((r) => ({ user: r.username, text: r.text.slice(0, 50), type: r.type, campaign: r.campaign })),
    });
  }

  const out: any = { sent: 0, failed: 0, retried: 0, replyFailed: 0, review: 0, duplicates: 0, errors };
  const claim = async (row: any) => {
    const { data } = await db.from("ig_handled").upsert(row, { onConflict: "comment_id", ignoreDuplicates: true }).select("comment_id");
    return (data ?? []).length > 0;   // false = another run already has this comment
  };
  // A retry row already exists, so claim it with a conditional update instead: only while it is still Retry, or Pending and stale.
  const claimRetry = async (commentId: string) => {
    const cutoff = new Date(Date.now() - STALE_PENDING_MS).toISOString();
    const { data } = await db.from("ig_handled").update({ result: "Pending", handled_at: new Date().toISOString() })
      .eq("comment_id", commentId).or(`result.eq.Retry,and(result.eq.Pending,handled_at.lt.${cutoff})`).select("comment_id");
    return (data ?? []).length > 0;
  };

  for (const id of expired) {
    await db.from("ig_handled").update({ result: "Failed", error: "private reply window has passed (7 days)" }).eq("comment_id", id);
    out.failed++;
  }
  for (const t of dups) {
    if (t.retry) {
      await db.from("ig_handled").update({ result: "Skipped", error: "already sent a link on this post" }).eq("comment_id", t.commentId).in("result", ["Retry", "Pending"]);
      out.duplicates++;
    } else if (await claim({ comment_id: t.commentId, campaign_name: t.campaign, post_id: t.postId, username: t.username, comment_text: t.text.slice(0, 60), result: "Skipped", error: "already sent a link on this post" })) out.duplicates++;
  }
  let consecutiveRetryFails = 0;
  for (const t of todo) {
    const claimed = t.retry
      ? await claimRetry(t.commentId)
      : await claim({ comment_id: t.commentId, campaign_name: t.campaign, post_id: t.postId, username: t.username, comment_text: t.text.slice(0, 60), result: "Pending" });
    if (!claimed) continue;
    try {
      await graph("POST", `${s.page_id}/messages`, { recipient: JSON.stringify({ comment_id: t.commentId }), message: JSON.stringify({ text: t.dm }) }, s.page_token);
    } catch (e) {
      const msg = cleanErr(e);
      const cls = classify(msg);
      const attempts = (t.attempts ?? 0) + (cls === "retry" ? 1 : 0);
      const result = cls === "final" || (cls === "retry" && attempts >= MAX_ATTEMPTS) ? "Failed" : "Retry";
      await db.from("ig_handled").update({ result, attempts, error: msg, handled_at: new Date().toISOString() }).eq("comment_id", t.commentId);
      if (result === "Failed") out.failed++; else out.retried++;
      if (cls === "setup") { out.setupError = msg; break; }                        // affects every comment: stop and let ig-scan alert the owner
      // Only fresh comments count toward the outage check; a retry that fails again is just that one comment.
      if (cls === "retry" && !t.retry && ++consecutiveRetryFails >= 3) { out.stoppedEarly = "three temporary errors in a row"; break; }
      continue;
    }
    consecutiveRetryFails = 0;
    let replyOk = true;
    try { await graph("POST", `${t.commentId}/replies`, { message: t.reply }, s.page_token); } catch { replyOk = false; out.replyFailed++; }
    await db.from("ig_handled").update({ result: "Sent", public_reply_ok: replyOk, error: null, handled_at: new Date().toISOString() }).eq("comment_id", t.commentId);
    out.sent++;
  }
  for (const r of review) {
    if (!(await claim({ comment_id: r.commentId, campaign_name: r.campaign, post_id: r.postId, username: r.username, comment_text: r.text.slice(0, 60), result: "Skipped", error: "sent to Needs Reply for a person to answer" }))) continue;
    await db.from("ig_needs_reply").upsert({
      comment_id: r.commentId, campaign_name: r.campaign, post_link: r.postLink, username: r.username,
      comment_text: r.text.slice(0, 1000), commented_at: new Date(r.ts).toISOString(), type: r.type,
    }, { onConflict: "comment_id", ignoreDuplicates: true });
    out.review++;
  }

  if (out.sent || out.failed || out.retried || out.review || out.duplicates || errors.length || out.setupError) await db.from("ig_run_log").insert({ job: "run", detail: out });
  await beat({ at: new Date().toISOString(), activePosts: byPost.size, ...out });
  return json({ activePosts: byPost.size, ...out });
});
