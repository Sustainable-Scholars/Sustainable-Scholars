import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { PDFDocument, StandardFonts, PDFName, PDFString, rgb } from "npm:pdf-lib@1.17.1";

// Matchmaking / Success Circle run. Called every 10 minutes by pg_cron (x-cron-secret header).
// Only intakes created after mm_settings.go_live_after are handled.
// mode: dry = preview only, writes nothing | test = sends to owner_email only | live = sends to the student.
// Two tracks, same top-3 PDF:
//   circle  = grade 11th/12th AND gpa >= mm_settings.min_gpa (3.3)  -> Success Circle invitation email
//   general = everyone else (other grades, GPA below the cutoff, or no GPA) -> "we received your form" email with a book-a-call button
// The top 3 are computed in Supabase from the intake answers (public.mm_top3): verified, open scholarships ranked by
// award size with a boost for the student's home state. Base44 is only read for the IntakeForm rows (no MatchResult needed).
// Fewer than 3 true matches is fine: local state scholarships, then the biggest national programs, fill the list.

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const APP_ID = Deno.env.get("BASE44_APP_ID") ?? "69d8c767f023bd93d843becd";
const B44_KEY = Deno.env.get("BASE44_API_KEY");
const MS_TENANT = Deno.env.get("MS_TENANT_ID");
const MS_CLIENT = Deno.env.get("MS_CLIENT_ID");
const MS_SECRET = Deno.env.get("MS_CLIENT_SECRET");
const MAX_ATTEMPTS = 3;
const SITE = "https://sustainable-scholars.org";
const BOOK_URL = `${SITE}/book-call`;
// Green call-to-action button (table based so it renders in Outlook, Gmail and Apple Mail).
const BOOK_BTN = `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0"><tr><td bgcolor="#1fcf5f" style="background:#1fcf5f;border-radius:6px"><a href="${BOOK_URL}" style="display:inline-block;padding:13px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#0b1b10;text-decoration:none">BOOK A CALL</a></td></tr></table>`;

const esc = (t: string) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

// Base44 stores naive UTC timestamps (no zone suffix); treat them as UTC.
const utc = (s: string) => new Date(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s + "Z").getTime();

async function b44List(entity: string, q: object, max = 1000): Promise<any[]> {
  const out: any[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 20 && out.length < max; page++) {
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

type Pick = { name: string; institution: string; award_amount: string; deadline: string; days_left: number; description?: string; tag?: string; sb_table: "inst" | "program"; sb_id: string; site_url: string };

// Every pick links to its own page on sustainable-scholars.org (institutional scholarships and national programs have their own pages).
const siteUrl = (table: "inst" | "program", id: string, _name: string) =>
  table === "inst" ? `${SITE}/scholarship?id=${id}` : `${SITE}/scholarships/program/${id}`;

// ---------- Matching runs entirely in Supabase (no Base44 MatchResult) ----------
// The intake answers (grade, GPA, test scores, major, income, citizenship, home state) become a profile for the
// Supabase match engine; the SQL function mm_top3 ranks verified, open scholarships by award size with a local-state boost,
// and always returns 3 (local state scholarships, then the biggest national programs, fill any gap).
const STATES: Record<string, string> = { alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE", "district of columbia": "DC", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY" };

function stageOf(grade: string): string {
  const g = grade.toLowerCase();
  if (/community college/.test(g)) return "community_college";
  if (/transfer/.test(g)) return "transfer";
  if (/high school graduate|starting college/.test(g)) return "hs_graduate";
  if (/freshman|1st year/.test(g)) return "undergrad_year_1";
  if (/sophomore \(2nd|college sophomore/.test(g)) return "undergrad_year_2";
  if (/college junior|3rd year/.test(g)) return "undergrad_year_3";
  if (/college senior|4th year/.test(g)) return "undergrad_year_4";
  if (/9th/.test(g)) return "grade_9";
  if (/10th/.test(g)) return "grade_10";
  if (/11th/.test(g)) return "grade_11";
  return "grade_12";
}

function profileOf(it: any, gpa: number | null): Record<string, unknown> {
  const p: Record<string, unknown> = { stage: stageOf(String(it.grade_level ?? "")) };
  const st = String(it.home_state ?? "").trim();
  const code = /^[A-Za-z]{2}$/.test(st) ? st.toUpperCase() : STATES[st.toLowerCase()];
  if (code) p.state = code;
  if (gpa != null && !Number.isNaN(gpa)) p.gpa = gpa;
  const sat = Number(it.sat_score), act = Number(it.act_score);
  if (sat > 0) p.sat = sat;
  if (act > 0) p.act = act;
  const exact = Number(String(it.household_income_exact ?? "").replace(/[^0-9.]/g, ""));
  const nums = (String(it.household_income ?? "").match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, "")));
  const inc = exact > 0 ? exact : nums.length ? Math.max(...nums) : null;
  if (inc) p.household_income = inc;
  const c = String(it.citizenship_status ?? "").toLowerCase();
  if (/daca/.test(c)) p.citizenship = "daca";
  else if (/permanent|green/.test(c)) p.citizenship = "permanent_resident";
  else if (/international/.test(c)) p.citizenship = "international";
  else if (/undocumented/.test(c)) p.citizenship = "undocumented";
  else if (/citizen/.test(c)) p.citizenship = "us_citizen";
  else p.citizenship = "us_citizen";
  const eth = String(it.ethnicity ?? "").toLowerCase();
  if (eth) p.ethnicities = [/black|african/.test(eth) ? "black" : /hispanic|latin/.test(eth) ? "hispanic" : /asian/.test(eth) ? "asian" : /native|indigenous/.test(eth) ? "native_american" : eth];
  const maj = String(it.intended_major ?? "").trim().toLowerCase();
  if (maj) p.intended_majors = [maj];
  if (/^yes/i.test(String(it.first_generation ?? ""))) p.first_gen = true;
  const gen = String(it.gender ?? "").toLowerCase();
  if (gen === "man") p.gender = "man"; else if (gen === "woman") p.gender = "woman";
  if (it.pell_eligible === true || /^yes/i.test(String(it.pell_eligible ?? ""))) p.pell_eligible = true;
  return p;
}

async function top3FromSupabase(profile: Record<string, unknown>): Promise<{ picks?: Pick[]; reason?: string }> {
  const { data, error } = await db.rpc("mm_top3", { p_profile: profile });
  if (error) return { reason: `matching error: ${error.message}`.slice(0, 250) };
  const rows = (data ?? []) as any[];
  if (!rows.length) return { reason: "no scholarships found in Supabase" };
  const today = Date.now();
  return {
    picks: rows.slice(0, 3).map((m) => {
      const amt = Number(m.per_year);
      return {
        name: m.name, institution: m.institution ?? "",
        award_amount: amt > 0 ? `Up to $${Math.round(amt).toLocaleString("en-US")} per year` : "Award amount varies",
        deadline: m.deadline ?? "", days_left: m.deadline ? Math.ceil((Date.parse(m.deadline) - today) / 86400000) : 999,
        description: m.descr ?? "", tag: m.local ? "local" : "national",
        sb_table: m.sb_table, sb_id: m.sb_id, site_url: siteUrl(m.sb_table, m.sb_id, m.name),
      } as Pick;
    }),
  };
}

// ---------- PDF attachment: ticket-stub scholarship sheet (charcoal and antique gold) ----------
// All text comes from the student's Supabase-verified picks. Nothing is typed in by hand.
const PAGE_W = 612, PAGE_H = 792;
const C = {
  bg: rgb(0.106, 0.11, 0.122),       // charcoal page
  panel: rgb(0.152, 0.157, 0.173),   // ticket body
  gold: rgb(0.765, 0.635, 0.4),      // antique gold
  goldDim: rgb(0.52, 0.44, 0.29),    // perforation
  green: rgb(0.22, 0.86, 0.42),      // bright booking button
  white: rgb(0.965, 0.955, 0.935),
  text: rgb(0.86, 0.85, 0.82),
  muted: rgb(0.64, 0.62, 0.58),
  ink: rgb(0.106, 0.11, 0.122),
};

function wrap(text: string, font: any, size: number, maxW: number): string[] {
  const words = String(text ?? "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(t, size) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Minimal PNG writer (RGBA, 8-bit). Uses the runtime deflate, so no image encoder is needed.
const crc32 = (buf) => {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const t = new TextEncoder().encode(type);
  const body = new Uint8Array(4 + data.length); body.set(t, 0); body.set(data, 4);
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length); out.set(body, 4); dv.setUint32(8 + data.length, crc32(body));
  return out;
};
// rgba: Uint8Array of width*height*4 bytes, row-major
async function pngFromRGBA(width, height, rgba) {
  const raw = new Uint8Array((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  }
  const z = new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer();
  const idat = new Uint8Array(await z);
  const ihdr = new Uint8Array(13); const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width); dv.setUint32(4, height); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", new Uint8Array(0))];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// Crest for the PDF header: the logo from the public-assets bucket, cropped above its wording and set in a white circle.
// Returns null on any failure so the email still sends without the logo.
const LOGO_URL = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/public-assets/Generated_chart__sustainable_scholars_final.png.png`;
async function decodePngRGBA(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = 8, w = 0, h = 0, ct = 0, bd = 0, il = 0;
  const idats = [];
  while (p < bytes.length) {
    const len = dv.getUint32(p), type = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    const data = bytes.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = dv.getUint32(p + 8); h = dv.getUint32(p + 12); bd = data[8]; ct = data[9]; il = data[12]; }
    if (type === "IDAT") idats.push(data);
    if (type === "IEND") break;
    p += 12 + len;
  }
  if (bd !== 8 || il !== 0 || (ct !== 6 && ct !== 2)) throw new Error(`unsupported png bd=${bd} ct=${ct} il=${il}`);
  const bpp = ct === 6 ? 4 : 3;
  const total = idats.reduce((n, d) => n + d.length, 0);
  const z = new Uint8Array(total); let o = 0;
  for (const d of idats) { z.set(d, o); o += d.length; }
  const inflated = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
  const stride = w * bpp;
  const out = new Uint8Array(w * h * 4);
  let prev = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = inflated[y * (stride + 1)];
    const line = inflated.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0, x = line[i];
      let v;
      if (f === 0) v = x;
      else if (f === 1) v = x + a;
      else if (f === 2) v = x + b;
      else if (f === 3) v = x + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      cur[i] = v & 0xff;
    }
    for (let x = 0; x < w; x++) {
      const si = x * bpp, di = (y * w + x) * 4;
      out[di] = cur[si]; out[di + 1] = cur[si + 1]; out[di + 2] = cur[si + 2];
      out[di + 3] = bpp === 4 ? cur[si + 3] : 255;
    }
    prev = cur;
  }
  return { width: w, height: h, rgba: out };
}

async function crestPng(): Promise<Uint8Array | null> {
  try {
    const res = await fetch(LOGO_URL);
    if (!res.ok) return null;
    const src = await decodePngRGBA(new Uint8Array(await res.arrayBuffer()));
    const W = src.width, H = Math.min(650, src.height), S0 = src.rgba;
    const inkAt = (x: number, y: number) => {
      const i = (y * W + x) * 4;
      return S0[i + 3] > 20 && 765 - (S0[i] + S0[i + 1] + S0[i + 2]) > 60;
    };
    let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inkAt(x, y)) {
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    let R = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inkAt(x, y)) R = Math.max(R, Math.hypot(x - cx, y - cy));
    R = Math.ceil(R) + 12;
    const S = 2 * R;
    const canvas = new Uint8Array(S * S * 4); // transparent outside the circle
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (Math.hypot(x - R, y - R) <= R) {
      const i = (y * S + x) * 4; canvas[i] = 255; canvas[i + 1] = 255; canvas[i + 2] = 255; canvas[i + 3] = 255;
    }
    const ox = Math.round(R - cx), oy = Math.round(R - cy);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x + ox, Y = y + oy;
      if (X < 0 || Y < 0 || X >= S || Y >= S || Math.hypot(X - R, Y - R) > R) continue;
      const si = (y * W + x) * 4;
      if (S0[si + 3] === 0) continue;
      const di = (Y * S + X) * 4;
      canvas[di] = S0[si]; canvas[di + 1] = S0[si + 1]; canvas[di + 2] = S0[si + 2]; canvas[di + 3] = S0[si + 3];
    }
    const N = 220, rgba = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const si = (Math.floor(y * S / N) * S + Math.floor(x * S / N)) * 4, di = (y * N + x) * 4;
      rgba[di] = canvas[si]; rgba[di + 1] = canvas[si + 1]; rgba[di + 2] = canvas[si + 2]; rgba[di + 3] = canvas[si + 3];
    }
    return await pngFromRGBA(N, N, rgba);
  } catch (e) {
    console.error("crest logo skipped:", e);
    return null;
  }
}

async function buildPdf(displayName: string, picks: Pick[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifB = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const serifI = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansB = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([PAGE_W, PAGE_H]);
  const Y = (top: number) => PAGE_H - top; // "distance from top" -> PDF y

  // Text drawn at a baseline measured from the top of the page, left edge at x.
  const put = (text: string, font: any, size: number, x: number, base: number, color: any) =>
    page.drawText(text, { x, y: Y(base), size, font, color });
  // Clickable area: `top` is the top edge of the box, measured from the top of the page.
  const linkBox = (url: string, x: number, top: number, w: number, h: number) => {
    const ref = pdf.context.register(pdf.context.obj({
      Type: PDFName.of("Annot"), Subtype: PDFName.of("Link"),
      Rect: [x, Y(top) - h, x + w, Y(top)],
      Border: [0, 0, 0],
      A: { Type: PDFName.of("Action"), S: PDFName.of("URI"), URI: PDFString.of(url) },
    }));
    page.node.addAnnot(ref);
  };

  // Page and frame
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: C.bg });
  page.drawRectangle({ x: 24, y: Y(768), width: 564, height: 744, borderColor: C.gold, borderWidth: 1.2 });
  page.drawRectangle({ x: 32, y: Y(760), width: 548, height: 728, borderColor: C.gold, borderWidth: 0.5 });

  const crest = await crestPng();
  if (crest) {
    const img = await pdf.embedPng(crest);
    // Bottom edge sits on the baseline of the "Top 3 Scholarships" heading (138 from the top)
    page.drawImage(img, { x: 552 - 66, y: PAGE_H - 138, width: 66, height: 66 });
    linkBox(SITE, 552 - 66, 138 - 66, 66, 66); // crest opens the Sustainable Scholars site
  }
  // Header, left aligned
  const LX = 60, RX = 552;
  put("SUSTAINABLE SCHOLARS", sansB, 8, LX, 66, C.gold);
  linkBox(SITE, LX, 66 - 9, sansB.widthOfTextAtSize("SUSTAINABLE SCHOLARS", 8), 12);
  put(displayName, serifI, 20, LX, 98, C.white);
  put("Top 3 Scholarships", serifB, 32, LX, 138, C.gold);
  page.drawLine({ start: { x: LX, y: Y(149) }, end: { x: RX, y: Y(149) }, thickness: 0.8, color: C.gold });

  // Ticket stubs. Each box is a panel with notches top and bottom at the perforation.
  const cardX = LX, cardW = RX - LX, cardH = 142, tops = [162, 312, 462];
  const stubW = 104, px = cardX + stubW;           // perforation x
  const x0 = px + 22, bodyW = RX - 22 - x0;        // text column
  const bodyTop = 46, bodyBottom = cardH - 16;     // text must sit between these, relative to the box top

  // Fit text: largest sizes first, so the name, then the description, then the institution line fill the box.
  const nameSizes = [22, 21, 20, 19, 18, 17, 16, 15, 14, 13];
  const descSizes = [10.5, 10, 9.5, 9, 8.5, 8];
  const subSizes = [10, 9.5, 9, 8.5, 8];
  const planFor = (name: string, sub: string, desc: string, ns: number, ss: number, ds: number) => {
    const nl = wrap(name, serifB, ns, bodyW);
    const sl = wrap(sub, sans, ss, bodyW);
    const dl = wrap(desc, serif, ds, bodyW);
    const nameBase = bodyTop + 4;
    const nameEnd = nameBase + (nl.length - 1) * ns * 1.15;
    const subBase = nameEnd + ns * 0.9 + ss;
    const subEnd = subBase + (sl.length - 1) * ss * 1.25;
    const descBase = subEnd + ds * 1.1 + ds;
    const descEnd = descBase + (dl.length - 1) * ds * 1.32;
    return { nl, sl, dl, nameBase, subBase, descBase, ns, ss, ds, fits: descEnd <= bodyBottom && nl.length <= 2 && sl.length <= 2 && dl.length <= 3 };
  };

  // One type size for all three boxes: take the smallest size each box can fill, so the set looks consistent.
  const best = (p: Pick) => {
    const sub = `${p.institution}  ·  ${p.award_amount}`;
    for (const ns of nameSizes) for (const ds of descSizes) for (const ss of subSizes) {
      const c = planFor(p.name, sub, p.description ?? "", ns, ss, ds);
      if (c.fits) return { ns, ds, ss };
    }
    return { ns: 13, ds: 8, ss: 8 };
  };
  const top3 = picks.slice(0, 3);
  const sizes = top3.map(best);
  const NS = Math.min(...sizes.map((s) => s.ns)), DS = Math.min(...sizes.map((s) => s.ds)), SS = Math.min(...sizes.map((s) => s.ss));

  top3.forEach((p, i) => {
    const t = tops[i];
    // Ticket body
    page.drawRectangle({ x: cardX, y: Y(t + cardH), width: cardW, height: cardH, color: C.panel, borderColor: C.gold, borderWidth: 1 });
    // The whole ticket is clickable (opens the scholarship page on sustainable-scholars.org); the stub label below links to the same page.
    linkBox(p.site_url, cardX, t, cardW, cardH);
    // Notches at the perforation, filled with the page colour so the ticket looks cut
    page.drawCircle({ x: px, y: Y(t), size: 9, color: C.bg });
    page.drawCircle({ x: px, y: Y(t + cardH), size: 9, color: C.bg });
    // Perforation
    page.drawLine({ start: { x: px, y: Y(t + 16) }, end: { x: px, y: Y(t + cardH - 16) }, thickness: 0.8, color: C.goldDim, dashArray: [3, 3] });

    // Stub: rank number
    const stubLabel = "PICK";
    put(stubLabel, sansB, 7.5, cardX + (stubW - sansB.widthOfTextAtSize(stubLabel, 7.5)) / 2, t + 56, C.muted);
    const num = `#${i + 1}`;
    put(num, serifB, 46, cardX + (stubW - serifB.widthOfTextAtSize(num, 46)) / 2, t + cardH / 2 + 22, C.gold);

    // Body: find the largest sizes that fill the box without overflow
    const sub = `${p.institution}  ·  ${p.award_amount}`;
    const plan = planFor(p.name, sub, p.description ?? "", NS, SS, DS);

    put(`SCHOLARSHIP${p.tag ? `  ·  ${p.tag}` : ""}`, sansB, 7.5, x0, t + 26, C.gold);
    plan.nl.forEach((l, k) => put(l, serifB, plan!.ns, x0, t + plan!.nameBase + k * plan!.ns * 1.15 - 0, C.white));
    plan.sl.forEach((l, k) => put(l, sans, plan!.ss, x0, t + plan!.subBase + k * plan!.ss * 1.25, C.muted));
    plan.dl.forEach((l, k) => put(l, serif, plan!.ds, x0, t + plan!.descBase + k * plan!.ds * 1.32, C.text));

    // Clickable "View scholarship" to the site page, set in the stub under the rank
    const label = "VIEW SCHOLARSHIP >";
    const lsz = 6.8, lw = sansB.widthOfTextAtSize(label, lsz);
    const lx = cardX + (stubW - lw) / 2;
    put(label, sansB, lsz, lx, t + cardH - 22, C.gold);
    linkBox(p.site_url, lx, t + cardH - 22 - 9, lw, 12);
  });

  // Call to action: two side-by-side booking buttons (both link to the booking page)
  const ctaY = 624;
  put("Next Steps: A Complementary Scholarship Strategy Session", serifB, 17, LX, ctaY + 14, C.white);
  put("Meet with our team to see if you're a fit for The Success Circle.", serif, 10.5, LX, ctaY + 32, C.text);

  // One booking button: bright green, linked to the booking page
  const btnW = 240, btnH = 32, btnTop = ctaY + 44;
  page.drawRectangle({ x: LX, y: Y(btnTop + btnH), width: btnW, height: btnH, color: C.green });
  const b1 = "BOOK YOUR SESSION";
  put(b1, sansB, 10.5, LX + (btnW - sansB.widthOfTextAtSize(b1, 10.5)) / 2, btnTop + 20, C.ink);
  linkBox(BOOK_URL, LX, btnTop, btnW, btnH);

  // Footer line: printed booking link and the disclaimer
  const urlLabel = "sustainable-scholars.org/book-call";
  const uw = sans.widthOfTextAtSize(urlLabel, 9);
  put(urlLabel, sans, 9, LX, 748, C.gold);
  linkBox(BOOK_URL, LX, 748 - 9, uw, 12);
  const foot = "Verify eligibility and deadlines on each official page.";
  put(foot, serif, 7.5, RX - serif.widthOfTextAtSize(foot, 7.5), 748, C.muted);

  return await pdf.save();
}

// ---------- Email: body and subject copied from the approved Outlook draft ----------
function composeEmail(first: string, _picks: Pick[]) {
  const subject = "Congratulations, You’ve Been Matched!!";
  const html = `\r\n<div style="font-family:Georgia,'Times New Roman',serif;font-size:11pt;color:#000;line-height:1.5"><p>Dear ${esc(first)},</p><p>Thank you for taking the time to complete your introductory Match Making Form. We are excited to share the top 3 scholarships that we believe will be useful on your journey to graduating debt free!</p><p>After reviewing your Match Making Form we would love to cordially invite you to apply for our newest program, <b>The Success Circle</b>. Inside The Success Circle, we work alongside you to maximize the aid you receive, including:</p><ol style="margin:0 0 12px 20px;padding:0"><li>Matching you with colleges that offer strong institutional scholarships</li><li>Support with scholarship essay creation</li><li>Finding additional scholarships that match your profile</li></ol><p>To determine if you meet the eligibility requirements for the program, click the link below to book a call with a member of our team so we can learn more about your passions and aspirations!</p>${BOOK_BTN}<p>Best regards,</p><table role="presentation" cellspacing="0" cellpadding="0" style="margin:0"><tr><td style="vertical-align:middle;padding-right:14px"><img src="${LOGO_URL}" width="110" alt="Sustainable Scholars" style="display:block;border:0;width:110px;height:auto" /></td><td style="vertical-align:middle;font-family:Georgia,'Times New Roman',serif;font-size:11pt;line-height:1.4"><b>Cameron Cary</b><br />Sustainable Scholars Founder<br /><a href="${SITE}" style="color:#1c2d4a">sustainable-scholars.org</a></td></tr></table><p style="margin:16px 0 0;font-style:italic">“Helping You Land Your Debt-Free Degree”</p></div>`;
  const text = `Dear ${first},\n\nThank you for taking the time to complete your introductory Match Making Form. We are excited to share the top 3 scholarships that we believe will be useful on your journey to graduating debt free!\n\nAfter reviewing your Match Making Form we would love to cordially invite you to apply for our newest program, The Success Circle. Inside The Success Circle, we work alongside you to maximize the aid you receive, including:\n1. Matching you with colleges that offer strong institutional scholarships\n2. Support with scholarship essay creation\n3. Finding additional scholarships that match your profile\n\nTo determine if you meet the eligibility requirements for the program, click the link below to book a call with a member of our team so we can learn more about your passions and aspirations! ${BOOK_URL}\n\nBest regards,\nCameron Cary\nSustainable Scholars Founder\n“Helping You Land Your Debt-Free Degree”\n${SITE}`;
  return { subject, text, html };
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// ---------- Email for the general track (not eligible for the Success Circle invitation) ----------
function composeGeneral(first: string) {
  const subject = "We Received Your Match Making Form: Your Top 3 Scholarships Are Inside";
  const btn = `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0"><tr><td bgcolor="#1fcf5f" style="background:#1fcf5f;border-radius:6px"><a href="${BOOK_URL}" style="display:inline-block;padding:13px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#0b1b10;text-decoration:none">BOOK A CALL</a></td></tr></table>`;
  const html = `\r\n<div style="font-family:Georgia,'Times New Roman',serif;font-size:11pt;color:#000;line-height:1.5"><p>Hello ${esc(first)},</p><p>Thank you for completing your Match Making Form with Sustainable Scholars, we have officially added your answers to your student profile! Attached is the list of the top 3 scholarships we matched you with. Click through each one to see the requirements and deadlines.</p><p>We also keep a database of <b>over 10,000 scholarships</b> that you can search anytime at <a href="${SITE}/all-scholarships" style="color:#1c2d4a">sustainable-scholars.org</a>. I encourage you to spend some time exploring it and saving the ones that stand out to you.</p><p>When you are ready for the next step, book a call with one of our scholarship strategists. We will make sure you are applying to the right scholarships and show you everything that is available for you!</p>${btn}<p>Best regards,</p><table role="presentation" cellspacing="0" cellpadding="0" style="margin:0"><tr><td style="vertical-align:middle;padding-right:14px"><img src="${LOGO_URL}" width="110" alt="Sustainable Scholars" style="display:block;border:0;width:110px;height:auto" /></td><td style="vertical-align:middle;font-family:Georgia,'Times New Roman',serif;font-size:11pt;line-height:1.4"><b>Cameron Cary</b><br />Sustainable Scholars Founder<br /><a href="${SITE}" style="color:#1c2d4a">sustainable-scholars.org</a></td></tr></table><p style="margin:16px 0 0;font-style:italic">“Helping You Land Your Debt-Free Degree”</p></div>`;
  return { subject, html };
}

// asDraft: save the message in the from-mailbox Drafts folder (with the PDF attached) instead of sending it.
async function sendMail(from: string, to: string, subject: string, html: string, pdfB64: string, filename: string, asDraft = false) {
  const tokenRes = await fetch(`https://login.microsoftonline.com/${MS_TENANT}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: MS_CLIENT!, client_secret: MS_SECRET!, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
  });
  const tok = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tok.access_token) throw new Error(`Microsoft token ${tokenRes.status}`);
  const message = {
    subject, body: { contentType: "HTML", content: html },
    toRecipients: [{ emailAddress: { address: to } }],
    attachments: [{ "@odata.type": "#microsoft.graph.fileAttachment", name: filename, contentType: "application/pdf", contentBytes: pdfB64 }],
  };
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/${asDraft ? "messages" : "sendMail"}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tok.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify(asDraft ? message : { message, saveToSentItems: true }),
  });
  if (res.status !== (asDraft ? 201 : 202)) throw new Error(`Graph ${asDraft ? "draft" : "sendMail"} ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

const b64 = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

Deno.serve(async (req) => {
  const { data: s } = await db.from("mm_settings").select("*").eq("id", 1).single();
  if (!s || req.headers.get("x-cron-secret") !== s.cron_secret) return new Response("forbidden", { status: 403 });
  if (!s.enabled) return new Response(JSON.stringify({ skipped: "matchmaking disabled" }));

  // Test-only preview: renders the email and PDF with given picks and sends them to the owner address. Never to a student.
  const body = await req.json().catch(() => ({}));
  if (body.test_design) {
    // Always goes to owner_email, never a student, so it is safe in any mode.
    const d = body.test_design;
    const name = `${d.first} ${d.last}`.trim();
    const picks: Pick[] = d.picks.map((p: any) => ({ ...p, site_url: siteUrl(p.sb_table, p.sb_id, p.name) }));
    const pdf = await buildPdf(name, picks);
    const mail = d.track === "general" ? composeGeneral(cap(d.first)) : composeEmail(cap(d.first), picks);
    await sendMail(s.from_email, s.owner_email, `[TEST for ${d.email}] ${mail.subject}`, mail.html, b64(pdf), `${name.replace(/\s+/g, "_")}_Top_3_Scholarships.pdf`);
    return new Response(JSON.stringify({ sent_test_design_to: s.owner_email }));
  }

  if (!B44_KEY) return new Response(JSON.stringify({ error: "BASE44_API_KEY not set" }), { status: 500 });

  const goLive = new Date(s.go_live_after).getTime();
  const minGpa = Number(s.min_gpa ?? 3.3);
  const intakes = (await b44List("IntakeForm", { completed: true })).filter((i) => i.created_date && utc(i.created_date) >= goLive);

  const { data: ledgerRows } = await db.from("mm_matchmaking").select("intake_id,status,attempts").in("intake_id", intakes.map((i) => i.id).concat(["none"]));
  const ledger = new Map((ledgerRows ?? []).map((r: any) => [r.intake_id, r]));
  // One email per student: someone who submitted twice gets one email, built from their newest form.
  const { data: sentRows } = await db.from("mm_matchmaking").select("email,status").in("status", s.mode === "live" ? ["sent", "drafted"] : ["sent", "sent_test", "drafted"]);
  const alreadySent = new Set((sentRows ?? []).map((r: any) => String(r.email ?? "").toLowerCase()));
  const newest = new Map<string, any>();
  for (const i of intakes) {
    const k = String(i.email ?? "").trim().toLowerCase();
    const cur = newest.get(k);
    if (!cur || utc(i.created_date) > utc(cur.created_date)) newest.set(k, i);
  }

  const counts = { scanned: intakes.length, new_intakes: 0, sent: 0, review: 0, ineligible: 0, waiting: 0, failed: 0 };
  const preview: any[] = [];

  for (const it of intakes) {
    const prev = ledger.get(it.id);
    // Already handled for this mode? test skips anything tested or sent; live skips only real sends.
    if (prev && (s.mode === "live" ? ["sent", "drafted"].includes(prev.status) : ["sent_test", "sent", "drafted"].includes(prev.status))) continue;
    if (prev && ["review", "ineligible"].includes(prev.status)) continue;
    if (prev && prev.status === "failed" && prev.attempts >= MAX_ATTEMPTS) continue;
    const emailKey = String(it.email ?? "").trim().toLowerCase();
    if (alreadySent.has(emailKey) || newest.get(emailKey) !== it) continue; // duplicate submission
    if (/@example\.com$/i.test(emailKey)) continue; // test entries
    counts.new_intakes++;

    const email = String(it.email ?? "").trim().toLowerCase();
    const first = String(it.first_name ?? "").trim().split(/\s+/)[0] || "there";
    const fullName = `${String(it.first_name ?? "").trim()} ${String(it.last_name ?? "").trim()}`.trim() || first;
    const grade = String(it.grade_level ?? "");
    const gpa = typeof it.gpa === "number" ? it.gpa : it.gpa == null || it.gpa === "" ? null : Number(it.gpa);
    // Success Circle track: grade 11/12 with a GPA at or above the cutoff. Everyone else (including no GPA) gets the general email.
    const track = /11th|12th/i.test(grade) && gpa != null && !Number.isNaN(gpa) && gpa >= minGpa ? "circle" : "general";
    const base = { intake_id: it.id, email, first_name: first, grade, gpa, track };

    let status: string; let reason: string | null = null; let top3: Pick[] | null = null;
    {
      const sel = await top3FromSupabase(profileOf(it, gpa));
      if (!sel.picks) { status = /^matching error/.test(sel.reason ?? "") ? "waiting_matches" : "review"; reason = sel.reason!; }
      else { status = "eligible"; top3 = sel.picks; }
    }
    if (counts.sent >= 8) break; // cap per run so the function never times out; the rest go out on the next 10-minute run

    if (status === "eligible" && top3) {
      if (s.mode === "dry") { preview.push({ email, first, track, status: "would_send", top3: top3.map((p) => `${p.name} (${p.institution}, ${p.award_amount}, ${p.tag})`), links: top3.map((p) => p.site_url) }); continue; }
      try {
        const mail = track === "circle" ? composeEmail(cap(first), top3) : composeGeneral(cap(first));
        const pdf = await buildPdf(fullName, top3);
        const to = s.mode === "test" ? s.owner_email : email;
        const subject = s.mode === "test" ? `[TEST for ${email}] ${mail.subject}` : mail.subject;
        // Success Circle prospects are saved as Outlook drafts for review (mm_settings.circle_delivery = 'draft'); everyone else is sent.
        const asDraft = s.mode === "live" && track === "circle" && (s.circle_delivery ?? "draft") === "draft";
        await sendMail(s.from_email, to, subject, mail.html, b64(pdf), `${fullName.replace(/\s+/g, "_")}_Top_3_Scholarships.pdf`, asDraft);
        await db.from("mm_matchmaking").upsert({ ...base, status: s.mode === "test" ? "sent_test" : asDraft ? "drafted" : "sent", reason: null, top3, attempts: 0, provider_ref: null, updated_at: new Date().toISOString() });
        counts.sent++;
      } catch (e) {
        const attempts = (prev?.attempts ?? 0) + 1;
        await db.from("mm_matchmaking").upsert({ ...base, status: "failed", reason: String((e as Error).message).slice(0, 300), top3, attempts, updated_at: new Date().toISOString() });
        counts.failed++;
      }
      continue;
    }

    if (s.mode === "dry") { preview.push({ email, first, status, reason }); continue; }
    if (status === "waiting_matches") { counts.waiting++; continue; } // retried next run, no ledger row yet
    await db.from("mm_matchmaking").upsert({ ...base, status, reason, top3: null, updated_at: new Date().toISOString() });
    if (status === "review") counts.review++; else if (status === "ineligible") counts.ineligible++;
  }

  if (s.mode !== "dry") {
    await db.from("mm_run_log").insert({ mode: s.mode, ...counts, detail: { preview_count: preview.length } });
  }
  return new Response(JSON.stringify({ mode: s.mode, counts, preview }, null, 2), { headers: { "Content-Type": "application/json" } });
});
