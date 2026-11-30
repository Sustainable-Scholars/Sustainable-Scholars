import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { MAX_ATTEMPTS, STALE_PENDING_MS, buildButtonMessage, buildDm, buildFollowReply, classify, cleanErr, isFollowKeyword, isQuestion as looksLikeQuestion, keywordMatches, norm, shouldPoll, singleUrl } from "./logic.ts";

// Instagram comment-to-DM. Replaces the Activepieces "Instagram Comment-to-DM (master)" flow.
// Every run: read comments on each Active campaign post, DM + publicly reply to keyword commenters,
// and send everything else (questions, off-topic) to ig_needs_reply for a person.
// mode: dry = report only (no sends, no writes), live = send and log.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const PUBLIC_REPLIES = [
  "Check your DM’s for the link📩",
  "Our team has sent you the link, check your DM’s📲",
  "You ask and you shall receive, check your DM’s🙌",
];
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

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

// Someone who replies FOLLOW to our DM gets our Instagram page. Only that one keyword is acted on: no other message text is
// stored, and nobody is messaged unless they wrote to us first (this also keeps it inside Instagram's 24-hour reply window).
async function handleFollowKeyword(s: any): Promise<number> {
  if (!s.follow_button_url) return 0;
  const since = Date.now() - 30 * 60000;
  const convs = await graph("GET", `${s.page_id}/conversations`, { platform: "instagram", limit: "25", fields: "id,updated_time,participants" }, s.page_token);
  let sent = 0;
  for (const c of convs.data ?? []) {
    if (Date.parse(c.updated_time) < since) continue;
    const user = (c.participants?.data ?? []).find((p: any) => String(p.id) !== String(s.ig_user_id));
    if (!user) continue;
    const m = await graph("GET", c.id, { fields: "messages.limit(3){id,created_time,from,message}" }, s.page_token);
    for (const msg of m.messages?.data ?? []) {
      if (String(msg.from?.id) === String(s.ig_user_id)) continue;
      if (Date.now() - Date.parse(msg.created_time) > 23 * 3600000) continue;
      if (!isFollowKeyword(String(msg.message ?? ""))) continue;
      const { data } = await db.from("ig_dm_replies").upsert({ message_id: msg.id, igsid: user.id, keyword: "FOLLOW" }, { onConflict: "message_id", ignoreDuplicates: true }).select("message_id");
      if (!(data ?? []).length) continue;   // already answered
      const text = buildFollowReply(s.follow_button_url);
      const recipient = JSON.stringify({ id: user.id });
      try {
        const withButton = buildButtonMessage(text, s.follow_button_url, s.follow_button_title || "Follow us");
        let ok = false;
        if (withButton) { try { await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify(withButton) }, s.page_token); ok = true; } catch { /* fall back to plain text */ } }
        if (!ok) await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify({ text }) }, s.page_token);
        await db.from("ig_dm_replies").update({ result: "Sent" }).eq("message_id", msg.id);
        sent++;
      } catch (e) {
        await db.from("ig_dm_replies").update({ result: "Failed", error: cleanErr(e) }).eq("message_id", msg.id);
      }
    }
  }
  return sent;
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
  // Posts holding a comment that is waiting for a retry are always checked; old posts are only checked about every 30 minutes.
  const { data: retryPostRows } = await db.from("ig_handled").select("post_id").in("result", ["Retry", "Pending"]);
  const retryPosts = new Set((retryPostRows ?? []).map((r: any) => String(r.post_id)));
  const minuteUtc = new Date(now).getUTCMinutes();
  const active = (camps ?? []).filter((c: any) => norm(c.keyword) && c.post_id && c.link_to_send && (!c.ends_on || String(c.ends_on) >= today) && shouldPoll(c, now, retryPosts, minuteUtc));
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
      const matched = group.find((c) => keywordMatches(text, c.keyword));
      const isQuestion = looksLikeQuestion(text);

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
          dm: buildDm(matched.dm_message, matched.link_to_send, s.bonus_line),
          link: matched.link_to_send,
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
      // Try the message with an open-the-scholarship button first. If Instagram refuses the button for any reason, send the same text plain,
      // so a button problem can never cost a commenter their link.
      const recipient = JSON.stringify({ comment_id: t.commentId });
      // The button opens the scholarship page (the point of the message). Following is offered by keyword, not by button.
      const withButton = buildButtonMessage(t.dm, singleUrl(t.link), s.link_button_title || "View scholarship");
      let sentWithButton = false;
      if (withButton) {
        try {
          await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify(withButton) }, s.page_token);
          sentWithButton = true;
        } catch (be) {
          out.buttonFallbacks = (out.buttonFallbacks ?? 0) + 1;
          out.buttonError = cleanErr(be);
        }
      }
      if (!sentWithButton) await graph("POST", `${s.page_id}/messages`, { recipient, message: JSON.stringify({ text: t.dm }) }, s.page_token);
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

  try { out.followReplies = await handleFollowKeyword(s); } catch (e) { errors.push({ step: "follow keyword", error: cleanErr(e) }); }

  if (out.sent || out.failed || out.retried || out.review || out.duplicates || errors.length || out.setupError || out.buttonFallbacks || out.followReplies) await db.from("ig_run_log").insert({ job: "run", detail: out });
  await beat({ at: new Date().toISOString(), activePosts: byPost.size, ...out });
  return json({ activePosts: byPost.size, ...out });
});
