// Helpers copied from ig-run/logic.ts (only what ig-webhook uses).

export const MAX_ATTEMPTS = 5;
export const STALE_PENDING_MS = 5 * 60 * 1000;   // a "Pending" claim older than this means a run died mid-send
export const FRESH_POST_DAYS = 3;                  // posts newer than this are checked every run; older ones about every 30 minutes
const RETRY_CODES = new Set([1, 2, 4, 17, 32, 341, 613]);

export const norm = (s: string) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

const QUESTION_START = /^\s*(how|what|when|where|why|who|which|is|are|do|does|did|can|could|will|would|should)\b/i;
export const isQuestion = (text: string) => text.includes("?") || QUESTION_START.test(text);
export const keywordMatches = (text: string, keyword: string) => !!norm(keyword) && norm(text).includes(norm(keyword));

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
export function buildDm(message: string, link: string, bonus?: string | null): string {
  const base = `${message ?? ""} ${link ?? ""}`.trim();
  const b = String(bonus ?? "").trim();
  if (!b) return base;
  const full = `${base}\n\n${b}`;
  return new TextEncoder().encode(full).length <= 1000 ? full : base;
}

export function buildButtonMessage(text: string, url?: string | null, title?: string | null) {
  const u = String(url ?? "").trim(), t = String(title ?? "").trim().slice(0, 20);
  if (!u || !t || text.length > 640) return null;
  return { attachment: { type: "template", payload: { template_type: "button", text, buttons: [{ type: "web_url", url: u, title: t }] } } };
}

export const singleUrl = (link: string | null | undefined) => {
  const t = String(link ?? "").trim();
  return /^https?:\/\/\S+$/.test(t) ? t : null;
};

export const isFollowKeyword = (text: string) => ["follow", "followus", "followme"].includes(norm(text));
export const buildFollowReply = (url: string) => `Thanks for asking! Follow us on Instagram so you never miss a new scholarship: ${url} 💛`;
