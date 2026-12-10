(async function () {
const W = 1080, H = 1920, DUR = 30, B = 60 / 140;
const IMG = __IMGS__;
const RENDER = new URLSearchParams(location.search).has('render');
// ---------- helpers ----------
function spring(t, w = 14, z = 0.82) { if (t <= 0) return 0; if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => { x = clamp(x); return x * x * x; };
const easeBack = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const track = (v0, keys) => t => { let v = v0, p = v0; for (const [tk, val, w, z] of keys) { v += (val - p) * spring(t - tk, w, z); p = val; } return v; };
const kf = keys => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb, e = ease] = keys[i]; if (t <= b) return lerp(va, vb, e((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const rng = s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const bt = n => n * B;
const VIOLET = '#5100FF', LAV = '#A58BFA', INK = '#14101B', PLUM = '#130F1A', DEEP = '#0B0912', PANEL = '#1C1726', PANEL2 = '#241E30', HAIR = '#322D3E', LIGHT = '#FBFAFC', MUTED = '#9A93A8', RED = '#FF5468';

// ---------- dom helpers ----------
const stage = document.getElementById('stage');
function D(parent, css, html, cls) { const e = document.createElement('div'); if (cls) e.className = cls; if (css) Object.assign(e.style, css); if (html != null) e.innerHTML = html; (parent || stage).appendChild(e); return e; }
const decodes = [];
function IM(parent, name, css) { const i = new Image(); i.src = IMG[name]; i.draggable = false; decodes.push(i.decode().catch(() => {})); if (css) Object.assign(i.style, css); if (parent) parent.appendChild(i); return i; }
function put(e, x, y, o) { o = o || {}; const s = o.s == null ? 1 : o.s, sx = o.sx == null ? s : o.sx, sy = o.sy == null ? s : o.sy; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)${o.r ? ` rotate(${o.r}deg)` : ''} scale(${sx},${sy})`; if (o.op !== undefined) e.style.opacity = o.op; }
function T(parent, text, cls, css) { return D(parent, css, text, cls); }
const show = (e, on) => { const d = on ? 'block' : 'none'; if (e.style.display !== d) e.style.display = d; };

// ---------- layers (clean: no grain, no HUD, no vignette, no grid) ----------
const bgEl = D(stage, { width: W + 'px', height: H + 'px', background: PLUM });
const glow = D(stage, { width: '1500px', height: '1500px', background: 'radial-gradient(circle at 50% 50%,rgba(81,0,255,.34) 0%,rgba(81,0,255,.12) 40%,rgba(81,0,255,0) 68%)', opacity: 0 });
const cam = D(stage, { width: W + 'px', height: H + 'px' });
const camLo = D(cam, { width: W + 'px', height: H + 'px' });
const netLayer = D(cam, { width: W + 'px', height: H + 'px', display: 'none' });
const p3d = D(cam, { width: W + 'px', height: H + 'px', perspective: '1600px', perspectiveOrigin: '540px 960px', pointerEvents: 'none' });
const camHi = D(cam, { width: W + 'px', height: H + 'px' });
function scene(start, end, label) { return { start, end, label, lo: D(camLo, { width: W + 'px', height: H + 'px', display: 'none' }), hi: D(camHi, { width: W + 'px', height: H + 'px', display: 'none' }) }; }
// ---------- 3D card ----------
function makeCard(front, back, Wd) {
  const Hd = Wd / 1.76, TH = 18, N = 9, rad = '5% / 8.8%';
  const root = D(p3d, { width: Wd + 'px', height: Hd + 'px', transformStyle: 'preserve-3d', display: 'none' });
  const shades = ['#5530E8', '#4423CC', '#3A1AB0', '#2E1296', '#6C4CF0', '#2A0F8F', '#240C7C', '#1E0A66', '#190858'];
  for (let i = 0; i < N; i++) D(root, { width: Wd + 'px', height: Hd + 'px', borderRadius: rad, background: shades[i], transform: `translateZ(${-TH / 2 + i * TH / (N - 1)}px)` });
  const mk = (name, tf) => {
    const f = D(root, { width: Wd + 'px', height: Hd + 'px', borderRadius: rad, transform: tf }, null, 'face');
    IM(f, name, { width: '100%', height: '100%' });
    D(f, { width: '100%', height: '100%', background: 'linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,0) 40%)' });
    const sp = D(f, { width: '100%', height: '100%', backgroundSize: '300% 100%', mixBlendMode: 'screen' });
    const sw = D(f, { width: '100%', height: '100%', backgroundSize: '300% 100%', opacity: 0 });
    D(f, { width: '100%', height: '100%', borderRadius: rad, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.22)' });
    return { sp, sw };
  };
  const fr = mk(front, `translateZ(${TH / 2 + .5}px)`), bk = mk(back, `rotateY(180deg) translateZ(${TH / 2 + .5}px)`);
  const shadow = D(p3d, { width: '640px', height: '200px', display: 'none' });
  shadow.appendChild(shadowCanvas());
  // st: {x,y,z,rx,ry,rz,s,op,sweep,sq}
  function apply(st) {
    if (!(st.op > 0.003)) { show(root, 0); show(shadow, 0); return; }
    show(root, 1);
    root.style.opacity = st.op;
    root.style.transform = `translate3d(${st.x}px,${st.y}px,${st.z || 0}px) translate(-50%,-50%) rotateZ(${st.rz || 0}deg) rotateX(${st.rx || 0}deg) rotateY(${st.ry || 0}deg) scale(${(st.s) * (st.sq ? st.sq[0] : 1)},${(st.s) * (st.sq ? st.sq[1] : 1)})`;
    const rx = st.rx || 0, ry = st.ry || 0;
    const a = (((ry % 360) + 540) % 360) - 180;       // 0 = front facing
    const faces = [[fr, a], [bk, (((a + 180) % 360) + 540) % 360 - 180]];
    for (const [f, fa] of faces) {
      const vis = Math.cos(fa * Math.PI / 180);
      const fpos = 0.8 - fa / 58 + rx / 120;
      f.sp.style.backgroundPosition = `${(1.5 - fpos) * 50}% 0`;
      f.sp.style.backgroundImage = `linear-gradient(${105 + rx * .6}deg,rgba(255,255,255,0) 36%,rgba(255,255,255,.55) 50%,rgba(255,255,255,0) 64%)`;
      f.sp.style.opacity = (.16 + .2 * Math.abs(Math.sin(fa * Math.PI / 90))) * clamp(vis * 2 + .3);
      const sp = st.sweep == null ? 2 : st.sweep;
      if (sp >= -0.2 && sp <= 1.2) { f.sw.style.opacity = .9 * Math.sin(clamp(sp) * Math.PI); f.sw.style.backgroundImage = 'linear-gradient(105deg,rgba(255,255,255,0) 44%,rgba(255,255,255,.95) 50%,rgba(255,255,255,0) 56%)'; f.sw.style.backgroundPosition = `${(1.5 - lerp(1.15, -.15, sp)) * 50}% 0`; } else f.sw.style.opacity = 0;
    }
    // shadow: ellipse on the "floor" below the card, shrinking as the card turns edge-on, fading as it gets closer to camera
    if (st.noshadow) { show(shadow, 0); return; }
    show(shadow, 1);
    const wid = Wd * st.s * (0.35 + 0.65 * Math.abs(Math.cos(ry * Math.PI / 180))) * (1 + (st.z || 0) / 1800);
    const sy = st.y + Hd * st.s * .5 + 110 * st.s + 40;
    put(shadow, st.x, sy, { sx: wid / 640, sy: (wid / 640) * .55, op: .8 * st.op * clamp(1.15 - (st.z || 0) / 900) * (st.shadowK == null ? 1 : st.shadowK) });
  }
  return { root, apply, Wd, Hd };
}
function shadowCanvas() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 200; Object.assign(c.style, { left: 0, top: 0 });
  const x = c.getContext('2d'); x.translate(320, 100); x.scale(1, .31);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 320); g.addColorStop(0, 'rgba(8,3,30,.78)'); g.addColorStop(.5, 'rgba(8,3,30,.42)'); g.addColorStop(1, 'rgba(8,3,30,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 320, 0, 7); x.fill(); return c;
}
const hero = makeCard('hello', 'back', 760);

// ---------- icons ----------
const ICON = {
  phone: '<rect x="14" y="4" width="20" height="40" rx="6"/><line x1="21" y1="38" x2="27" y2="38"/>',
  hub: '<circle cx="24" cy="24" r="6"/><circle cx="8" cy="10" r="4"/><circle cx="40" cy="10" r="4"/><circle cx="24" cy="42" r="4"/><line x1="12" y1="13" x2="19" y2="20"/><line x1="36" y1="13" x2="29" y2="20"/><line x1="24" y1="30" x2="24" y2="38"/>',
  team: '<circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 40c0-8 5-12 12-12s12 4 12 12"/><path d="M30 29c7-2 13 2 13 10"/>',
  contacts: '<circle cx="24" cy="15" r="8"/><path d="M8 42c0-10 7-15 16-15s16 5 16 15"/>',
  hook: '<path d="M16 14l-9 10 9 10"/><path d="M32 14l9 10-9 10"/><line x1="27" y1="10" x2="21" y2="38"/>',
  csv: '<rect x="6" y="8" width="36" height="32" rx="5"/><line x1="6" y1="19" x2="42" y2="19"/><line x1="6" y1="30" x2="42" y2="30"/><line x1="21" y1="8" x2="21" y2="40"/>'
};
const svgIcon = (k, c, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 48 48" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="position:static">${ICON[k]}</svg>`;

// ---------- phone ----------
function makePhone(parent) {
  const root = D(parent, { width: '440px', height: '900px', borderRadius: '96px', background: '#07050C', boxShadow: `0 0 0 3px ${HAIR},0 0 0 12px #0E0A16,0 50px 90px rgba(0,0,0,.55)`, display: 'none' });
  const scr = D(root, { left: '14px', top: '14px', width: '412px', height: '872px', borderRadius: '82px', overflow: 'hidden', background: PLUM });
  // idle
  const idle = D(scr, { width: '412px', height: '872px', background: 'radial-gradient(ellipse at 50% 28%,#3A1FA8 0%,#1B1238 45%,#0E0A18 100%)' });
  const clock = T(idle, '9:41', 'h', { left: '0', top: '210px', width: '412px', textAlign: 'center', fontSize: '150px', fontWeight: 300, letterSpacing: '-.05em', color: LIGHT, opacity: .92 });
  const rings = [0, 1, 2].map(() => D(idle, { left: '206px', top: '520px', width: '150px', height: '150px', borderRadius: '50%', border: `3px solid ${LAV}`, opacity: 0 }));
  // contact
  const con = D(scr, { width: '412px', height: '872px', background: PLUM, opacity: 0 });
  const cardImg = D(con, { left: '36px', top: '150px', width: '340px', height: '193px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 14px 30px rgba(0,0,0,.5)' }); IM(cardImg, 'hello', { width: '100%', height: '100%' });
  const nm = T(con, 'Your name', 'ui', { left: '0', top: '362px', width: '412px', textAlign: 'center', fontSize: '31px', fontWeight: 650, letterSpacing: '-.02em', color: LIGHT });
  const rl = T(con, 'Your role · Your company', 'ui', { left: '0', top: '408px', width: '412px', textAlign: 'center', fontSize: '19px', color: MUTED });
  const b1 = T(con, 'Save contact', 'ui pill', { left: '28px', top: '462px', width: '188px', height: '56px', lineHeight: '56px', textAlign: 'center', fontSize: '21px', fontWeight: 650, background: VIOLET, color: '#fff' });
  const b2 = T(con, 'Share yours', 'ui pill', { left: '228px', top: '462px', width: '156px', height: '56px', lineHeight: '52px', textAlign: 'center', fontSize: '21px', fontWeight: 600, border: `2px solid #6A6280`, color: LIGHT });
  const r1 = T(con, 'Portfolio<span style="float:right;color:#9A93A8">›</span>', 'ui', { left: '28px', top: '548px', width: '356px', height: '62px', borderRadius: '22px', background: PANEL, border: `1.5px solid ${HAIR}`, padding: '0 22px', lineHeight: '59px', fontSize: '21px', fontWeight: 550 });
  const r2 = T(con, 'Book a call<span style="float:right;color:#9A93A8">›</span>', 'ui', { left: '28px', top: '622px', width: '356px', height: '62px', borderRadius: '22px', background: PANEL, border: `1.5px solid ${HAIR}`, padding: '0 22px', lineHeight: '59px', fontSize: '21px', fontWeight: 550 });
  const toast = D(scr, { left: '56px', top: '70px', width: '300px', height: '58px', borderRadius: '29px', background: PANEL2, border: `1.5px solid ${HAIR}`, boxShadow: '0 10px 24px rgba(0,0,0,.5)', opacity: 0 });
  D(toast, { left: '12px', top: '10px', width: '36px', height: '36px', borderRadius: '50%', background: VIOLET }, '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="position:static"><path d="M10 18.5l5.5 5.5L26 13"/></svg>');
  T(toast, 'Contact saved', 'ui', { left: '60px', top: '0', lineHeight: '56px', fontSize: '22px', fontWeight: 650, color: LIGHT });
  // form
  const form = D(scr, { width: '412px', height: '872px', background: PLUM, opacity: 0 });
  T(form, 'Share yours', 'ui', { left: '0', top: '96px', width: '412px', textAlign: 'center', fontSize: '36px', fontWeight: 650, letterSpacing: '-.03em' });
  const fields = [['Name', 'Sam Rivera', 190], ['Email', 'sam@harborvale.co', 300], ['Company', 'Harbor & Vale', 410]].map(([lab, val, y]) => {
    T(form, lab, 'mono', { left: '30px', top: (y - 6) + 'px', fontSize: '14px', color: MUTED, letterSpacing: '.08em', textTransform: 'uppercase' });
    const box = D(form, { left: '28px', top: (y + 18) + 'px', width: '356px', height: '64px', borderRadius: '18px', background: PANEL, border: `2px solid ${HAIR}` });
    const tx = T(box, '', 'ui', { left: '20px', top: '0', lineHeight: '60px', fontSize: '23px', fontWeight: 500, color: LIGHT });
    return { box, tx, val };
  });
  const send = T(form, 'Send', 'ui pill', { left: '28px', top: '558px', width: '356px', height: '64px', lineHeight: '64px', textAlign: 'center', fontSize: '23px', fontWeight: 650, background: LAV, color: INK });
  const thanks = D(form, { width: '412px', height: '872px', background: PLUM, opacity: 0 });
  D(thanks, { left: '146px', top: '280px', width: '120px', height: '120px', borderRadius: '50%', background: VIOLET }, '<svg width="120" height="120" viewBox="0 0 36 36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="position:static"><path d="M10 18.5l5.5 5.5L26 13"/></svg>');
  T(thanks, 'Thanks, you’re in.', 'ui', { left: '0', top: '440px', width: '412px', textAlign: 'center', fontSize: '32px', fontWeight: 650, letterSpacing: '-.02em' });
  // chrome
  D(scr, { left: '146px', top: '16px', width: '120px', height: '34px', borderRadius: '17px', background: '#000' });
  T(scr, '9:41', 'ui', { left: '44px', top: '17px', fontSize: '20px', fontWeight: 650, color: LIGHT });
  D(scr, { left: '320px', top: '24px', width: '46px', height: '18px', borderRadius: '6px', border: '2px solid #fffc' }, '<div style="left:3px;top:3px;width:30px;height:8px;border-radius:2px;background:#fffc"></div>');
  return { root, scr, idle, rings, con, cardImg, nm, rl, b1, b2, r1, r2, toast, form, fields, send, thanks };
}
// phone state: pt = seconds since "contact saved" (negative = idle)
function phoneContact(P, tc, tb) {   // tc: time since tap, tb: time since Saved
  P.idle.style.opacity = tc < 0.05 ? 1 : 0;
  const ct = clamp(tc - .12, -1, 9), e = spring(ct, 16, .85);
  P.con.style.opacity = tc > .05 ? 1 : 0;
  P.con.style.transform = `translateY(${(1 - e) * 70}px)`; P.con.style.opacity = tc > .1 ? clamp(ct * 8 + .2) : 0;
  const tt = spring(tc, 18, .62); P.toast.style.opacity = tc > 0 ? 1 : 0; P.toast.style.transform = `translateY(${(1 - tt) * -120}px) scale(${.8 + .2 * tt})`;
  const sv = tb > 0; P.b1.textContent = sv ? 'Saved ✓' : 'Save contact'; P.b1.style.background = sv ? LAV : VIOLET; P.b1.style.color = sv ? INK : '#fff';
  const pop = spring(tb, 24, .5); P.b1.style.transform = sv ? `scale(${1 + .14 * Math.sin(clamp(tb * 6) * Math.PI)})` : 'none';
}
function phoneForm(P, tf) {  // tf: seconds since form start
  P.form.style.opacity = 1;
  const sched = [[0.05, .3], [.4, .65], [.75, 1.0]];
  P.fields.forEach((f, i) => { const [a, b] = sched[i]; const n = Math.round(f.val.length * clamp((tf - a) / (b - a))); const active = tf >= a && tf < b + .08; f.tx.textContent = f.val.slice(0, n) + (active && Math.floor(tf * 14) % 2 === 0 ? '|' : ''); f.box.style.borderColor = active ? VIOLET : HAIR; });
  const press = tf > 1.12; P.send.style.transform = `scale(${press ? 1 - .1 * Math.sin(clamp((tf - 1.12) * 8) * Math.PI) : 1})`; P.send.style.background = press && tf < 1.2 ? '#C9B8FF' : LAV;
  const th = tf > 1.2; P.thanks.style.opacity = th ? 1 : 0; P.thanks.style.transform = `scale(${lerp(.9, 1, spring(tf - 1.2, 22, .6))})`;
}

// ---------- scenes ----------
const S = [];
const sc = (a, b, l) => { const s = scene(a, b, l); S.push(s); return s; };
const BAR = 4 * B;

// ===== S1 PAPER CARDS ARE DEAD. (white label pill, DEAD in violet) =====
const s1 = sc(0, bt(6), 'HOOK');
const NAMES = ['Jordan Reyes', 'Sam Okafor', 'Priya Nair', 'Alex Moreau', 'Dana Whitfield', 'Chris Lindqvist', 'Maya Torres', 'Lee Park', 'Nico Brandt', 'Ana Costa'];
function paperHTML(i) {
  const v = i % 4, nm = NAMES[i % NAMES.length], ph = `(555) 01${(i * 37 % 90 + 10)}-${1000 + (i * 911) % 8999}`;
  const blk = v === 0 ? `<div style="left:232px;top:18px;width:46px;height:46px;border-radius:50%;background:#CFC9BE"></div>` : v === 1 ? `<div style="left:226px;top:18px;width:54px;height:28px;background:#CFC9BE"></div>` : v === 2 ? `<div style="left:0;top:0;width:12px;height:172px;background:#CFC9BE"></div>` : '';
  return `${blk}<div style="left:24px;top:30px;font:700 23px 'Inter Tight';color:#2A2530;white-space:nowrap">${nm}</div><div style="left:24px;top:62px;width:${90 + (i * 13) % 60}px;height:8px;background:#D5D0C6"></div><div style="left:24px;top:80px;width:${60 + (i * 7) % 90}px;height:8px;background:#E0DBD1"></div><div style="left:24px;top:132px;font:500 15px 'JetBrains Mono';color:#5B5566;white-space:nowrap">${ph}</div><div style="left:24px;top:110px;width:150px;height:6px;background:#DAD5CB"></div>`;
}
const R1 = rng(19);
const bgp = [];
for (let i = 0; i < 12; i++) { const e = D(s1.lo, { width: '300px', height: '172px', filter: 'blur(7px)' }, paperHTML(i), 'pp'); bgp.push({ e, x: 60 + R1() * 960, y0: -200 + R1() * 2000, v: 150 + R1() * 170, r0: R1() * 360, wr: (R1() - .5) * 40, s: .6 + R1() * .7, ph: R1() * 6 }); }
const s1pill = T(s1.hi, 'PAPER CARDS<br>ARE <span style="color:#5100FF">DEAD.</span>', 'h', { fontSize: '132px', background: LIGHT, color: INK, padding: '34px 56px 48px', borderRadius: '56px', textAlign: 'center', lineHeight: '.98' });
s1.update = t => {
  const fade = 1 - seg(t, bt(5), bt(6));
  for (const p of bgp) { const y = (p.y0 + p.v * t + 200) % 2300 - 200; put(p.e, p.x, y, { s: p.s, r: p.r0 + p.wr * t, sx: p.s * (.75 + .25 * Math.cos(t * .8 + p.ph)), sy: p.s, op: .5 * fade }); }
  put(s1pill, 540, 900, { s: lerp(1.15, 1, spring(t + .06, 24, .8)), op: t < bt(5) ? 1 : 0 });
};
// ===== S2 You met 40. You kept 3. =====
const s2 = sc(bt(5), bt(11), 'THE PROBLEM');
const s2t = T(s2.lo, 'You met 40.<br>You kept <span class="ib">40</span>.', 'h', { fontSize: '150px', textAlign: 'center', lineHeight: '1.08' });
const s2n = s2t.querySelector('span');
s2.update = t => {
  const a = t - bt(5);
  put(s2t, 540, 900, { s: lerp(1.15, 1, spring(a, 24, .8)), op: 1 });
  const c0 = bt(6.5), c1 = bt(8.5);
  const v = t < c0 ? 40 : Math.round(lerp(40, 3, easeOut(seg(t, c0, c1))));
  const done = t >= c1;
  s2n.textContent = String(v); s2n.style.color = done ? RED : LIGHT;
  s2n.style.transform = done ? `scale(${lerp(1.15, 1, spring(t - c1, 26, .6))})` : 'none';
};
// ===== S3 Introducing penpal =====
const s3 = sc(bt(11), bt(16), 'INTRODUCING');
const s3a = T(s3.hi, 'Introducing', 'serif', { fontSize: '150px', color: '#C9B8FF', lineHeight: '1' });
const wm = IM(s3.hi, 'logo', { width: '470px' });
s3.update = t => {
  const a = t - bt(13), b = t - bt(14);
  put(s3a, 540, 400, { s: a < 0 ? 0 : lerp(1.25, 1, spring(a, 24, .8)), op: a < 0 ? 0 : 1 });
  put(wm, 540, 1280, { s: b < 0 ? 0 : lerp(1.25, 1, spring(b, 24, .8)), op: b < 0 ? 0 : 1 });
};
// ===== S4 + S5: one phone =====
const sp = sc(bt(16), bt(42), 'PHONE');
const phA = makePhone(sp.lo), phB = makePhone(sp.lo);
const TAP = bt(20), SAVED = bt(31), PAN = bt(34);
const sp4 = T(sp.hi, 'Tap. Scan.<br>Or share a link.', 'h', { fontSize: '118px', textAlign: 'center', lineHeight: '.98' });
const spPill = T(sp.hi, '<span style="color:#5100FF">No app</span> on either side.', 'h2', { fontSize: '60px', background: LIGHT, color: INK, padding: '16px 48px 30px', borderRadius: '9999px' });
const sp5a = T(sp.hi, 'They save <span class="serif" style="color:#C9B8FF;font-size:1.15em">you.</span>', 'h', { fontSize: '150px' });
const sp5b = T(sp.hi, 'You get<br>them <span class="serif" style="color:#C9B8FF;font-size:1.15em">back.</span>', 'h', { fontSize: '128px', textAlign: 'center', lineHeight: '.92' });
const tileScan = D(sp.hi, { width: '270px', height: '200px', borderRadius: '34px', background: PANEL, border: `2px solid ${HAIR}` }, `<div style="position:static;margin:26px auto 0;width:84px;height:84px"><svg width="84" height="84" viewBox="0 0 48 48" fill="none" stroke="${LAV}" stroke-width="3.2" stroke-linecap="round" style="position:static"><path d="M6 17V8a2 2 0 0 1 2-2h9M31 6h9a2 2 0 0 1 2 2v9M42 31v9a2 2 0 0 1-2 2h-9M17 42H8a2 2 0 0 1-2-2v-9"/><rect x="15" y="15" width="7" height="7"/><rect x="26" y="15" width="7" height="7"/><rect x="15" y="26" width="7" height="7"/><path d="M27 28h6v5h-6z"/></svg></div><div class="ui" style="position:static;text-align:center;font-size:40px;font-weight:650;letter-spacing:-.02em;margin-top:8px">Scan</div>`);
const tileLink = D(sp.hi, { width: '270px', height: '200px', borderRadius: '34px', background: PANEL, border: `2px solid ${HAIR}` }, `<div style="position:static;margin:26px auto 0;width:84px;height:84px"><svg width="84" height="84" viewBox="0 0 48 48" fill="none" stroke="${LAV}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="position:static"><path d="M20 28l8-8"/><path d="M22 14l3-3a8 8 0 0 1 11 11l-3 3"/><path d="M26 34l-3 3a8 8 0 0 1-11-11l3-3"/></svg></div><div class="ui" style="position:static;text-align:center;font-size:40px;font-weight:650;letter-spacing:-.02em;margin-top:8px">Link</div>`);
const rip = [0, 1, 2].map(() => D(sp.lo, { width: '300px', height: '300px', borderRadius: '50%', border: `6px solid ${LAV}`, opacity: 0 }));
const whipX = track(0, [[PAN - .04, -1300, 20, .88]]);
function phoneForm3(P, tf) {
  P.form.style.opacity = 1;
  const sched = [[0, .35], [.4, .95], [1.0, 1.5]];
  P.fields.forEach((f, i) => { const [a, b] = sched[i]; const n = Math.round(f.val.length * clamp((tf - a) / (b - a))); const active = tf >= a && tf < b + .1; f.tx.textContent = f.val.slice(0, n); f.box.style.borderColor = active ? VIOLET : HAIR; });
  const press = tf > 1.65; P.send.style.transform = `scale(${press ? 1 - .08 * Math.sin(clamp((tf - 1.65) * 8) * Math.PI) : 1})`;
  const th = tf > 1.75; P.thanks.style.opacity = th ? 1 : 0; P.thanks.style.transform = `scale(${lerp(.92, 1, spring(tf - 1.75, 22, .7))})`;
}
sp.update = t => {
  const ent = spring(t - bt(16), 14, .85), ps = spring(t - bt(29), 14, .9);
  // S4 pose: left; S5 pose: centred and larger
  const ax = lerp(540, 400, ent) , ay = lerp(2300, 1057, ent), as = 1.15;
  const x4 = ax, s5 = lerp(as, 1.32, ps), x5 = lerp(x4, 540, ps), y5 = lerp(ay, 1134, ps);
  const pan = t > PAN - .1 ? whipX(t) : 0;
  show(phA.root, 1); show(phB.root, t > PAN - .1);
  put(phA.root, x5 + pan, y5, { s: s5 });
  put(phB.root, 540 + 1300 + pan, 1134, { s: 1.32 });
  phoneContact(phA, t - TAP, t - SAVED);
  phoneForm3(phB, t - (PAN + bt(.7)));
  // text blocks (one change at a time)
  const in4 = t < bt(29), in5a = t >= bt(29) && t < PAN, in5b = t >= PAN;
  const a4 = t - bt(16) - .1, a5a = t - bt(29), a5b = t - PAN;
  put(sp4, 540, 380, { s: lerp(1.15, 1, spring(a4, 24, .8)), op: in4 && a4 > 0 ? 1 : 0 });
  const pa = t - bt(25.8);
  put(spPill, 540, 1430, { s: pa < 0 ? 0 : lerp(1.2, 1, spring(pa, 24, .75)), op: in4 && pa > 0 ? 1 : 0 });
  put(sp5a, 540, 380, { s: lerp(1.15, 1, spring(a5a, 24, .8)), op: in5a ? 1 : 0 });
  put(sp5b, 540, 400, { s: lerp(1.15, 1, spring(a5b, 24, .8)), op: in5b ? 1 : 0 });
  // icons: one after the other, beside the phone
  const ta = t - bt(22), tb = t - bt(24);
  put(tileScan, 850, 840, { s: ta < 0 ? 0 : spring(ta, 22, .6), op: in4 && ta > 0 ? 1 : 0 });
  put(tileLink, 850, 1090, { s: tb < 0 ? 0 : spring(tb, 22, .6), op: in4 && tb > 0 ? 1 : 0 });
  rip.forEach((e, i) => { const d = t - TAP - i * .1, p = clamp(d / .55); put(e, 400, 830, { s: .3 + easeOut(p) * 2.6, op: d < 0 || t > bt(24) ? 0 : (1 - p) * .85 }); });
};
// ===== S6 Straight to your list =====
const s6 = sc(bt(42), bt(50), 'YOUR LIST');
const LROWS = [['face1', 'Recruiter · Harbor & Vale', 'via card tap · 9:41', 'HubSpot'], ['face2', 'Designer · Orbit Studio', 'via QR code · 10:15', 'CSV'], ['face3', 'Founder · Atlântico Foods', 'via card tap · 11:02', 'Webhook']];
const s6h = T(s6.hi, 'Straight to<br>your <span class="serif" style="color:#C9B8FF;font-size:1.15em">list.</span>', 'h', { fontSize: '156px', textAlign: 'center', lineHeight: '.92' });
const lrows = LROWS.map((L, i) => {
  const r = D(s6.lo, { height: '124px' }, null, 'row');
  const f = D(r, { left: '16px', top: '14px', width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', border: `3px solid ${LAV}` }); IM(f, L[0], { width: '100%', height: '100%' });
  T(r, L[1], 'ui', { left: '128px', top: '20px', fontSize: '37px', fontWeight: 620, letterSpacing: '-.02em', color: LIGHT });
  T(r, L[2], 'mono', { left: '128px', top: '72px', fontSize: '24px', color: MUTED });
  const tag = T(r, L[3], 'mono pill', { left: '720px', top: '34px', height: '56px', lineHeight: '52px', padding: '0 26px', fontSize: '26px', fontWeight: 500, background: PANEL2, border: `2px solid ${VIOLET}`, color: '#C9B8FF' });
  return { r, tag, t0: bt(44.2) + i * bt(1.2) };
});
s6.update = t => {
  const d = t - bt(42);
  put(s6h, 540, 440, { s: lerp(1.15, 1, spring(d, 24, .8)), op: 1 });
  lrows.forEach((o, i) => {
    const dd = t - o.t0, p = dd < 0 ? 0 : spring(dd, 20, .75);
    put(o.r, 540 + (1 - p) * 1300, 840 + i * 160, { s: 1, op: dd < 0 ? 0 : 1 });
    const td = dd - .22; o.tag.style.transform = `scale(${td < 0 ? 0 : spring(td, 24, .7)})`; o.tag.style.opacity = td < 0 ? 0 : 1;
  });
};
// ===== S7 NETWORK =====
const s7 = sc(bt(50), bt(60), 'YOUR NETWORK');
const s7a = T(s7.hi, 'Your network.', 'h', { fontSize: '158px', textShadow: '0 4px 40px #0B0912,0 0 12px #0B0912' });
const s7b = T(s7.hi, 'Never lost.', 'serif', { fontSize: '230px', color: '#C9B8FF', lineHeight: '1', textShadow: '0 4px 40px #0B0912,0 0 12px #0B0912' });
s7.update = t => {
  const a = t - (bt(50) + .35), b = t - bt(55);
  put(s7a, 540, 340, { s: a < 0 ? 0 : lerp(1.15, 1, spring(a, 24, .8)), op: a < 0 ? 0 : 1 });
  put(s7b, 540, 560, { s: b < 0 ? 0 : lerp(1.2, 1, spring(b, 24, .8)), op: b < 0 ? 0 : 1 });
};
const TOFF = []; for (let i = 0; i < 6; i++) { const ang = (-90 + i * 60) * Math.PI / 180; TOFF.push([Math.cos(ang) * 330, Math.sin(ang) * 330 * (i % 3 === 0 ? 1 : .82)]); }
const netC = document.createElement('canvas'); netC.width = W; netC.height = H; netLayer.appendChild(netC); const nctx = netC.getContext('2d');
const glowS = document.createElement('canvas'); glowS.width = glowS.height = 64; { const g = glowS.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(165,139,250,.9)'); gr.addColorStop(.35, 'rgba(120,80,255,.35)'); gr.addColorStop(1, 'rgba(81,0,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
const faceImgs = ['face1', 'face2', 'face3'].map(k => { const i = new Image(); i.src = IMG[k]; decodes.push(i.decode().catch(() => {})); return i; });
const N0 = bt(50);
const NODES = [];
{
  const R = rng(1234);
  NODES.push({ x: 0, y: 0, gen: 0, p: -1, birth: N0 - 1, r: 20 });
  const gens = [[0]];
  gens.push(TOFF.map(([dx, dy], i) => { NODES.push({ x: dx, y: dy, gen: 1, p: 0, birth: N0 + .3 + i * .05, r: 16 }); return NODES.length - 1; }));
  for (let g = 2; g <= 9; g++) {
    const cur = [];
    for (const pi of gens[g - 1]) {
      const pn = NODES[pi], gp = NODES[pn.p];
      const base = Math.atan2(pn.y - gp.y, pn.x - gp.x);
      const k = g <= 3 ? 3 : (R() < .55 ? 2 : 3);
      for (let c = 0; c < k; c++) {
        for (let tr = 0; tr < 8; tr++) {
          const ang = base + (R() - .5) * 2.4, dist = 130 + R() * 130;
          const x = pn.x + Math.cos(ang) * dist, y = pn.y + Math.sin(ang) * dist;
          if (Math.hypot(x, y) > 1800) continue;
          if (NODES.some(n => Math.hypot(n.x - x, n.y - y) < 92)) continue;
          NODES.push({ x, y, gen: g, p: pi, birth: N0 + .8 + (g - 2) * .4 + R() * .3, r: 6 + R() * 6, face: R() < .1 ? Math.floor(R() * 3) : -1 });
          cur.push(NODES.length - 1); break;
        }
      }
    }
    gens.push(cur);
  }
  for (let i = 0; i < 3; i++) NODES[1 + i].face = i;
}
const LINKS = []; { const R = rng(55); NODES.forEach((n, i) => { if (i < 2) return; for (let j = 1; j < i; j++) { const m = NODES[j]; if (j !== n.p && Math.hypot(m.x - n.x, m.y - n.y) < 175 && R() < .22) LINKS.push([j, i]); } }); }
const zoomK = kf([[bt(50), 1], [bt(51.5), 1], [bt(59), .4, ease]]);
const FLY = ['bonjour', 'azure'].map((nm, i) => ({ c: makeCard(nm, 'back', 500), t0: bt(53 + i * 3), y0: [820, 1260][i], y1: [1120, 900][i], dir: i % 2 ? 1 : -1 }));
const COLL0 = bt(60), COLL1 = bt(60) + .5;
function drawNet(t) {
  const z = zoomK(Math.min(t, bt(59) + 3));
  nctx.clearRect(0, 0, W, H);
  const cx = 540, cy = 1020;
  const pos = n => { const k = easeIn(seg(t, COLL0 + (9 - n.gen) * .012, COLL1)); return [lerp(cx + n.x * z, cx, k), lerp(cy + n.y * z, cy, k), k]; };
  nctx.lineCap = 'round';
  const drawEdge = (a, b, bb, w, al) => { const p = easeOut(seg(t, bb, bb + .3)); if (p <= 0) return; const A = pos(a), Bp = pos(b); nctx.strokeStyle = `rgba(165,139,250,${al * (1 - Math.max(A[2], Bp[2]) * .8)})`; nctx.lineWidth = w; nctx.beginPath(); nctx.moveTo(A[0], A[1]); nctx.lineTo(lerp(A[0], Bp[0], p), lerp(A[1], Bp[1], p)); nctx.stroke(); };
  for (const n of NODES) if (n.p >= 0) drawEdge(NODES[n.p], n, n.birth, Math.max(1.6, 4 * z), .6);
  for (const [a, b] of LINKS) drawEdge(NODES[a], NODES[b], Math.max(NODES[a].birth, NODES[b].birth) + .1, Math.max(1.2, 2.4 * z), .28);
  for (const n of NODES) {
    const d = t - n.birth; if (d < 0) continue;
    const [x, y, k] = pos(n); const pop = spring(d - .15, 22, .5) * (1 - k * .7);
    const rr = (n.face >= 0 ? 30 : n.r) * Math.max(.55, z * 1.5) * pop;
    if (rr <= .1) continue;
    const gs = rr * 6; nctx.globalAlpha = .9; nctx.drawImage(glowS, x - gs / 2, y - gs / 2, gs, gs); nctx.globalAlpha = 1;
    if (n.face >= 0) { nctx.save(); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.clip(); nctx.drawImage(faceImgs[n.face], x - rr, y - rr, rr * 2, rr * 2); nctx.restore(); nctx.strokeStyle = LAV; nctx.lineWidth = Math.max(2, rr * .12); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.stroke(); }
    else { nctx.fillStyle = n.gen === 1 ? '#fff' : (n.gen % 2 ? '#C9B8FF' : LAV); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.fill(); }
  }
}
// ===== S8 CTA =====
const s8 = sc(bt(60), 31, 'PENPAL');
const s8t = T(s8.hi, 'Turn every hello<br>into a <span class="serif" style="color:#C9B8FF;font-size:1.2em">connection.</span>', 'h', { fontSize: '120px', textAlign: 'center', lineHeight: '1.02' });
const cta = T(s8.hi, 'Create your free card', 'ui pill', { fontSize: '46px', fontWeight: 650, letterSpacing: '-.025em', background: LAV, color: INK, padding: '0 72px', height: '124px', lineHeight: '122px' });
const urlEl = T(s8.hi, 'penpal.cards', 'mono', { fontSize: '44px', fontWeight: 500, color: LIGHT, letterSpacing: '.04em' });
s8.update = t => {
  const a = t - bt(61), c = t - bt(63), u = t - bt(64);
  put(s8t, 540, 400, { s: a < 0 ? 0 : lerp(1.12, 1, spring(a, 24, .8)), op: a < 0 ? 0 : 1 });
  put(cta, 540, 1250, { s: c < 0 ? 0 : lerp(.8, 1, spring(c, 22, .65)), op: c < 0 ? 0 : 1 });
  put(urlEl, 540, 1395, { op: u < 0 ? 0 : 1, s: 1 });
};

// ---------- hero card timeline ----------
function heroState(t) {
  const st = { x: 540, y: 830, z: 0, rx: 0, ry: 0, rz: 0, s: 1, op: 0, sweep: 2 };
  if (t < bt(11)) return st;
  const L1 = bt(12.2);
  if (t < L1) {
    const k = seg(t, bt(11), L1);
    st.op = 1; st.z = lerp(1700, 0, easeBack(k)); st.ry = lerp(540, 0, easeBack(k)); st.rx = lerp(-25, -4, k); st.rz = lerp(25, -3, easeBack(k));
    st.y = 830 + lerp(-120, 0, k); st.noshadow = k < .5; st.shadowK = k; return st;
  }
  if (t < bt(16)) {
    st.op = 1; st.y = 830 + Math.sin(t * 1.6) * 6; st.rx = -4; st.ry = Math.sin(t * 1.2) * 5; st.rz = -3;
    st.sweep = seg(t, L1 + .03, L1 + .6); return st;
  }
  if (t < bt(21.5)) {                 // tap on the phone
    const a = t - bt(16);
    const pe = spring(a, 14, .85);
    st.op = 1; st.s = lerp(1, .58, pe); st.x = lerp(540, 400, pe);
    const dip = spring(t - bt(19), 20, .8);
    st.y = lerp(lerp(830, 650, pe), 835, dip); st.rx = lerp(lerp(-4, -14, pe), 50, dip); st.rz = lerp(-3, 0, pe);
    st.sq = [1, t >= TAP ? 1 - .1 * Math.sin(clamp((t - TAP) * 9) * Math.PI) : 1];
    if (t >= TAP + .12) { const e = easeIn(seg(t, TAP + .12, TAP + .36)); st.x = lerp(400, 1500, e); st.rz = 26 * e; st.y = 835 - 160 * e; st.rx = 50; }
    st.noshadow = true; return st;
  }
  if (t < bt(50)) return st;
  if (t < bt(60)) {                   // NETWORK root
    const d = t - bt(50);
    st.op = 1; st.x = 540; st.y = 1020; st.s = spring(d, 16, .7) * lerp(.46, .26, ease(seg(t, bt(51), bt(53)))); st.ry = Math.sin(t * 1.4) * 14 + d * 30; st.rx = Math.sin(t * 1.1) * 5;
    st.sweep = (d * .5) % 1.3 - .1; st.shadowK = .5; return st;
  }
  const land = bt(60) + .5, e = spring(t - land, 14, .55);
  st.op = 1; st.x = 540; st.y = t < land ? 1020 : lerp(1020, 800, spring(t - land, 14, .8)); st.s = t < land ? .26 : lerp(.26, .8, e);
  st.ry = t < land ? (t - bt(50)) * 30 : lerp(360, 0, spring(t - land, 10, .85)); st.rx = -5; st.rz = lerp(-8, -3, e);
  st.sweep = seg(t, land + .1, land + .7); st.shadowK = 1; return st;
}
// ---------- seek ----------
window.VIDEO = { w: W, h: H, duration: DUR };
function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  for (const s of S) { const on = t >= s.start && t < s.end; show(s.lo, on); show(s.hi, on); if (on) s.update(t); }
  const gOn = (t >= bt(11) && t < bt(16)) ? 1 : (t >= bt(60) ? 1 : 0);
  put(glow, 540, t >= bt(60) ? 830 : 830, { op: gOn * clamp(t >= bt(60) ? (t - bt(60) - .3) / .5 : (t < bt(12) ? (t - bt(11)) / .3 : t > bt(15.5) ? (bt(16) - t) / .5 : 1)) });
  const netOn = t >= bt(50) && t < bt(60) + .8; show(netLayer, netOn); if (netOn) drawNet(t);
  hero.apply(heroState(t));
  FLY.forEach((f, i) => {
    const d = (t - f.t0) / 1.6, st = { op: 0 };
    if (d >= 0 && d <= 1) { const e = ease(d); Object.assign(st, { op: 1, x: lerp(f.dir > 0 ? -300 : 1380, f.dir > 0 ? 1380 : -300, e), y: lerp(f.y0, f.y1, e), z: Math.sin(d * Math.PI) * 280 - 60, rx: 12 * Math.sin(d * 5 + i), ry: 360 * d * f.dir + 20, rz: lerp(-15, 15, d) * f.dir, s: 1, sweep: d, noshadow: true }); }
    f.c.apply(st);
  });
  if (!(t >= bt(1) && t < bt(2))) { }
}
await Promise.all(decodes);
await document.fonts.ready;
await Promise.all([...document.fonts].map(f => f.load().catch(() => {})));
window.seek = seek;
seek(0);
// ---------- preview mode ----------
if (!RENDER) {
  const ctl = document.getElementById('ctl'); ctl.style.display = 'flex';
  const fit = () => { const k = Math.min(innerWidth / W, (innerHeight - 44) / H); stage.style.transform = `scale(${k})`; };
  fit(); addEventListener('resize', fit);
  let buf, ac, src, startAt = 0, offset = 0, playing = false;
  const sl = document.getElementById('sc'), tl = document.getElementById('tl'), btn = document.getElementById('pp');
  async function play() { ac = ac || new AudioContext(); if (!buf) { const off = new OfflineAudioContext(2, Math.ceil(48000 * DUR), 48000); await window.buildAudio(off); buf = await off.startRendering(); } src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0, offset % DUR); startAt = ac.currentTime; playing = true; btn.textContent = 'pause'; }
  function pause() { if (!playing) return; offset += ac.currentTime - startAt; src.stop(); playing = false; btn.textContent = 'play'; }
  const now = () => playing ? (offset + ac.currentTime - startAt) % DUR : offset;
  btn.onclick = () => playing ? pause() : play();
  sl.oninput = () => { const was = playing; if (was) pause(); offset = +sl.value; if (was) play(); };
  (function loop() { const t = now(); seek(t); if (document.activeElement !== sl) sl.value = t; tl.textContent = t.toFixed(2); requestAnimationFrame(loop); })();
}
})();
