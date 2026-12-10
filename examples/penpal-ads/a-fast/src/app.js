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

// ---------- layers ----------
const bgEl = D(stage, { width: W + 'px', height: H + 'px' });
const gridEl = D(stage, { width: W + 'px', height: H + 'px', backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(255,255,255,.05) 1.5px,transparent 1.5px)', backgroundSize: '90px 90px' });
const cam = D(stage, { width: W + 'px', height: H + 'px' });
const camLo = D(cam, { width: W + 'px', height: H + 'px' });
const netLayer = D(cam, { width: W + 'px', height: H + 'px', display: 'none' });
const p3d = D(cam, { width: W + 'px', height: H + 'px', perspective: '1600px', perspectiveOrigin: '540px 960px', pointerEvents: 'none' });
const camHi = D(cam, { width: W + 'px', height: H + 'px' });
const floodEl = D(stage, { width: W + 'px', height: H + 'px', display: 'none' });
const wipeEls = [];
const hud = D(stage, { width: W + 'px', height: H + 'px' });
const flashEl = D(stage, { width: W + 'px', height: H + 'px', background: '#fff', opacity: 0 });
const vig = D(stage, { width: W + 'px', height: H + 'px', background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,.42) 100%)' });
const grains = [];
{ for (let g = 0; g < 4; g++) { const c = document.createElement('canvas'); c.width = 270; c.height = 480; Object.assign(c.style, { width: W + 'px', height: H + 'px', opacity: .075, display: 'none', imageRendering: 'auto' }); const x = c.getContext('2d'), id = x.createImageData(270, 480), r = rng(900 + g); for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); stage.appendChild(c); grains.push(c); } }

function scene(start, end, label) { const s = { start, end, label, lo: D(camLo, { width: W + 'px', height: H + 'px', display: 'none' }), hi: D(camHi, { width: W + 'px', height: H + 'px', display: 'none' }) }; return s; }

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
  const fields = [['Name', 'Their name', 190], ['Email', 'name@example.com', 300], ['Company', 'Harbor & Vale', 410]].map(([lab, val, y]) => {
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
const BGS = [[0, DEEP], [3.4286, DEEP], [4.2857, 'radial-gradient(circle at 50% 46%,#6A22FF 0%,#4F00F5 38%,#2A0090 100%)'], [6.0, VIOLET], [7.2857, PLUM], [8.5714, LAV], [9.4286, 'radial-gradient(ellipse at 50% 78%,#2A0F8F 0%,#0B0912 62%)'], [10.7143, 'radial-gradient(ellipse at 50% 60%,#2B1366 0%,#130F1A 65%)'], [13.2857, 'radial-gradient(ellipse at 50% 20%,#27125E 0%,#130F1A 60%)'], [17.5714, 'radial-gradient(ellipse at 50% 55%,#2B1366 0%,#130F1A 62%)'], [21.0, DEEP], [25.2857, 'radial-gradient(ellipse at 50% 44%,#34188A 0%,#130F1A 58%,#0B0912 100%)']];
const GRIDON = [[0, .9], [3.4286, .5], [4.2857, .55], [6.0, .6], [7.2857, .9], [8.5714, 0], [9.4286, .9], [13.2857, .8], [21.0, .5], [25.2857, .5]];
const stepVal = (arr, t) => { let v = arr[0][1]; for (const [a, b] of arr) if (t >= a) v = b; return v; };

const S = [];
const sc = (a, b, l) => { const s = scene(a, b, l); S.push(s); return s; };

// ===== S1 HOOK =====
const s1 = sc(0, bt(2), 'THE HOOK');
const s1row = T(s1.lo, '<span class="ib">YOU</span> <span class="ib">MET</span>', 'h', { fontSize: '196px', color: LIGHT });
const s1w = s1row.querySelectorAll('span');
const s1echo = T(s1.lo, '40', 'h', { fontSize: '540px', lineHeight: '.8', color: 'transparent', webkitTextStroke: `4px ${VIOLET}` });
const s1n = T(s1.lo, '40', 'h', { fontSize: '540px', lineHeight: '.8', color: LAV });
const s1p = T(s1.lo, 'PEOPLE', 'h', { fontSize: '206px', color: LIGHT });
s1.update = t => {
  const push = 1 + t * .05;
  const sl = (e, t0, from) => { const d = t - t0; if (d < 0) { e.style.opacity = 0; return; } const p = spring(d, 28, .55); e.style.opacity = 1; e.style.transform = `scale(${lerp(from, 1, p)})`; };
  put(s1row, 540, 480, { s: push }); s1row.style.opacity = 1;
  sl(s1w[0], 0, 1.9); sl(s1w[1], bt(.5), 1.9);
  { const d = t - bt(1); const p = spring(d, 26, .5); put(s1n, 540, 860, { s: d < 0 ? 0 : lerp(2.4, 1, p) * push, op: d < 0 ? 0 : 1 });
    const e = clamp(d / .5); put(s1echo, 540, 860, { s: 1 + e * .35, op: d < 0 ? 0 : (1 - e) * .85 }); }
  { const d = t - bt(1.5); const p = spring(d, 26, .55); put(s1p, 540, 1240 - (1 - p) * 90, { s: d < 0 ? 0 : lerp(1.5, 1, p) * push, op: d < 0 ? 0 : 1 }); }
};

// ===== S2 LAST NIGHT =====
const s2 = sc(bt(2), bt(4), 'THE PROBLEM');
const s2a = T(s2.lo, 'LAST', 'h', { fontSize: '272px' });
const s2b = T(s2.lo, 'NIGHT.', 'h', { fontSize: '272px' });
const s2lab = T(s2.lo, 'contacts saved:', 'mono', { fontSize: '46px', fontWeight: 500, color: MUTED });
const s2num = T(s2.lo, '40', 'h', { fontSize: '250px', lineHeight: '.8', color: LIGHT });
const s2bar = D(s2.lo, { width: '700px', height: '8px', borderRadius: '4px', background: HAIR });
const s2fill = D(s2bar, { width: '700px', height: '8px', borderRadius: '4px', background: LAV, transformOrigin: '0 50%' });
s2.update = t => {
  const a = t - bt(2), b = t - bt(2.5), c = t - bt(3);
  put(s2a, 540, 560, { s: a < 0 ? 0 : lerp(1.7, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1 });
  put(s2b, 540, 800, { s: b < 0 ? 0 : lerp(1.7, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1 });
  const k = clamp(c * 14); put(s2lab, 540, 1090, { op: k, s: 1 });
  const v = c < 0 ? 40 : Math.round(lerp(40, 3, easeOut(seg(t, bt(3), bt(3.7)))));
  const done = t >= bt(3.7);
  const flick = !done && Math.floor(t * 30) % 2 === 0;
  s2num.textContent = String(v);
  s2num.style.color = done ? RED : (flick ? RED : LIGHT);
  const pop = done ? lerp(1.5, 1, spring(t - bt(3.7), 30, .5)) : 1;
  put(s2num, 540, 1270, { s: pop, op: k });
  put(s2bar, 540, 1440, { op: k });
  s2fill.style.transform = `scaleX(${clamp(v / 40) * .999 + .001})`; s2fill.style.background = done ? RED : LAV;
};

// ===== S3 RAIN =====
const s3 = sc(bt(4), bt(8), 'THE PROBLEM');
const NAMES = ['Jordan Reyes', 'Sam Okafor', 'Priya Nair', 'Alex Moreau', 'Dana Whitfield', 'Chris Lindqvist', 'Maya Torres', 'Lee Park', 'Nico Brandt', 'Ana Costa'];
const R3 = rng(31);
function paperHTML(i) {
  const v = i % 4, nm = NAMES[i % NAMES.length], ph = `(555) 01${(i * 37 % 90 + 10)}-${1000 + (i * 911) % 8999}`;
  const blk = v === 0 ? `<div style="left:232px;top:18px;width:46px;height:46px;border-radius:50%;background:#CFC9BE"></div>` : v === 1 ? `<div style="left:226px;top:18px;width:54px;height:28px;background:#CFC9BE"></div>` : v === 2 ? `<div style="left:0;top:0;width:12px;height:172px;background:#CFC9BE"></div>` : '';
  return `${blk}<div style="left:24px;top:30px;font:700 23px 'Inter Tight';color:#2A2530;white-space:nowrap">${nm}</div><div style="left:24px;top:62px;width:${90 + (i * 13) % 60}px;height:8px;background:#D5D0C6"></div><div style="left:24px;top:80px;width:${60 + (i * 7) % 90}px;height:8px;background:#E0DBD1"></div><div style="left:24px;top:132px;font:500 15px 'JetBrains Mono';color:#5B5566;white-space:nowrap">${ph}</div><div style="left:24px;top:110px;width:150px;height:6px;background:#DAD5CB"></div>`;
}
const papers = [];
for (let i = 0; i < 48; i++) {
  const root = D(p3d, { width: '300px', height: '172px', transformStyle: 'preserve-3d', display: 'none' });
  D(root, null, paperHTML(i), 'pp'); D(root, null, '', 'ppb');
  papers.push({ root, ts: bt(4) + R3() * .3, y0: -180 - R3() * 3000, x: 40 + R3() * 1000, z: -520 + R3() * 820, v: 1700 + R3() * 900, g: 700 + R3() * 600, rx: R3() * 360, ry: R3() * 360, rz: R3() * 360, wx: (R3() - .5) * 900, wy: (R3() - .5) * 900, wz: (R3() - .5) * 500, sc: .8 + R3() * .5 });
}
const lastP = D(p3d, { width: '300px', height: '172px', transformStyle: 'preserve-3d', display: 'none' }); D(lastP, null, paperHTML(3), 'pp'); D(lastP, null, '', 'ppb');
const lastFold = D(lastP, { width: '300px', height: '172px', background: 'repeating-linear-gradient(115deg,rgba(0,0,0,.0) 0 14px,rgba(0,0,0,.16) 15px 17px)', opacity: 0, backfaceVisibility: 'hidden' });
const s3a = T(s3.hi, 'The rest?', 'h', { fontSize: '196px', background: VIOLET, color: '#fff', padding: '4px 40px 26px', borderRadius: '28px' });
const s3b = T(s3.hi, 'gone.', 'serif', { fontSize: '260px', background: LAV, color: INK, padding: '0 56px 26px', borderRadius: '28px', lineHeight: '1' });
s3.update = t => {
  const a = t - bt(4), b = t - bt(6);
  put(s3a, 540, 470, { s: a < 0 ? 0 : lerp(1.5, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1, r: -2 });
  put(s3b, 540, 720, { s: b < 0 ? 0 : lerp(1.6, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1, r: 3 });
  for (const p of papers) {
    const d = t - p.ts; if (d < 0) { show(p.root, 0); continue; }
    const y = p.y0 + p.v * d + p.g * d * d;
    if (y > 2300) { show(p.root, 0); continue; }
    show(p.root, 1);
    p.root.style.transform = `translate3d(${p.x}px,${y}px,${p.z}px) translate(-50%,-50%) rotateZ(${p.rz + p.wz * d}deg) rotateX(${p.rx + p.wx * d}deg) rotateY(${p.ry + p.wy * d}deg) scale(${p.sc})`;
  }
  // the last card
  const ls = bt(4.6);
  if (t < ls) show(lastP, 0); else {
    show(lastP, 1);
    const enter = ease(seg(t, ls, bt(6)));
    let y = lerp(-250, 1100, easeOut(seg(t, ls, bt(5.9)))), x = 540 + Math.sin(t * 9) * 16 * (1 - enter) , rz = Math.sin(t * 7) * 6, sx = 1, sy = 1, rx = 14 * Math.sin(t * 5), ry = 0;
    const cr = seg(t, bt(7), bt(7) + .16);
    if (t >= bt(7)) { sx = lerp(1, .26, easeOut(cr)); sy = lerp(1, .8, easeOut(cr)); rz = lerp(0, -38, easeOut(cr)); lastFold.style.opacity = cr; }
    else lastFold.style.opacity = 0;
    if (t >= bt(7) + .14) { const dd = t - bt(7) - .14; y = 1100 + 2200 * dd * dd * 4.5 + 120 * dd; rz -= dd * 160; sx = .26; sy = .8; }
    lastP.style.transform = `translate3d(${x}px,${y}px,200px) translate(-50%,-50%) rotateZ(${rz}deg) rotateX(${rx}deg) scale(${1.45 * sx},${1.45 * sy})`;
  }
};

// ===== S4 OPEN LOOP =====
const s4 = sc(bt(8), bt(10), 'THE TURN');
const s4a = T(s4.hi, 'There’s a better', 'h2', { fontSize: '108px' });
const s4b = T(s4.hi, 'way to say <span class="serif" style="color:#C9B8FF;font-size:1.1em;letter-spacing:-.01em">hello.</span>', 'h2', { fontSize: '108px' });
const dot = D(s4.hi, { width: '40px', height: '40px', borderRadius: '50%', background: VIOLET });
s4.update = t => {
  const parts = [[s4a, bt(8)], [s4b, bt(8) + .26]];
  for (const [e, t0] of parts) { const d = t - t0; put(e, 540, e === s4a ? 520 : 690, { s: d < 0 ? 0 : lerp(1.35, 1, spring(d, 30, .55)), op: d < 0 ? 0 : 1 }); }
  const dd = t - (bt(9) - .0); // dot at 3.857
  const pulse = 1 + .25 * Math.sin(Math.max(0, dd) * 40);
  put(dot, 540, 1060, { s: dd < 0 ? 0 : spring(dd, 30, .5) * pulse, op: 1 });
  show(dot, dd >= 0 && t < bt(9.5));
  const fl = seg(t, bt(9.4), bt(10));
  const r = fl <= 0 ? 0 : lerp(20, 1900, easeIn(fl));
  show(floodEl, fl > 0 || t >= bt(10)); Object.assign(floodEl.style, { background: 'transparent' });
  flood.style.width = flood.style.height = (r * 2) + 'px'; flood.style.display = r > 0 ? 'block' : 'none';
};
const flood = D(floodEl, { background: VIOLET, borderRadius: '50%', left: '540px', top: '1060px', transform: 'translate(-50%,-50%)' });

// ===== S5 REVEAL =====
const s5 = sc(bt(10), bt(14), 'MEET PENPAL');
const zl = [];
for (let i = 0; i < 30; i++) zl.push(D(s5.lo, { width: '260px', height: '4px', background: 'rgba(255,255,255,.55)', transformOrigin: '0 50%' }));
const rings5 = [0, 1].map(() => D(s5.lo, { width: '300px', height: '300px', borderRadius: '50%', border: '5px solid rgba(255,255,255,.8)' }));
const wm = IM(s5.hi, 'logo', { width: '430px', filter: 'brightness(0) invert(1)' });
s5.update = t => {
  const R5 = rng(77);
  const k = seg(t, bt(10), bt(12));
  zl.forEach((e, i) => { const ang = i / zl.length * 360 + R5() * 8, d0 = 200 + R5() * 300, len = 200 + R5() * 400; const r = d0 + easeIn(k) * 900 * (1 + R5()); const o = t < bt(10) || t > bt(12) ? 0 : (1 - Math.abs(k - .5) * 2) * .9; e.style.opacity = o; e.style.transform = `translate(540px,860px) rotate(${ang}deg) translateX(${r}px) scaleX(${len / 260 * (.3 + k)})`; });
  rings5.forEach((e, i) => { const d = t - bt(12) - i * .1; const p = clamp(d / .6); e.style.opacity = d < 0 ? 0 : (1 - p) * .9; put(e, 540, 860, { s: .5 + easeOut(p) * 5.5, op: d < 0 ? 0 : (1 - p) * .9 }); e.style.borderWidth = (5 * (1 - p) + 1) + 'px'; });
  const d = t - (bt(12) + .1);
  put(wm, 540, 1250, { s: d < 0 ? 0 : lerp(1.4, 1, spring(d, 24, .6)), op: d < 0 ? 0 : 1 });
};

// ===== S6 TAP =====
const s6 = sc(bt(14), bt(17), 'TAP');
const ph1 = makePhone(s6.lo);
const s6t = T(s6.lo, 'TAP.', 'h', { fontSize: '330px', color: '#fff' });
const rip6 = [0, 1, 2].map(i => D(s6.hi, { width: '300px', height: '300px', borderRadius: '50%', border: '6px solid #fff', opacity: 0 }));
s6.update = t => {
  const a = t - bt(14);
  put(s6t, 540, 420, { s: lerp(1.6, 1, spring(a, 28, .55)), op: 1 });
  const pe = spring(a - .02, 15, .78);
  show(ph1.root, 1); put(ph1.root, 540, lerp(2500, 1160, pe), { s: 1.3 });
  const tap = bt(16);
  phoneContact(ph1, t - tap, t - bt(16.5));
  rip6.forEach((e, i) => { const d = t - tap - i * .09; const p = clamp(d / .5); put(e, 540, 940, { s: .3 + easeOut(p) * 3, op: d < 0 ? 0 : (1 - p) * .9 }); });
};

// ===== S7 SCAN =====
const s7 = sc(bt(17), bt(20), 'SCAN');
const s7t = T(s7.lo, 'SCAN.', 'h', { fontSize: '330px', color: '#fff' });
const br = [0, 1, 2, 3].map(i => { const e = D(s7.hi, { width: '90px', height: '90px', borderColor: LAV, borderStyle: 'solid', borderWidth: '0', borderRadius: '10px' }); e.style[['borderTopWidth', 'borderTopWidth', 'borderBottomWidth', 'borderBottomWidth'][i]] = '12px'; e.style[['borderLeftWidth', 'borderRightWidth', 'borderLeftWidth', 'borderRightWidth'][i]] = '12px'; return e; });
const scanLine = D(s7.hi, { width: '300px', height: '8px', background: 'linear-gradient(90deg,rgba(165,139,250,0),#C9B8FF,rgba(165,139,250,0))', boxShadow: '0 0 30px 8px rgba(165,139,250,.5)' });
const s7lab = T(s7.hi, 'LOCKED', 'mono', { fontSize: '40px', fontWeight: 500, letterSpacing: '.2em', color: LAV });
s7.update = t => {
  const a = t - bt(17);
  put(s7t, 540, 420, { s: lerp(1.6, 1, spring(a, 28, .55)), op: 1 });
  const lock = bt(18.7);
  const box = t < lock ? lerp(1000, 300, easeOut(seg(t, bt(17), lock))) : 300 + 30 * Math.max(0, 1 - (t - lock) * 8) * Math.cos((t - lock) * 40);
  const sc = t >= lock;
  br.forEach((e, i) => { const sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1; put(e, 540 + sx * (box / 2 - 45), 980 + sy * (box / 2 - 45), { s: 1, op: 1 }); e.style.borderColor = sc ? '#fff' : LAV; });
  const sp = seg(t, bt(18.75), bt(19.6));
  put(scanLine, 540, 980 - 150 + 300 * (sp < .5 ? sp * 2 : 2 - sp * 2), { sx: 1.05, op: sp > 0 && sp < 1 ? 1 : 0 });
  const lb = t - lock;
  put(s7lab, 540, 1400, { s: lb < 0 ? 0 : lerp(1.4, 1, spring(lb, 26, .6)), op: lb < 0 ? 0 : 1 });
};

// ===== S8 LINK =====
const s8 = sc(bt(20), bt(22), 'LINK');
const s8t = T(s8.lo, 'LINK.', 'h', { fontSize: '330px', color: INK });
const pill = T(s8.lo, 'penpal.cards/you', 'mono', { fontSize: '50px', fontWeight: 500, background: INK, color: LIGHT, padding: '0 56px', height: '140px', lineHeight: '138px', borderRadius: '9999px' });
const s8card = D(s8.lo, { width: '460px', height: '261px', borderRadius: '23px', overflow: 'hidden', boxShadow: '0 30px 60px rgba(20,16,27,.45)' }); IM(s8card, 'hello', { width: '100%', height: '100%' });
const s8cap = T(s8.lo, 'Tap, scan or share a link.', 'mono', { fontSize: '36px', fontWeight: 500, color: INK });
const cursor = D(s8.hi, { width: '80px', height: '90px' }, '<svg width="80" height="90" viewBox="0 0 24 27" style="position:static"><path d="M3 2l17 11-7.5 1.6L9 22z" fill="#14101B" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>');
const rip8 = [0, 1].map(() => D(s8.hi, { width: '200px', height: '200px', borderRadius: '50%', border: `6px solid ${VIOLET}` }));
s8.update = t => {
  const a = t - bt(20);
  put(s8t, 540, 420, { s: lerp(1.6, 1, spring(a, 28, .55)), op: 1 });
  const click = bt(21) + .0;
  const pe = spring(a - .08, 18, .7);
  const clicked = t >= click;
  const sq = clicked ? 1 - .08 * Math.sin(clamp((t - click) * 9) * Math.PI) : 1;
  put(pill, lerp(1500, 540, pe), 800, { sx: sq, sy: sq });
  pill.style.background = clicked ? VIOLET : INK;
  const cm = ease(seg(t, bt(20.4), click));
  put(cursor, lerp(900, 640, cm) + 40, lerp(1250, 860, cm) + 45, { s: clicked ? 1 - .1 * Math.sin(clamp((t - click) * 9) * Math.PI) : 1 });
  rip8.forEach((e, i) => { const d = t - click - i * .08; const p = clamp(d / .4); put(e, 640, 840, { s: .4 + easeOut(p) * 3.2, op: d < 0 ? 0 : (1 - p) * .9 }); });
  const cd = t - click - .06;
  put(s8card, 540, 1090, { s: cd < 0 ? 0 : spring(cd, 22, .6), op: cd < 0 ? 0 : 1, r: -3 });
  const cp = t - bt(21.3);
  put(s8cap, 540, 1360, { s: cp < 0 ? 0 : lerp(1.2, 1, spring(cp, 26, .6)), op: cp < 0 ? 0 : 1 });
};

// ===== S9 NO APP =====
const s9 = sc(bt(22), bt(25), 'NO APP');
const s9a = T(s9.lo, 'No app.', 'h', { fontSize: '290px' });
const s9b = T(s9.lo, 'Either', 'h', { fontSize: '250px' });
const s9c = T(s9.lo, 'side.', 'serif', { fontSize: '300px', color: LAV, lineHeight: '1' });
s9.update = t => {
  const a = t - bt(22), b = t - bt(23.5);
  put(s9a, 540, 470, { s: lerp(1.6, 1, spring(a, 28, .55)), op: 1 });
  put(s9b, 540, 720, { s: b < 0 ? 0 : lerp(1.6, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1 });
  const c = t - bt(23.5) - .1;
  put(s9c, 540, 940, { s: c < 0 ? 0 : lerp(1.6, 1, spring(c, 28, .55)), op: c < 0 ? 0 : 1 });
};

// ===== S10/S11 PHONES =====
const s10 = sc(bt(25), bt(28), 'THEY SAVE YOU');
const s11 = sc(bt(28), bt(31), 'YOU GET THEM BACK');
const panL = D(camLo, { width: W + 'px', height: H + 'px', display: 'none' });
const phA = makePhone(panL), phB = makePhone(panL);
const s10t = T(s10.hi, 'They save <span class="serif" style="color:#C9B8FF;font-size:1.15em">you.</span>', 'h', { fontSize: '150px' });
const s11t = T(s11.hi, 'You get<br>them <span class="serif" style="color:#C9B8FF;font-size:1.15em">back.</span>', 'h', { fontSize: '128px', textAlign: 'center', lineHeight: '.92' });
const streaks = []; for (let i = 0; i < 14; i++) streaks.push(D(s11.hi, { width: '700px', height: '3px', background: 'rgba(201,184,255,.5)' }));
const whipX = track(0, [[bt(28) - .04, -1300, 20, .88]]);
s10.update = t => {
  const a = t - bt(25);
  put(s10t, 540, 380, { s: lerp(1.5, 1, spring(a, 28, .55)), op: 1 });
  s10.pan(t);
};
s11.update = t => {
  const a = t - bt(28);
  put(s11t, 540, 400, { s: a < 0 ? 0 : lerp(1.5, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1 });
  s11.pan(t);
  const R = rng(5);
  streaks.forEach((e, i) => { const y = 600 + R() * 800, sp = 4000 + R() * 3000, d = t - bt(28) + .02; const o = d > -.05 && d < .32 ? 1 - d / .32 : 0; put(e, 1500 - d * sp, y, { sx: .3 + R(), op: Math.max(0, o) * .8 }); });
};
function panCommon(t) {
  const x = whipX(t);
  const PY = 1134, PS = 1.32;
  show(phA.root, 1); show(phB.root, 1);
  const ent = spring(t - bt(25) - .0, 15, .8);
  put(phA.root, 540 + x, lerp(2500, PY, ent), { s: PS });
  put(phB.root, 540 + 1300 + x, PY, { s: PS });
  phoneContact(phA, t - bt(25.45), t - bt(26.7));
  phoneForm(phB, (t - bt(27.85)) * 1.2);
}
s10.pan = s11.pan = panCommon;

// ===== S12 LIST =====
const s12 = sc(bt(31), bt(41), 'YOUR LIST');
const LROWS = [['face1', 'Recruiter · Harbor & Vale', 'via card tap · 9:41', 'HubSpot'], ['face2', 'Designer · Orbit Studio', 'via QR code · 10:15', 'CSV'], ['face3', 'Founder · Atlântico Foods', 'via card tap · 11:02', 'Webhook']];
const s12grp = D(s12.lo, { width: W + 'px', height: H + 'px', perspective: '1800px', perspectiveOrigin: '540px 900px' });
const s12inner = D(s12grp, { width: W + 'px', height: H + 'px', transformStyle: 'preserve-3d' });
const s12h1 = T(s12.hi, 'Straight to<br>your list.', 'h', { fontSize: '156px', textAlign: 'center', lineHeight: '.92' });
const s12h2 = T(s12.hi, 'Their details,<br>back to <span class="serif" style="color:#C9B8FF;font-size:1.15em">you.</span>', 'h', { fontSize: '138px', textAlign: 'center', lineHeight: '.92' });
const s12cnt = T(s12.hi, '', 'mono', { fontSize: '30px', fontWeight: 500, color: LAV, letterSpacing: '.12em' });
const lrows = [];
for (let i = 0; i < 6; i++) {
  const r = D(s12inner, { height: '124px' }, null, 'row');
  let tag = null, sub = null;
  if (i < 3) {
    const f = D(r, { left: '16px', top: '14px', width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', border: `3px solid ${LAV}` }); IM(f, LROWS[i][0], { width: '100%', height: '100%' });
    T(r, LROWS[i][1], 'ui', { left: '128px', top: '20px', fontSize: '37px', fontWeight: 620, letterSpacing: '-.02em', color: LIGHT });
    sub = T(r, LROWS[i][2], 'mono', { left: '128px', top: '72px', fontSize: '24px', color: MUTED });
    tag = T(r, LROWS[i][3], 'mono pill', { right: 'auto', left: '720px', top: '34px', height: '56px', lineHeight: '52px', padding: '0 26px', fontSize: '26px', fontWeight: 500, background: PANEL2, border: `2px solid ${VIOLET}`, color: '#C9B8FF' });
  } else {
    D(r, { left: '16px', top: '14px', width: '90px', height: '90px', borderRadius: '50%', background: HAIR });
    D(r, { left: '128px', top: '28px', width: (260 + i * 30) + 'px', height: '20px', borderRadius: '10px', background: HAIR });
    D(r, { left: '128px', top: '68px', width: '180px', height: '16px', borderRadius: '8px', background: '#2A2536' });
    D(r, { left: '740px', top: '36px', width: '130px', height: '48px', borderRadius: '24px', background: '#2A2536' });
  }
  const sw = D(r, { width: '160px', height: '124px', background: 'linear-gradient(100deg,rgba(255,255,255,0),rgba(165,139,250,.28),rgba(255,255,255,0))', borderRadius: '34px' });
  lrows.push({ r, tag, sw, t0: i < 3 ? bt(32 + i) : bt(35 + (i - 3)) });
}
s12.update = t => {
  const a = t - bt(31);
  const sw = t >= bt(37);
  const h1o = t < bt(37), d1 = t - bt(31), d2 = t - bt(37);
  put(s12h1, 540, 420, { s: d1 < 0 ? 0 : lerp(1.5, 1, spring(d1, 28, .55)), op: h1o ? 1 : 0 });
  put(s12h2, 540, 420, { s: d2 < 0 ? 0 : lerp(1.5, 1, spring(d2, 28, .55)), op: sw ? 1 : 0 });
  const push = 1 + .07 * seg(t, bt(31), bt(41));
  s12inner.style.transform = `translate(0,${-30 * seg(t, bt(31), bt(41))}px) scale(${push}) rotateX(${lerp(14, 0, easeOut(seg(t, bt(31), bt(35))))}deg)`;
  let n = 0;
  lrows.forEach((o, i) => {
    const d = t - o.t0;
    const p = d < 0 ? 0 : spring(d, 22, .62);
    if (d >= 0) n++;
    const y = 745 + i * 138;
    put(o.r, 540 + (1 - p) * 1300, y, { s: 1, op: d < 0 ? 0 : 1 });
    if (o.tag) { const td = d - .13; put(o.tag, 0, 0, { op: 0 }); o.tag.style.transform = `scale(${td < 0 ? 0 : spring(td, 26, .5)})`; o.tag.style.opacity = td < 0 ? 0 : 1; o.tag.style.transformOrigin = '50% 50%'; }
    const sp = ((t * .9 + i * .21) % 1.6) / 1.6; o.sw.style.transform = `translateX(${lerp(-200, 1000, sp)}px)`; o.sw.style.opacity = d > .3 ? .8 : 0;
    o.r.style.boxShadow = d >= 0 && d < .25 ? `0 0 0 ${6 * (1 - d / .25)}px rgba(165,139,250,.6)` : 'none';
  });
  s12cnt.textContent = 'YOUR LIST · ' + String(n).padStart(2, '0');
  put(s12cnt, 540, 622, { op: n > 0 ? 1 : 0 });
};

// ===== S13 SIX PLACES =====
const s13 = sc(bt(41), bt(49), 'SIX PLACES');
const TILES = [['Their phone', 'phone'], ['HubSpot', 'hub'], ['Your team', 'team'], ['Your contacts', 'contacts'], ['Webhook', 'hook'], ['CSV', 'csv']];
const TOFF = []; for (let i = 0; i < 6; i++) { const ang = (-90 + i * 60) * Math.PI / 180; TOFF.push([Math.cos(ang) * 330, Math.sin(ang) * 330 * (i % 3 === 0 ? 1 : .82)]); }
const CX = 540, CY = 1020;
const lineSvg = D(s13.lo, { width: W + 'px', height: H + 'px' }, '<svg width="1080" height="1920" style="position:static"></svg>');
const svgN = lineSvg.firstChild; svgN.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
const lines13 = [], dots13 = [];
TOFF.forEach(([dx, dy], i) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', CX); l.setAttribute('y1', CY); l.setAttribute('x2', CX + dx); l.setAttribute('y2', CY + dy); l.setAttribute('stroke', LAV); l.setAttribute('stroke-width', 4); l.setAttribute('stroke-linecap', 'round'); svgN.appendChild(l); lines13.push(l); const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 9); c.setAttribute('fill', '#fff'); svgN.appendChild(c); dots13.push(c); });
const tiles = TILES.map(([name, ic]) => { const e = D(s13.lo, null, `<div style="position:static;margin-top:14px;height:50px;display:flex;justify-content:center">${svgIcon(ic, LAV, 50)}</div><div class="ui" style="position:static;text-align:center;font-size:26px;font-weight:600;letter-spacing:-.02em;margin-top:6px;color:${LIGHT}">${name}</div>`, 'tile'); return e; });
const s13a = T(s13.hi, 'One tap.', 'h', { fontSize: '170px' });
const s13b = T(s13.hi, 'Six places.', 'h', { fontSize: '170px', color: '#C9B8FF' });
s13.update = t => {
  const a = t - bt(41), b = t - bt(42);
  put(s13a, 540, 330, { s: a < 0 ? 0 : lerp(1.5, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1 });
  put(s13b, 540, 500, { s: b < 0 ? 0 : lerp(1.5, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1 });
  const out = seg(t, bt(49) - .3, bt(49));
  TOFF.forEach(([dx, dy], i) => {
    const t0 = bt(42.4) + i * (bt(.5));
    const d = t - t0, p = d < 0 ? 0 : spring(d, 20, .55);
    const bob = Math.sin(t * 3 + i) * 5 * clamp(d * 2);
    put(tiles[i], CX + dx * p, CY + dy * p + bob, { s: p, op: d < 0 ? 0 : 1 - out });
    const lp = easeOut(seg(t, t0 + .05, t0 + .05 + bt(.5)));
    lines13[i].setAttribute('x2', CX + dx * lp * .98); lines13[i].setAttribute('y2', CY + dy * lp * .98);
    lines13[i].setAttribute('opacity', (lp > 0 ? .75 : 0) * (1 - out));
    const pk = (t * .9 + i * .17) % 1, pr = easeIn(pk) * .1 + pk * .9;
    dots13[i].setAttribute('cx', CX + dx * pr * .95); dots13[i].setAttribute('cy', CY + dy * pr * .95); dots13[i].setAttribute('opacity', lp >= 1 && out < 1 ? (1 - out) * Math.sin(pk * Math.PI) : 0);
  });
};

// ===== S14 NETWORK =====
const s14 = sc(bt(49), bt(59), 'YOUR NETWORK');
const s14a = T(s14.hi, 'Your network.', 'h', { fontSize: '158px', textShadow: '0 4px 40px #0B0912,0 0 12px #0B0912' });
const s14b = T(s14.hi, 'Never lost.', 'serif', { fontSize: '230px', color: '#C9B8FF', lineHeight: '1', textShadow: '0 4px 40px #0B0912,0 0 12px #0B0912' });
const netC = document.createElement('canvas'); netC.width = W; netC.height = H; netLayer.appendChild(netC); const nctx = netC.getContext('2d');
const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const g = glow.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(165,139,250,.9)'); gr.addColorStop(.35, 'rgba(120,80,255,.35)'); gr.addColorStop(1, 'rgba(81,0,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
const faceImgs = ['face1', 'face2', 'face3'].map(k => { const i = new Image(); i.src = IMG[k]; decodes.push(i.decode().catch(() => {})); return i; });
const NODES = [];
{
  const R = rng(1234);
  NODES.push({ x: 0, y: 0, gen: 0, p: -1, birth: bt(49) - 1, r: 20 });
  const gens = [[0]];
  gens.push(TOFF.map(([dx, dy], i) => { NODES.push({ x: dx, y: dy, gen: 1, p: 0, birth: bt(49) + i * .02, r: 16 }); return NODES.length - 1; }));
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
          NODES.push({ x, y, gen: g, p: pi, birth: bt(49) + .35 + (g - 2) * .46 + R() * .3, r: 6 + R() * 6, face: R() < .1 ? Math.floor(R() * 3) : -1 });
          cur.push(NODES.length - 1); break;
        }
      }
    }
    gens.push(cur);
  }
  for (let i = 0; i < 3; i++) NODES[1 + i].face = i;   // first ring gets the supplied faces
}
const LINKS = []; { const R = rng(55); NODES.forEach((n, i) => { if (i < 2) return; for (let j = 1; j < i; j++) { const m = NODES[j]; if (j !== n.p && Math.hypot(m.x - n.x, m.y - n.y) < 175 && R() < .22) LINKS.push([j, i]); } }); }
const zoomK = kf([[bt(49), 1], [bt(51), 1], [bt(58), .4, ease]]);
const FLY = ['bonjour', 'bomdia', 'azure', 'plum'].map((nm, i) => ({ c: makeCard(nm, 'back', 500), t0: bt(52 + i * 1.0), y0: [820, 1260, 980, 1330][i], y1: [1120, 900, 1300, 840][i], dir: i % 2 ? 1 : -1 }));
const COLL0 = bt(59), COLL1 = bt(59) + .5;
function drawNet(t) {
  const z = zoomK(Math.min(t, bt(58) + 3));
  nctx.clearRect(0, 0, W, H);
  const cx = 540, cy = 1020;
  const col = ease(seg(t, COLL0, COLL1)), cl = col;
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
    const gs = rr * 6; nctx.globalAlpha = .9; nctx.drawImage(glow, x - gs / 2, y - gs / 2, gs, gs); nctx.globalAlpha = 1;
    if (n.face >= 0) { nctx.save(); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.clip(); nctx.drawImage(faceImgs[n.face], x - rr, y - rr, rr * 2, rr * 2); nctx.restore(); nctx.strokeStyle = LAV; nctx.lineWidth = Math.max(2, rr * .12); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.stroke(); }
    else { nctx.fillStyle = n.gen === 1 ? '#fff' : (n.gen % 2 ? '#C9B8FF' : LAV); nctx.beginPath(); nctx.arc(x, y, rr, 0, 7); nctx.fill(); }
  }
}
s14.update = t => {
  const a = t - bt(50), b = t - bt(54);
  put(s14a, 540, 340, { s: a < 0 ? 0 : lerp(1.5, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1 });
  put(s14b, 540, 560, { s: b < 0 ? 0 : lerp(1.6, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1 });
};
const DRAWNET_RANGE = [bt(49), bt(59) + .8];

// ===== S15 CTA =====
const s15 = sc(bt(59), bt(70) + 1, 'PENPAL');
const s15a = T(s15.hi, 'Turn every hello', 'h', { fontSize: '120px' });
const s15b = T(s15.hi, 'into a <span class="serif" style="color:#C9B8FF;font-size:1.2em">connection.</span>', 'h', { fontSize: '120px' });
const cta = T(s15.hi, 'Create your free card', 'ui pill', { fontSize: '46px', fontWeight: 650, letterSpacing: '-.025em', background: LAV, color: INK, padding: '0 72px', height: '124px', lineHeight: '122px', overflow: 'hidden' });
const ctaSh = D(cta, { width: '120px', height: '124px', background: 'linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))', opacity: 0 });
const urlEl = T(s15.hi, '', 'mono', { fontSize: '44px', fontWeight: 500, color: LIGHT, letterSpacing: '.04em' });
const rings15 = [0, 1, 2].map(() => D(s15.lo, { width: '700px', height: '700px', borderRadius: '50%', border: `3px solid ${LAV}` }));
s15.update = t => {
  const a = t - (bt(59) + .5), b = t - (bt(60) + .5);
  put(s15a, 540, 330, { s: a < 0 ? 0 : lerp(1.4, 1, spring(a, 28, .55)), op: a < 0 ? 0 : 1 });
  put(s15b, 540, 480, { s: b < 0 ? 0 : lerp(1.4, 1, spring(b, 28, .55)), op: b < 0 ? 0 : 1 });
  const c = t - bt(65);
  put(cta, 540, 1250, { s: c < 0 ? 0 : lerp(.6, 1, spring(c, 22, .55)), op: c < 0 ? 0 : 1 });
  const sh = ((t - bt(66)) * .55) % 1.8; ctaSh.style.opacity = t > bt(66) && sh < 1 ? 1 : 0; ctaSh.style.transform = `translateX(${lerp(-200, 700, clamp(sh))}px) skewX(-18deg)`;
  const full = 'penpal.cards', n = Math.round(full.length * clamp((t - bt(66)) / .5));
  urlEl.textContent = full.slice(0, n) + (t > bt(66) && Math.floor(t * 2.2) % 2 === 0 ? '▌' : '');
  put(urlEl, 540, 1395, { op: t > bt(66) ? 1 : 0 });
  rings15.forEach((e, i) => { const d = t - bt(60) - i * .55; const p = d < 0 ? 0 : (d % 1.65) / 1.65; put(e, 540, 850, { s: .55 + p * 1.0, op: d < 0 ? 0 : (1 - p) * .35 }); });
};

// ---------- hero card timeline ----------
const hx = track(540, [[bt(14), 540, 14], [bt(17), 540], [bt(16.3), 1500, 16, .9]]);
function heroState(t) {
  const st = { x: 540, y: 860, z: 0, rx: 0, ry: 0, rz: 0, s: 1, op: 0, sweep: 2 };
  const bob = Math.sin(t * 2.6) * 10;
  if (t < bt(10)) return st;
  if (t < bt(12)) {                 // reveal flight
    const k = seg(t, bt(10), bt(12));
    st.op = 1; st.z = lerp(1700, 0, easeBack(k)); st.ry = lerp(540, 0, easeBack(k)); st.rx = lerp(-25, -4, k); st.rz = lerp(25, -3, easeBack(k));
    st.y = 860 + lerp(-120, 0, k); st.s = 1; st.noshadow = k < .5; st.shadowK = k;
    return st;
  }
  if (t < bt(14)) {                 // float + sweep
    st.op = 1; const d = t - bt(12);
    st.y = 860 + bob; st.rx = -4 + Math.sin(t * 2) * 3; st.ry = Math.sin(t * 1.7) * 9 + lerp(0, 0, d); st.rz = -3;
    st.s = 1 + .0 * d + .13 * Math.max(0, 1 - d * 5) * Math.cos(d * 30);
    st.sweep = seg(t, bt(12) + .03, bt(12) + .6);
    return st;
  }
  if (t < bt(17)) {                 // TAP
    st.op = 1; const a = t - bt(14);
    const tap = bt(16);
    st.s = lerp(1, .74, spring(a, 14, .8));
    const dip = spring(t - bt(15.4), 20, .75);
    const hover = 720 + Math.sin(t * 5) * 8;
    st.y = lerp(hover, 960, dip); st.x = 540;
    st.rx = lerp(-14, 52, dip); st.rz = lerp(-4, 0, dip); st.ry = lerp(0, 0, dip);
    const sq = t >= tap ? 1 - .1 * Math.sin(clamp((t - tap) * 9) * Math.PI) : 1; st.sq = [1, sq];
    if (t >= tap + .12) { const e = easeIn(seg(t, tap + .12, tap + .34)); st.x = lerp(540, 1500, e); st.rz = lerp(0, 26, e); st.y = 960 - 160 * e; st.rx = 52; }
    st.sweep = seg(t, bt(14) + .05, bt(14) + .6);
    st.noshadow = true;
    return st;
  }
  if (t < bt(20)) {                 // SCAN
    st.op = 1; const d = t - bt(17);
    const e = spring(d, 18, .72);
    st.x = lerp(1500, 540, e); st.y = 980; st.ry = lerp(0, 180, e); st.rx = lerp(0, -6, e) + Math.sin(t * 4) * 2; st.rz = lerp(20, 0, e);
    st.s = lerp(1, 1.5, ease(seg(t, bt(17.6), bt(18.7))));
    st.noshadow = true; return st;
  }
  if (t < bt(22)) {                 // LINK: away
    const d = t - bt(20); st.op = 1 - easeIn(seg(t, bt(20), bt(20.4))); st.x = 540; st.y = 920 + 1200 * easeIn(seg(t, bt(20), bt(20.5))); st.ry = 180; st.s = 1.5; st.noshadow = true; return st;
  }
  if (t < bt(25)) {                 // NO APP: flip back and front
    st.op = 1; const d = t - bt(22);
    st.x = 540; st.y = lerp(2000, 1330, spring(d, 16, .75)) + (t > bt(23.5) ? 0 : 0); st.s = .66;
    st.ry = 180 + 180 * spring(t - bt(23.5), 14, .62); st.rz = lerp(-6, 0, spring(d, 14, .7)); st.rx = -4 + Math.sin(t * 6) * 2;
    st.sweep = seg(t, bt(23.5) + .1, bt(23.5) + .6);
    return st;
  }
  if (t < bt(41)) {                 // phones/list: hero away, but burst back on SIX PLACES
    st.op = 0; return st;
  }
  if (t < bt(49)) {                 // SIX PLACES
    const d = t - bt(41);
    st.op = 1; st.x = CX; st.y = CY + Math.sin(t * 2.4) * 8;
    st.s = lerp(2.6, .46, spring(d, 18, .62)); st.rz = lerp(-30, -3, spring(d, 18, .7)); st.ry = lerp(260, 0, spring(d, 16, .8)) + Math.sin(t * 1.9) * 12; st.rx = Math.sin(t * 1.5) * 6;
    st.sweep = seg(t, bt(41) + .05, bt(41) + .6); st.z = 0;
    st.shadowK = .8; return st;
  }
  if (t < bt(59)) {                 // NETWORK: shrinks, spins slowly
    const d = t - bt(49);
    st.op = 1; st.x = 540; st.y = 1020; st.s = lerp(.46, .26, ease(seg(t, bt(49), bt(51)))); st.ry = Math.sin(t * 1.7) * 18 + (t - bt(49)) * 40; st.rx = Math.sin(t * 1.3) * 6; st.rz = 0;
    st.sweep = ((t - bt(49)) * .5) % 1.3 - .1; st.shadowK = .5; return st;
  }
  // CTA
  const d = t - bt(59), land = bt(59) + .5, e = spring(t - land, 14, .55);
  st.op = t < land ? clamp(1) : 1;
  st.x = 540; st.y = lerp(1020, 820, spring(t - land, 14, .8)); st.s = t < land ? .26 : lerp(.26, .82, e);
  st.ry = t < land ? 360 * 0 + (t - bt(49)) * 40 : lerp(360, 0, spring(t - land, 10, .85)) + (t > land + 1 ? Math.sin((t - land) * 1.2) * 10 : 0);
  st.rx = -5 + Math.sin(t * 1.4) * 3; st.rz = lerp(-8, -3, e);
  st.sweep = seg(t, land + .1, land + .7); st.shadowK = 1;
  if (t < land) { st.s = lerp(.26, .0, 0) ; }
  return st;
}

// ---------- hud ----------
const hudBr = [0, 1, 2, 3].map(i => { const e = D(hud, { width: '44px', height: '44px', borderColor: '#fff', borderStyle: 'solid', borderWidth: '0' }); e.style[i < 2 ? 'borderTopWidth' : 'borderBottomWidth'] = '3px'; e.style[i % 2 ? 'borderRightWidth' : 'borderLeftWidth'] = '3px'; put(e, i % 2 ? 1032 : 48, i < 2 ? 262 : 1480, {}); e.style.transform = `translate(${i % 2 ? 1004 : 48}px,${i < 2 ? 240 : 1456}px)`; return e; });
const hudSc = T(hud, '', 'mono', { fontSize: '19px', letterSpacing: '.14em', fontWeight: 500 });
const hudLab = T(hud, '', 'mono', { fontSize: '19px', letterSpacing: '.14em', fontWeight: 500 });
const hudTc = T(hud, '', 'mono', { fontSize: '19px', letterSpacing: '.1em', fontWeight: 500 });
const hudDot = D(hud, { width: '12px', height: '12px', borderRadius: '50%', background: '#7C4DFF' });
const LIGHTBG = t => t >= bt(20) && t < bt(22);

// ---------- wipes ----------
const WIPES = [[bt(2), .22, 'x', VIOLET], [bt(4), .16, 'y', LAV], [bt(22), .24, 'x', LAV], [bt(31), .22, 'y', VIOLET], [bt(41), .3, 'c', VIOLET], [bt(59), .24, 'f', '#fff']];
WIPES.forEach(w => wipeEls.push(D(stage, { width: W + 'px', height: H + 'px', background: w[3], display: 'none' })));
// the flood in cam must sit above the scenes but below wipes: move it
stage.insertBefore(floodEl, wipeEls[0]);
const IMPACTS = [[0, 10], [bt(.5), 10], [bt(1), 22], [bt(1.5), 12], [bt(2), 18], [bt(2.5), 14], [bt(4), 18], [bt(6), 22], [bt(7), 14], [bt(10), 10], [bt(12), 30], [bt(14), 24], [bt(16), 16], [bt(17), 20], [bt(18.7), 14], [bt(20), 18], [bt(21), 12], [bt(22), 26], [bt(23.5), 26], [bt(25), 16], [bt(28), 22], [bt(31), 18], [bt(32), 14], [bt(33), 14], [bt(34), 14], [bt(37), 14], [bt(41), 26], [bt(59), 34], [bt(59) + .5, 30], [bt(65), 10]];
const FLASH = [[bt(1), VIOLET, .5, .14], [bt(2), '#fff', .0, .1], [bt(12), '#fff', .55, .18], [bt(14), '#fff', .0, .1], [bt(59), '#fff', .85, .22], [bt(59) + .5, '#fff', .6, .25], [bt(3.7) + bt(3), RED, .0, .1]];
// ---------- seek ----------
const mm = n => String(n).padStart(2, '0');
window.VIDEO = { w: W, h: H, duration: DUR };
function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  // bg + grid
  const bg = stepVal(BGS, t); if (bgEl.__bg !== bg) { bgEl.style.background = bg; bgEl.__bg = bg; }
  gridEl.style.opacity = stepVal(GRIDON, t) * (t >= bt(59) ? .6 : 1); gridEl.style.backgroundPosition = `${-t * 40}px ${t * 70}px`;
  // scenes
  for (const s of S) { const on = t >= s.start && t < s.end; show(s.lo, on); show(s.hi, on); if (on) s.update(t); }
  show(panL, (t >= bt(25) && t < bt(31)));
  show(phA.root, t >= bt(25) && t < bt(31)); show(phB.root, t >= bt(25) && t < bt(31));
  if (!(t >= bt(14) && t < bt(17))) show(ph1.root, 0);
  // papers/hero visibility
  if (!(t >= bt(4) && t < bt(8))) { papers.forEach(p => show(p.root, 0)); show(lastP, 0); }
  // flood
  if (!(t >= bt(8) && t < bt(10) + .05)) { show(floodEl, 0); } else show(floodEl, 1);
  // net
  const netOn = t >= DRAWNET_RANGE[0] && t < DRAWNET_RANGE[1]; show(netLayer, netOn); if (netOn) drawNet(t);
  // hero + fly-by cards
  hero.apply(heroState(t));
  FLY.forEach((f, i) => {
    const d = (t - f.t0) / 1.3, st = { op: 0 };
    if (d >= 0 && d <= 1) { const e = ease(d); Object.assign(st, { op: 1, x: lerp(f.dir > 0 ? -300 : 1380, f.dir > 0 ? 1380 : -300, e), y: lerp(f.y0, f.y1, e), z: Math.sin(d * Math.PI) * 320 - 80, rx: 20 * Math.sin(d * 6 + i), ry: 540 * d * f.dir + 20, rz: lerp(-20, 20, d) * f.dir, s: 1, sweep: d, noshadow: true }); }
    f.c.apply(st);
  });
  // camera shake
  let dx = 0, dy = 0, dr = 0;
  for (const [ti, amp] of IMPACTS) { const d = t - ti; if (d >= 0 && d < .22) { const k = Math.pow(1 - d / .22, 2) * amp; dx += k * Math.sin(d * 95 + ti * 13); dy += k * Math.cos(d * 80 + ti * 7); dr += k * .03 * Math.sin(d * 60 + ti); } }
  cam.style.transform = `translate(${dx}px,${dy}px) rotate(${dr}deg)`;
  // wipes
  WIPES.forEach((w, i) => {
    const [tc, dur, kind] = w, e = wipeEls[i], p = (t - (tc - dur / 2)) / dur;
    if (p <= 0 || p >= 1) { show(e, 0); return; }
    show(e, 1);
    if (kind === 'x') { const x = p < .5 ? lerp(-W, 0, easeOut(p * 2)) : lerp(0, W, easeIn(p * 2 - 1)); e.style.transform = `translateX(${x}px)`; }
    else if (kind === 'y') { const y = p < .5 ? lerp(-H, 0, easeOut(p * 2)) : lerp(0, H, easeIn(p * 2 - 1)); e.style.transform = `translateY(${y}px)`; }
    else if (kind === 'c') { e.style.background = VIOLET; const r = p < .5 ? lerp(0, 1900, easeOut(p * 2)) : 1900; e.style.clipPath = p < .5 ? `circle(${r}px at 540px 1020px)` : `circle(${lerp(1900, 0, easeIn(p * 2 - 1))}px at 540px 1020px)`; if (p >= .5) e.style.clipPath = `circle(${lerp(1900, 0, easeIn(p * 2 - 1))}px at 540px 1020px)`; }
    else { e.style.opacity = 1 - p; }
  });
  // flashes
  let fo = 0, fc = '#fff';
  for (const [ti, c, a, dur] of FLASH) { const d = t - ti; if (d >= 0 && d < dur) { const v = a * (1 - d / dur); if (v > fo) { fo = v; fc = c; } } }
  flashEl.style.opacity = fo; flashEl.style.background = fc;
  // grain
  const gi = Math.floor(t * 12) % 4; grains.forEach((g, i) => show(g, i === gi));
  // hud
  const si = S.findIndex(s => t >= s.start && t < s.end);
  const sIdx = S.slice().reverse().findIndex(s => t >= s.start); const cur = S[S.length - 1 - sIdx] || S[0];
  const light = LIGHTBG(t), col = light ? '#14101B' : '#fff';
  const hudO = (t < .3 ? 0 : .55);
  hud.style.opacity = hudO;
  hudBr.forEach(e => e.style.borderColor = col);
  const sceneNo = S.indexOf(cur) + 1;
  hudSc.textContent = `SCENE ${mm(sceneNo)} / ${mm(S.length)}`; hudSc.style.color = col; put(hudSc, 98, 278, {}); hudSc.style.transform = `translate(98px,278px)`;
  hudLab.textContent = cur.label; hudLab.style.color = col; hudLab.style.transform = `translate(98px,1436px)`;
  const fr = Math.floor(t * 30), tcs = `${mm(Math.floor(fr / 1800))}:${mm(Math.floor(fr / 30) % 60)}:${mm(fr % 30)}`;
  hudTc.textContent = tcs; hudTc.style.color = col; hudTc.style.transform = `translate(${1032 - 150}px,1436px)`;
  hudDot.style.transform = `translate(${1032 - 176}px,1442px)`; hudDot.style.opacity = Math.floor(t * 2) % 2 ? .35 : 1;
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
