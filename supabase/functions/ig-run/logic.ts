// Pure helpers for ig-run (no network, no database), so they can be unit tested.
// Run the tests with:  node --experimental-strip-types --test supabase/functions/ig-run/logic.test.mjs

export const MAX_ATTEMPTS = 5;
export const STALE_PENDING_MS = 5 * 60 * 1000;   // a "Pending" claim older than this means a run died mid-send
export const FRESH_POST_DAYS = 3;                  // posts newer than this are checked every run; older ones about every 30 minutes
const RETRY_CODES = new Set([1, 2, 4, 17, 32, 341, 613]);

// keyword matching ignores capitalization, spaces and punctuation ("OHIO STATE" matches OHIOSTATE)
export const norm = (s: string) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

const QUESTION_START = /^\s*(how|what|when|where|why|who|which|is|are|do|does|did|can|could|will|would|should)\b/i;
export const isQuestion = (text: string) => text.includes("?") || QUESTION_START.test(text);
export const keywordMatches = (text: string, keyword: string) => !!norm(keyword) && norm(text).includes(norm(keyword));

// Failed DMs are sorted by cause, so a temporary Instagram hiccup never costs a commenter their link.
//   retry = temporary (network, 429/5xx, codes 1, 2, 4, 17, 32, 341, 613, 80000-80010): try again next run, up to MAX_ATTEMPTS
//   setup = affects every comment (dead token 190/102, wrong endpoint 100/2534039, message access off 200/2534041): stop sending, alert the owner, no attempt used
//   final = anything else (permission errors, closed window): mark Failed
export function classify(msg: string): "retry" | "setup" | "final" {
  const m = msg.match(/\(code (\d+)(?:\/(\d+))?\)/);
  if (m) {
    const code = Number(m[1]), sub = m[2] ? Number(m[2]) : 0;
    if (code === 102 || code === 190 || (code === 100 && sub === 2534039) || (code === 200 && sub === 2534041)) return "setup";   // 200/2534041 = message access switched off in Instagram
    if (RETRY_CODES.has(code) || (code >= 80000 && code <= 80010)) return "retry";
    return "final";
  }
  if (/^HTTP (429|5\d\d)/.test(msg)) return "retry";
  if (/^HTTP \d+/.test(msg)) return "final";
  return /error sending request|connection|network|timed? ?out|dns|fetch failed|tls|reset|eof/i.test(msg) ? "retry" : "final";
}

export const cleanErr = (e: unknown) =>
  (e instanceof Error ? e.message : String(e)).replace(/access_token=[^&\s"]+/g, "access_token=[removed]").slice(0, 400);

// Which campaigns to poll this run. Posts newer than FRESH_POST_DAYS, and any post holding a comment waiting for a retry,
// are checked every run. Older posts are checked once every 30 minutes (the first 5 minutes of each half hour).
export function shouldPoll(campaign: { created_at?: string; post_id: string }, now: number, retryPosts: Set<string>, minuteUtc: number): boolean {
  if (retryPosts.has(campaign.post_id)) return true;
  const created = Date.parse(campaign.created_at ?? "");
  if (!created || now - created < FRESH_POST_DAYS * 86400000) return true;
  return minuteUtc % 30 < 5;
}

// The DM text: campaign message, then the link, then an optional bonus line (for example a "follow us" ask) on its own paragraph.
// Instagram limits a message to 1,000 bytes; if the bonus line would not fit it is left off so the link is never cut.
export function buildDm(message: string, link: string, bonus?: string | null): string {
  const base = `${message ?? ""} ${link ?? ""}`.trim();
  const b = String(bonus ?? "").trim();
  if (!b) return base;
  const full = `${base}\n\n${b}`;
  return new TextEncoder().encode(full).length <= 1000 ? full : base;
}

// Instagram "button template" message: the same text plus a button that opens our profile, so the person is one tap from following.
// Returns null (send plain text instead) when no button is configured or the text is longer than the template allows (640 characters).
export function buildButtonMessage(text: string, url?: string | null, title?: string | null) {
  const u = String(url ?? "").trim(), t = String(title ?? "").trim().slice(0, 20);
  if (!u || !t || text.length > 640) return null;
  return { attachment: { type: "template", payload: { template_type: "button", text, buttons: [{ type: "web_url", url: u, title: t }] } } };
}

// A campaign link that is one plain URL can be shown as a tap-to-open button. Campaigns that list several schools hold
// "Name: url Name: url" text, which is sent as plain text only.
export const singleUrl = (link: string | null | undefined) => {
  const t = String(link ?? "").trim();
  return /^https?:\/\/\S+$/.test(t) ? t : null;
};

// Someone replying just "FOLLOW" (any capitalization or punctuation) asks for our Instagram page.
export const isFollowKeyword = (text: string) => ["follow", "followus", "followme"].includes(norm(text));
export const buildFollowReply = (url: string) => `Thanks for asking! Follow us on Instagram so you never miss a new scholarship: ${url} 💛`;
