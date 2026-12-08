import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Success Circle nurture sequence: 5 emails over 7 days after the matchmaking (Day 0) email.
// Called every 10 minutes by pg_cron (x-cron-secret header). Copy lives in .claude/skills/success-circle-nurture-sequence/SKILL.md.
// mode: dry = writes nothing, reports who would be sent | live = sends from info@ to the student or parent.
// Body {"test_all": true} sends every email variant to the owner only (safe in any mode). Add "only_step": N to send just email N.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const APP_ID = Deno.env.get("BASE44_APP_ID") ?? "69d8c767f023bd93d843becd";
const B44_KEY = Deno.env.get("BASE44_API_KEY");
const MS_TENANT = Deno.env.get("MS_TENANT_ID");
const MS_CLIENT = Deno.env.get("MS_CLIENT_ID");
const MS_SECRET = Deno.env.get("MS_CLIENT_SECRET");
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SITE = "https://sustainable-scholars.org";
const BOOK_URL = `${SITE}/book-call`;
const LOGO_URL = `${SB_URL}/storage/v1/object/public/public-assets/Generated_chart__sustainable_scholars_final.png.png`;
const ADDRESS = "Sustainable Scholars LLC, 2807 N Parham Rd, Ste 320 #7106, Henrico, VA 23294";
const OFFSETS = [0, 1, 2, 4, 6, 7]; // days after Day 0 for emails 1..5 (index = step)

const esc = (t: string) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

async function b44List(entity: string, q: object, max = 2000): Promise<any[]> {
  const out: any[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 30 && out.length < max; page++) {
    const url = `https://app.base44.com/api/apps/${APP_ID}/entities/${entity}/v2/list?q=${encodeURIComponent(JSON.stringify(q))}&limit=100` + (cursor ? `&cursor=${encodeURIComponent(cursor)}` : "");
    const res = await fetch(url, { headers: { Authorization: `Bearer ${B44_KEY}` } });
    if (!res.ok) throw new Error(`Base44 ${entity} ${res.status}`);
    const body = await res.json();
    out.push(...(body.items ?? body.data ?? body.entities ?? []));
    cursor = body.next_cursor ?? body.nextCursor ?? null;
    if (!cursor) break;
  }
  return out;
}

// ---------- Email copy ----------
type Ctx = { first: string; role: "student" | "parent"; track: "circle" | "general"; pick: any | null; token: string };

const fmtDate = (d: string) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
};
function pickBits(pick: any | null) {
  if (!pick) return { name: "your #1 pick", inst: "", amount: "a real option worth a look", deadline: "Check its page for the current deadline.", url: SITE };
  const a = String(pick.award_amount ?? "");
  const future = pick.deadline && Date.parse(pick.deadline) > Date.now();
  return {
    name: pick.name, inst: pick.institution ?? "",
    amount: /^Up to/i.test(a) ? `worth ${a.charAt(0).toLowerCase()}${a.slice(1)}` : "a real option worth a look",
    deadline: future ? `The deadline is ${fmtDate(pick.deadline)}.` : "Check its page for the current deadline.",
    url: pick.site_url ?? SITE,
  };
}

const P = (t: string) => `<p style="margin:0 0 14px">${t}</p>`;
const UL = (items: string[]) => `<ul style="margin:0 0 14px 20px;padding:0">${items.map((i) => `<li style="margin:0 0 6px">${i}</li>`).join("")}</ul>`;
const OL = (items: string[]) => `<ol style="margin:0 0 14px 20px;padding:0">${items.map((i) => `<li style="margin:0 0 6px">${i}</li>`).join("")}</ol>`;
const BTN = (label: string, url = BOOK_URL) => `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:18px 0"><tr><td bgcolor="#1fcf5f" style="background:#1fcf5f;border-radius:6px"><a href="${url}" style="display:inline-block;padding:13px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#0b1b10;text-decoration:none">${esc(label)}</a></td></tr></table>`;
const QUOTE = (t: string) => `<blockquote style="margin:24px 0;padding:14px 18px;border-left:3px solid #c4a266;background:#faf7f0;font-style:italic">${t}</blockquote>`;

const STORY = (role: "student" | "parent") =>
  P(`<b>Trinity’s Testimony:</b> As a first-generation high school student from Washington, D.C., she always dreamed of making it out of the city to pursue her dream of becoming a Veterinary Specialist. She reached out to Sustainable Scholars and got connected with our team to walk her through the process of landing her first college offer.`) +
  P(`After 8 weeks of our one-on-one coaching and training sessions, she’s secured <b style="color:#b03a2e">2 full ride offers</b> to pre-vet programs that aligned with her goals of graduating debt free! Here is how she describes the program:`) +
  QUOTE(`“My favorite memory would be receiving my own tracker and college plan because for me I was losing track of everything and didn’t really have the time to research colleges/universities.”`) +
  (role === "student"
    ? P(`The best part is this success story could be <b>YOU</b>! If you are ready to filter through the clutter of scholarships to find the path to securing your debt free degree, click the link below to book your call with our team:`)
    : P(`The best part is this success story could be <b>your student’s</b>! If you are ready to find the path to securing your family’s debt free degree, click the link below to book a call with our team:`));

const NAME = (a: string, b: string) => `<td valign="top" style="white-space:nowrap;padding:8px"><b>${a}<br />${b}</b></td>`;
const TIERS = `<table role="presentation" cellspacing="0" cellpadding="8" border="1" style="border-collapse:collapse;border:1px solid #d8d2c4;margin:0 0 16px;font-size:10.5pt;width:100%">
<tr style="background:#f3efe4"><th align="left" width="120" style="white-space:nowrap">Option</th><th align="left" width="34%">What you get</th><th align="left" width="22%" style="white-space:nowrap">Choose this if</th><th align="left" width="30%">You probably don\u2019t need this if</th></tr>
<tr>${NAME("The Funded", "Scholar")}<td valign="top">A list of merit scholarships you can already win, a deadline tracker set up for you, and a monthly planning meeting.</td><td valign="top">You can do the applying yourself and want a clear list and plan.</td><td valign="top">You still need help choosing colleges or writing essays.</td></tr>
<tr>${NAME("The Accepted", "Scholar")}<td valign="top">Everything in the Funded Scholar, plus a merit-based college list, essay coaching, scholarship stacking sessions and bi-weekly coaching.</td><td valign="top">You want the college choice and the money handled together.</td><td valign="top">Your college list and essays are already finished.</td></tr>
<tr>${NAME("The Career-Ready", "Scholar")}<td valign="top">Everything in the Funded Scholar and Accepted Scholar, plus outreach to university admissions offices, network-building sessions, a 4-year plan with internship roadmaps.</td><td valign="top">You see college as a launch into a career, not only a way in.</td><td valign="top">You mainly need help paying for the first year.</td></tr></table>`;
const PRICES = P(`<b>Pricing:</b>`) + UL([`<b>The Funded Scholar:</b> $297`, `<b>The Accepted Scholar:</b> $897`, `<b>The Career-Ready Scholar:</b> $1,497`]);
const GUAR = (role: "student" | "parent") => P(`<b>Our guarantee:</b> a 10x return in scholarships secured for ${role === "student" ? "you" : "your student"}, or we will refund you all of your money.`) + P(`<i>Terms apply, including session attendance and school application requirements. They are put in writing before you sign anything.</i>`);

function build(step: number, c: Ctx): { subject: string; body: string } {
  const f = esc(c.first);
  const pb = pickBits(c.pick);
  const pickLine = `<a href="${pb.url}" style="color:#1c2d4a">${esc(pb.name)}</a>${pb.inst ? ` at ${esc(pb.inst)}` : ""}`;
  const under18 = P(`<i>Students under 18 need a parent or guardian’s approval before signing any agreement with us.</i>`);
  const free1 = `Your first one-on-one with us is free.`;
  const B = BTN("BOOK CALL"); // every email ends with the green Book Call button

  if (c.role === "student") {
    switch (step) {
      case 1: return { subject: `${c.first}, did you see your #1 pick?`, body:
        P(`Hi ${f},`) + P(`If the price tag vanished tomorrow, which college would you pick?`) +
        P(`We started Sustainable Scholars to connect high-achieving students with academic and leadership scholarships that make college graduation possible!`) +
        P(`Our goal this year is to <b>eliminate $1 million</b> in student debt with the Sustainable System.`) +
        P(`Reviewing your top 3 sheet is the first step. ${pickLine} is ${pb.amount}. ${pb.deadline}`) +
        P(`If you would like to be a part of this $1 million journey to lock in your debt free degree, click the link below to book your first call with our team!`) + B };
      case 2: return { subject: `Meet Trinity: 2 full ride offers after 8 weeks`, body:
        P(`Hi ${f},`) + P(`We know landing a scholarship for college may seem overwhelming, so we thought it would be best to share a testimony from one of our current participants.`) + STORY("student") + B };
      case 3: return { subject: `What we will tell you if the numbers do not work`, body:
        P(`Hi ${f},`) + P(`Here at Sustainable Scholars, at our core we value how we A.C.T. as we guide you through your scholarship journey.`) +
        P(`But we aren’t talking about Hollywood acting, we are talking about:`) +
        UL([`<b>Authenticity:</b> we work with you directly to highlight the best parts of your unique identity`, `<b>Communication:</b> we empower you to clearly communicate your dreams and aspirations`, `<b>Technique:</b> we share the tools and winning strategies that unlock new ways of thinking`]) +
        P(`Now it’s your turn! If you are ready to A.C.T. with intentionality and take the next step to securing your debt-free degree, then click the link below to schedule your first meeting!`) + B };
      case 4:
        if (c.track === "general") return { subject: `What we can do for you, and what we cannot`, body:
          P(`Hi ${f},`) + P(`We want to be straight with you.`) +
          P(`Our paid advising options are built for students with a certain profile, and based on what you told us, they are probably not the right fit for you right now. We would rather say that than sell you something that will not move the needle.`) +
          P(`Here is what we can do for free:`) +
          UL([`You already have your top 3. Open each one and check the requirements and deadlines.`, `Search our database of more than 10,000 scholarships at <a href="${SITE}/all-scholarships" style="color:#1c2d4a">sustainable-scholars.org</a> and save the ones that fit.`, `Book a free one-on-one. We will tell you honestly what to focus on next, even if that doesn’t require payment.`]) + B };
        return { subject: `How much help do you actually want?`, body:
          P(`Hi ${f},`) + P(`Some students only need a clear list and a plan, and can do the work themselves. Others want someone beside them for every school, scholarship and deadline. Those are different needs and should not cost the same.`) +
          P(`The Success Circle has three paid advisory options, plus access to the Sustainable Scholars platform:`) + TIERS + PRICES + GUAR("student") +
          P(`Terms are covered on your call and put in writing before you sign anything. ${free1} If someone else is helping pay, forward them this email.`) + under18 + B };
      default: return { subject: `Your next step, ${c.first}`, body:
        P(`Hi ${f},`) + P(`You have already done step one: you told us where you are starting. Here is how we use it.`) +
        OL([`<b>We talk with you.</b> In our first one-on-one we cover your goals, your timeline, and your biggest college funding question. ${free1} A parent or guardian is welcome.`, `<b>We research what fits.</b> If we work together, we look at university scholarship programs, eligibility, and deadlines, within the package you choose.`, `<b>We plan past the acceptance letter.</b> The Sustainable System connects your funding decisions to a four-year roadmap: staying on track academically, building your network, working through setbacks, and preparing for what comes after graduation.`]) +
        P(`Bring the one question you most want answered. You do not need to have the rest figured out.`) + under18 + B };
    }
  }

  // parent
  switch (step) {
    case 1: return { subject: `What would make your student's first choice affordable?`, body:
      P(`Hello ${f},`) + P(`Your student is working to get into college, and you are working out <b><i>how to pay for it</i></b>.`) +
      P(`Figuring out how to pay for college shouldn’t be another full-time job!`) +
      P(`With Sustainable Scholars on your side we will connect your high-achieving students with academic and leadership scholarships that align with your mission of sending them to college without student debt!`) +
      P(`Our goal is to eliminate $1 million in student debt one student at a time.`) +
      P(`So now it’s your turn, are you ready to secure your debt-free degree?`) + B };
    case 2: return { subject: `How one student landed 2 full ride offers`, body:
      P(`Hello ${f},`) + P(`We know landing a scholarship for your child may seem overwhelming, so we thought it would be best to share a testimony from one of our current participants.`) + STORY("parent") + B };
    case 3: return { subject: `What we tell you when the funding is not there yet`, body:
      P(`Hello ${f},`) + P(`Here at Sustainable Scholars, at our core we value how we A.C.T. as we guide your student through their scholarship journey.`) +
      P(`But we aren’t talking about Hollywood acting, we are talking about:`) +
      UL([`<b>Authenticity:</b> we work with your student to highlight the best parts of their unique identity`, `<b>Communication:</b> we empower your student to clearly communicate their dreams and aspirations`, `<b>Technique:</b> we share the tools and winning strategies that unlock new ways of thinking`]) +
      P(`Now it’s your turn! If you are ready to A.C.T. with intentionality and take the next step to securing your family’s debt-free degree, then click the link below to schedule your first meeting!`) + B };
    case 4:
      if (c.track === "general") return { subject: `What we can do for your family, and what we cannot`, body:
        P(`Hello ${f},`) + P(`We want to be transparent.`) +
        P(`Our paid advising options are built for students with a certain profile, and based on your student’s answers they are probably not the right fit right now.`) +
        P(`We would rather tell you that than take your money.`) +
        P(`What we can do for free:`) +
        UL([`Your student already has a top 3 list with requirements and deadlines.`, `Our database of more than 10,000 scholarships is searchable at <a href="${SITE}/all-scholarships" style="color:#1c2d4a">sustainable-scholars.org</a>.`, `A free one-on-one where we tell you honestly what to focus on next.`]) + B };
      return { subject: `What are families paying for in the Success Circle?`, body:
        P(`Hello ${f},`) + P(`Before paying for scholarship advising, you should be able to answer three questions:`) +
        OL([`What will the team handle?`, `What will your student handle?`, `What is the value that we get from this decision?`]) +
        P(`Here’s the Breakdown:`) + TIERS + PRICES + GUAR("parent") +
        P(`Exact terms, including how long platform access lasts, are covered on a call and put in writing before anything is signed. ${free1}`) +
        STORY("parent") + under18 + B };
    default: return { subject: `Bring your student and one funding question`, body:
      P(`Hello ${f},`) + P(`The Matchmaking Forum gives us a starting point.`) +
      P(`The one-on-one tells us what your student wants and what your family needs to know before deciding how much support makes sense.`) +
      P(`We would like your student on the call, so we hear their priorities directly.`) +
      P(`Your first one-on-one with us is free, so what\u2019s holding you back from securing your debt free degree?`) + B +
      P(`P.S. Bring the question that would make your next college decision easier!`) + under18 };
  }
}

function wrap(body: string, token: string) {
  const unsub = `${SB_URL}/functions/v1/ns-unsub?t=${token}`;
  return `<div style="font-family:Georgia,'Times New Roman',serif;font-size:11pt;color:#000;line-height:1.5;max-width:640px">${body}
<p style="margin:0 0 6px">Best regards,</p>
<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0"><tr><td style="vertical-align:middle;padding-right:14px"><img src="${LOGO_URL}" width="90" alt="Sustainable Scholars" style="display:block;border:0;width:90px;height:auto" /></td><td style="vertical-align:middle;font-family:Georgia,'Times New Roman',serif;font-size:11pt;line-height:1.4"><b>Cameron Cary</b><br />Sustainable Scholars Founder<br /><a href="${SITE}" style="color:#1c2d4a">sustainable-scholars.org</a></td></tr></table>
<hr style="border:none;border-top:1px solid #ddd;margin:22px 0 10px" />
<p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:9pt;color:#666">${esc(ADDRESS)}<br />You are receiving this because you completed our Matchmaking Form. A debt-free degree is our goal, not a guarantee.</p>
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#eeeeee" style="background:#eeeeee;border-radius:4px"><a href="${unsub}" style="display:inline-block;padding:7px 16px;font-family:Arial,Helvetica,sans-serif;font-size:9pt;color:#444;text-decoration:none">Unsubscribe</a></td></tr></table></div>`;
}

// ---------- Microsoft Graph (same app-only sender as matchmaking) ----------
async function sendMail(from: string, to: string, subject: string, html: string) {
  const tokenRes = await fetch(`https://login.microsoftonline.com/${MS_TENANT}/oauth2/v2.0/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: MS_CLIENT!, client_secret: MS_SECRET!, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
  });
  const tok = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tok.access_token) throw new Error(`Microsoft token ${tokenRes.status}`);
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
    method: "POST", headers: { Authorization: `Bearer ${tok.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: { subject, body: { contentType: "HTML", content: html }, toRecipients: [{ emailAddress: { address: to } }] }, saveToSentItems: true }),
  });
  if (res.status !== 202) throw new Error(`Graph sendMail ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

// ---------- Approval gate ----------
// An email variant is only sent if ns_approvals holds a row whose copy_hash matches the CURRENT wording.
// Changing any copy changes the hash, so the variant is held back until the owner approves it again.
const variantKey = (role: string, track: string, step: number) => `${role}/${step === 4 ? track : "circle"}/${step}`;
async function copyHash(role: "student" | "parent", track: "circle" | "general", step: number) {
  const m = build(step, { first: "Sample", role, track, pick: null, token: "t" });
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${m.subject}\n${m.body}`));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const ALL_VARIANTS: Array<[number, "student" | "parent", "circle" | "general"]> = [];
for (const role of ["student", "parent"] as const) for (let st = 1; st <= 5; st++) ALL_VARIANTS.push([st, role, "circle"]);
ALL_VARIANTS.push([4, "student", "general"], [4, "parent", "general"]);

const etHour = () => Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "America/New_York" }).format(new Date())) % 24;

Deno.serve(async (req) => {
  const { data: s } = await db.from("ns_settings").select("*").eq("id", 1).single();
  if (!s || req.headers.get("x-cron-secret") !== s.cron_secret) return new Response("forbidden", { status: 403 });
  if (!s.enabled) return new Response(JSON.stringify({ skipped: "disabled" }));
  const body = await req.json().catch(() => ({}));

  // Approval admin: {"approvals": true} lists status; {"approve_all_current": true} approves the wording as it is now deployed;
  // {"approve": ["student/circle/4"]} approves only those; {"revoke": ["student/circle/4"]} withdraws approval.
  if (body.approvals || body.approve_all_current || body.approve || body.revoke) {
    const keys = (body.approve_all_current ? ALL_VARIANTS.map(([st, r, t]) => variantKey(r, t, st)) : (body.approve ?? [])) as string[];
    for (const [st, role, track] of ALL_VARIANTS) {
      const k = variantKey(role, track, st);
      if (keys.includes(k)) await db.from("ns_approvals").upsert({ variant_key: k, copy_hash: await copyHash(role, track, st), approved_at: new Date().toISOString(), note: body.note ?? null });
    }
    for (const k of (body.revoke ?? []) as string[]) await db.from("ns_approvals").delete().eq("variant_key", k);
    const { data: rows } = await db.from("ns_approvals").select("variant_key,copy_hash,approved_at");
    const m = new Map((rows ?? []).map((r: any) => [r.variant_key, r]));
    const status = [];
    for (const [st, role, track] of ALL_VARIANTS) {
      const k = variantKey(role, track, st); const r: any = m.get(k);
      status.push({ variant: k, state: !r ? "not approved" : r.copy_hash === await copyHash(role, track, st) ? "approved" : "wording changed since approval", approved_at: r?.approved_at ?? null });
    }
    return new Response(JSON.stringify({ status }, null, 2), { headers: { "Content-Type": "application/json" } });
  }

  // Owner-only preview of every variant.
  if (body.test_all) {
    const pick = { name: "Sample Merit Scholarship", institution: "Sample University", award_amount: "Up to $25,000 per year", deadline: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10), site_url: SITE };
    const sent: string[] = [];
    const variants: Array<[number, "student" | "parent", "circle" | "general"]> = [];
    for (const role of ["student", "parent"] as const) for (let st = 1; st <= 5; st++) variants.push([st, role, "circle"]);
    variants.push([4, "student", "general"], [4, "parent", "general"]);
    const only = Number(body.only_step) || 0;
    if (only) { for (let i = variants.length - 1; i >= 0; i--) if (variants[i][0] !== only) variants.splice(i, 1); }
    for (const [st, role, track] of variants) {
      const m = build(st, { first: "Alex", role, track, pick, token: "00000000-0000-0000-0000-000000000000" });
      await sendMail(s.from_email, s.owner_email, `[TEST v13 ${role} ${track} #${st}] ${m.subject}`, wrap(m.body, "00000000-0000-0000-0000-000000000000"));
      sent.push(`${role}/${track}/${st}`);
    }
    return new Response(JSON.stringify({ sent_to: s.owner_email, sent }));
  }

  const counts = { enrolled: 0, exited: 0, sent: 0, failed: 0, would_send: 0, blocked_unapproved: 0 };
  const preview: any[] = [];

  // 1) Enroll people whose Day 0 email went out after enroll_after.
  const { data: day0 } = await db.from("mm_matchmaking").select("intake_id,email,first_name,track,top3,updated_at").eq("status", "sent").gte("updated_at", s.enroll_after);
  const { data: existing } = await db.from("ns_enrollments").select("email");
  const have = new Set((existing ?? []).map((r: any) => r.email));
  const fresh = (day0 ?? []).filter((r: any) => r.email && !have.has(String(r.email).toLowerCase()) && !/@example\.com$/i.test(r.email));
  if (fresh.length && B44_KEY) {
    let roles = new Map<string, string>();
    try { roles = new Map((await b44List("IntakeForm", { completed: true })).map((i: any) => [i.id, i.completed_by])); } catch (_) { /* default to student */ }
    for (const r of fresh) {
      const role = roles.get(r.intake_id) === "parent" ? "parent" : "student";
      if (s.mode === "dry") { preview.push({ enroll: r.email, role, track: r.track }); counts.enrolled++; continue; }
      const { error } = await db.from("ns_enrollments").insert({ email: String(r.email).toLowerCase(), first_name: r.first_name, role, track: r.track === "circle" ? "circle" : "general", intake_id: r.intake_id, day0_at: r.updated_at, top3: r.top3 });
      if (!error) counts.enrolled++;
    }
  }

  // 2) Exit checks and sends.
  const { data: active } = await db.from("ns_enrollments").select("*").eq("status", "active");
  const { data: unsubs } = await db.from("ns_unsubs").select("email");
  const { data: opt } = await db.from("mr_opt_outs").select("email");
  const stopped = new Set([...(unsubs ?? []), ...(opt ?? [])].map((r: any) => String(r.email).toLowerCase()));
  const { data: meetings } = await db.from("mr_meetings").select("client_email,status").in("status", ["confirmed", "completed"]);
  const booked = new Set((meetings ?? []).map((r: any) => String(r.client_email ?? "").toLowerCase()));
  const bookedIntakes = new Set<string>();

  // Live check straight from the site (the mr_meetings copy can lag up to 5 min, and a parent may book under a different email).
  // Fail closed: if this cannot be read, nothing is sent this run.
  let liveOk = true;
  try {
    for (const b of await b44List("Booking", {}, 5000)) {
      if (b.status === "cancelled") continue;
      if (b.user_email) booked.add(String(b.user_email).trim().toLowerCase());
      if (b.intake_form_id) bookedIntakes.add(String(b.intake_form_id));
    }
    for (const c of await b44List("Contact", { email_opt_out: true }, 5000)) {
      for (const em of [c.primary_email, ...(c.emails ?? [])]) if (em) stopped.add(String(em).trim().toLowerCase());
    }
  } catch (_) { liveOk = false; }
  const exitFor = (e: any) => stopped.has(e.email) ? ["unsubscribed", "unsubscribed"] : (booked.has(e.email) || (e.intake_id && bookedIntakes.has(String(e.intake_id)))) ? ["booked", "booked a call"] : null;

  const { data: apprRows } = await db.from("ns_approvals").select("variant_key,copy_hash");
  const approved = new Map((apprRows ?? []).map((r: any) => [r.variant_key, r.copy_hash]));
  const hour = etHour();
  const sendWindow = hour >= 8 && hour < 20;
  for (const e of active ?? []) {
    const exit = exitFor(e);
    if (exit) {
      counts.exited++;
      if (s.mode !== "dry") await db.from("ns_enrollments").update({ status: exit[0], exit_reason: exit[1], updated_at: new Date().toISOString() }).eq("id", e.id);
      else preview.push({ exit: e.email, reason: exit[1] });
      continue;
    }
    const step = e.step_sent + 1;
    if (step > 5) { if (s.mode !== "dry") await db.from("ns_enrollments").update({ status: "done", updated_at: new Date().toISOString() }).eq("id", e.id); continue; }
    const dueAt = new Date(e.day0_at).getTime() + OFFSETS[step] * 86400000;
    const gapOk = !e.last_sent_at || Date.now() - new Date(e.last_sent_at).getTime() > 20 * 3600000;
    if (Date.now() < dueAt || !gapOk || !sendWindow || !liveOk) continue;
    if (counts.sent + counts.would_send >= s.max_per_run) break;
    const vk = variantKey(e.role, e.track, step);
    if (approved.get(vk) !== await copyHash(e.role, e.track, step)) { counts.blocked_unapproved++; preview.push({ blocked_unapproved: e.email, variant: vk }); continue; }
    const m = build(step, { first: cap(e.first_name || "there"), role: e.role, track: e.track, pick: Array.isArray(e.top3) ? e.top3[0] : null, token: e.unsub_token });
    if (s.mode === "dry") { preview.push({ would_send: e.email, step, role: e.role, track: e.track, subject: m.subject }); counts.would_send++; continue; }
    try {
      // Last-second re-check: someone may have unsubscribed seconds ago.
      const [{ data: u1 }, { data: u2 }] = await Promise.all([db.from("ns_unsubs").select("email").eq("email", e.email).limit(1), db.from("mr_opt_outs").select("email").ilike("email", e.email).limit(1)]);
      if ((u1 ?? []).length || (u2 ?? []).length) { await db.from("ns_enrollments").update({ status: "unsubscribed", exit_reason: "unsubscribed", updated_at: new Date().toISOString() }).eq("id", e.id); counts.exited++; continue; }
      await sendMail(s.from_email, e.email, m.subject, wrap(m.body, e.unsub_token));
      const now = new Date().toISOString();
      await db.from("ns_enrollments").update({ step_sent: step, last_sent_at: now, status: step >= 5 ? "done" : "active", updated_at: now }).eq("id", e.id);
      await db.from("ns_sends").insert({ email: e.email, step, status: "sent" });
      counts.sent++;
    } catch (err) {
      await db.from("ns_sends").insert({ email: e.email, step, status: "failed", error: String((err as Error).message).slice(0, 300) });
      counts.failed++;
    }
  }
  return new Response(JSON.stringify({ mode: s.mode, live_check_ok: liveOk, counts, preview }, null, 2), { headers: { "Content-Type": "application/json" } });
});
