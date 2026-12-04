// paint-tale storybook kit: procedural paint textures and rich period sets drawn in code.
//   TEXTURES (used through paint(ctx, shape, { tex })): tweed, check, herringbone, knit, wood, paper, plaster, canvas, brush
//   SETS.room   a rich period interior (wallpaper or panelling, a big window with a snowy view and sun shafts, bookcases,
//               a fireplace, framed paintings, shelves, a desk or a counter in front, rugs) -> anchors for people and props
//   SETS.street a snowy period street (brick and stone houses with lit windows, shop fronts with bow windows and signs,
//               gas lamps, cobbles under snow, far rooftops and chimneys, small walking figures)
// World units: cm, y down; the floor line (wall meets floor) is y = 0 inside; the far kerb line is y = 0 outside.
// Deterministic: seeded RNG only.
import * as core from './core.js';
import { SETS, staticLayer, moodOf, floorBoards, occlude, texture } from './sets.js';
import { put, pp, fp, flame, WOOD } from './props.js';
import { FX } from './fx.js';
const { paint, flat, line, glow, vgrad, ellipse, circle, rect, rrect, poly, curve, capsule, blob, custom, RNG, noise1, clamp, lerp, mix, darken, lighten, rgba, LIGHT, inkW, TEXTURES } = core;

const BIG = 6000;
export const INKC = () => LIGHT.ink;
// the storybook finish: paint() with a dark warm outline (thicker than toon-pov's prop finish)
export const sp = (ctx, sh, fill, o = {}) => paint(ctx, sh, { fill, soft: 0.35, ink: 0.7, inkColor: mix(fill, LIGHT.ink, 0.86), ...o });
// fast storybook finish for many small things
export const sf = (ctx, sh, fill, o = {}) => fp(ctx, sh, fill, { ink: 0.5, inkColor: mix(fill, LIGHT.ink, 0.82), ...o });

// ---------- textures: grayscale tiles laid with 'overlay' so they keep the colour and the shading underneath ----------
const TILES = new Map();
function tile(kind, seed = 0) {
  const key = kind + '|' + seed; let c = TILES.get(key); if (c) return c;
  const N = 128; c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), R = RNG('tile', kind, seed);
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  const dash = (x, y, l, a, w, v, al) => { g.strokeStyle = `rgba(${v},${v},${v},${al})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  const wrap = (fn) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(ox, oy); fn(); g.restore(); } };
  if (kind === 'tweed') {
    wrap(() => { const Q = RNG('tw', seed); for (let i = 0; i < 1100; i++) dash(Q.r(0, N), Q.r(0, N), Q.r(1.5, 4.5), Q.r(0, Math.PI), Q.r(0.8, 1.7), Q.f() < 0.55 ? 30 : 230, Q.r(0.18, 0.5)); });
    g.strokeStyle = 'rgba(40,40,40,0.28)'; g.lineWidth = 1.6; for (let k = 0; k <= N; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, N); g.moveTo(0, k); g.lineTo(N, k); g.stroke(); }
  } else if (kind === 'check') {
    g.strokeStyle = 'rgba(30,30,30,0.42)'; g.lineWidth = 3; for (let k = 0; k <= N; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, N); g.moveTo(0, k); g.lineTo(N, k); g.stroke(); }
    g.strokeStyle = 'rgba(235,235,235,0.3)'; g.lineWidth = 1.2; for (let k = 16; k <= N; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, N); g.moveTo(0, k); g.lineTo(N, k); g.stroke(); }
    wrap(() => { const Q = RNG('ck', seed); for (let i = 0; i < 500; i++) dash(Q.r(0, N), Q.r(0, N), Q.r(1, 3), Q.r(0, Math.PI), 1, Q.f() < 0.5 ? 40 : 220, 0.25); });
  } else if (kind === 'herringbone') {
    for (let x = 0; x < N; x += 8) for (let y = -8; y < N + 8; y += 8) { const up = (x / 8) % 2 === 0; dash(x, y, 9, up ? -Math.PI / 4 : Math.PI / 4, 1.6, up ? 50 : 210, 0.35); }
  } else if (kind === 'knit') {
    for (let y = 0; y < N; y += 8) for (let x = 0; x < N; x += 8) { dash(x + 1, y + 1, 6.5, Math.PI / 3, 2.4, 50, 0.35); dash(x + 7, y + 1, 6.5, Math.PI * 2 / 3, 2.4, 50, 0.35); dash(x + 2, y + 2, 4, Math.PI / 3, 1, 230, 0.3); }
  } else if (kind === 'wood') {
    for (let i = 0; i < 26; i++) { const y = R.r(0, N), v = R.f() < 0.65 ? 40 : 220; g.strokeStyle = `rgba(${v},${v},${v},${R.r(0.15, 0.4)})`; g.lineWidth = R.r(0.7, 2); g.beginPath(); for (let x = -4; x <= N + 4; x += 4) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 1.6 + noise1(x * 0.04, 'wg' + i) * 2.5); g.stroke(); }
    for (let i = 0; i < 2; i++) { const x = R.r(10, N - 10), y = R.r(10, N - 10); g.strokeStyle = 'rgba(40,40,40,0.35)'; g.lineWidth = 1.2; for (let r = 2; r < 9; r += 2.2) { g.beginPath(); g.ellipse(x, y, r * 1.9, r * 0.7, 0, 0, Math.PI * 2); g.stroke(); } }
  } else if (kind === 'paper') {
    wrap(() => { const Q = RNG('pp', seed); for (let i = 0; i < 260; i++) dash(Q.r(0, N), Q.r(0, N), Q.r(2, 9), Q.r(0, Math.PI), 0.7, Q.f() < 0.5 ? 70 : 200, 0.18); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,80,60,${Q.r(0.05, 0.16)})`; g.beginPath(); g.arc(Q.r(0, N), Q.r(0, N), Q.r(0.5, 2.2), 0, 7); g.fill(); } });
  } else if (kind === 'canvas') {
    for (let k = 0; k < N; k += 4) { g.fillStyle = `rgba(${k % 8 ? 70 : 200},${k % 8 ? 70 : 200},${k % 8 ? 70 : 200},0.12)`; g.fillRect(k, 0, 2, N); g.fillRect(0, k, N, 2); }
  } else { // 'brush' and 'plaster': soft painterly mottling
    wrap(() => { const Q = RNG('br', kind, seed); for (let i = 0; i < 160; i++) { const x = Q.r(0, N), y = Q.r(0, N), r = Q.r(6, 26), v = Q.f() < 0.5 ? 40 : 220, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},${kind === 'plaster' ? 0.16 : 0.1})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 220; i++) dash(Q.r(0, N), Q.r(0, N), Q.r(6, 22), Q.r(-0.4, 0.4) + (Q.f() < 0.5 ? 0 : Math.PI / 2), Q.r(1.5, 4), Q.f() < 0.5 ? 50 : 210, Q.r(0.04, 0.1)); });
  }
  TILES.set(key, c); return c;
}
const PATS = new WeakMap();
function pattern(ctx, kind, seed) { let m = PATS.get(ctx); if (!m) { m = new Map(); PATS.set(ctx, m); } const key = kind + '|' + seed; let p = m.get(key); if (!p) { p = ctx.createPattern(tile(kind, seed), 'repeat'); m.set(key, p); } return p; }
// world size (cm) of one tile
export const TILE_CM = { tweed: 7, check: 6, herringbone: 5, knit: 5, wood: 70, paper: 30, plaster: 140, canvas: 6, brush: 90 };
const TEX_AMT = { tweed: 0.75, check: 0.65, herringbone: 0.55, knit: 0.7, wood: 0.6, paper: 0.5, plaster: 0.7, canvas: 0.35, brush: 0.55 };
export function texOver(ctx, sh, kind, o = {}) {
  const p = pattern(ctx, kind, o.seed || 0), s = (o.scale || 1) * (TILE_CM[kind] || 40) / 128;
  p.setTransform(new DOMMatrix().translateSelf(o.ox || 0, o.oy || 0).scaleSelf(s, s));
  ctx.save(); ctx.globalAlpha *= o.amt ?? TEX_AMT[kind] ?? 0.5; ctx.globalCompositeOperation = o.blend || 'overlay'; ctx.fillStyle = p; ctx.fillRect(sh.x0 - 2, sh.y0 - 2, sh.w + 4, sh.h + 4); ctx.restore();
}
for (const k of Object.keys(TILE_CM)) TEXTURES[k] = (ctx, sh, o) => texOver(ctx, sh, k, o);

// ---------- painted building blocks ----------
const motif = (ctx, x, y, r, col) => { ctx.fillStyle = col; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(i * Math.PI / 2) * r * 0.55, y + Math.sin(i * Math.PI / 2) * r * 0.55, r * 0.5, r * 0.26, i * Math.PI / 2, 0, Math.PI * 2); ctx.fill(); } ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, 7); ctx.fill(); };
// wallpaper: soft stripes, a small repeating flower, painterly mottling
export function wallpaper(ctx, x0, x1, y0, y1, base, accent, seed = 0) {
  vgrad(ctx, x0, y0, x1 - x0, y1 - y0, [[0, lighten(base, 0.05)], [0.6, base], [1, darken(base, 0.1)]]);
  const sw = 18; for (let x = x0 - (x0 % (sw * 2)); x < x1; x += sw * 2) { ctx.fillStyle = rgba(darken(base, 0.3), 0.16); ctx.fillRect(x, y0, sw * 0.55, y1 - y0); ctx.fillStyle = rgba(lighten(base, 0.3), 0.14); ctx.fillRect(x + sw * 0.55, y0, 1.6, y1 - y0); }
  const col = rgba(accent, 0.42); let r = 0;
  for (let y = y0 + 16; y < y1; y += 26, r++) for (let x = x0 - (x0 % (sw * 2)) + (r % 2 ? sw : 0) + sw * 0.78; x < x1; x += sw * 2) motif(ctx, x, y, 4.4, col);
  texOver(ctx, rect(x0, y0, x1 - x0, y1 - y0), 'plaster', { seed, amt: 0.75 });
}
// wood panelling (wainscot) with raised panels
export function panelling(ctx, x0, x1, y0, y1, col, seed = 0) {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  texOver(ctx, rect(x0, y0, x1 - x0, y1 - y0), 'wood', { seed, amt: 0.6 });
  const pw = 62, h = y1 - y0;
  for (let x = x0 - (x0 % pw); x < x1; x += pw) {
    const p = rrect(x + 8, y0 + 12, pw - 16, h - 26, 2);
    sp(ctx, p, lighten(col, 0.05), { ink: 0.35, shade: 0.25, soft: 0, rim: 0.2 });
    ctx.save(); ctx.strokeStyle = rgba(lighten(col, 0.35), 0.35); ctx.lineWidth = inkW(ctx, 0.35); ctx.beginPath(); ctx.moveTo(x + 9, y1 - 15); ctx.lineTo(x + 9, y0 + 13); ctx.lineTo(x + pw - 9, y0 + 13); ctx.stroke(); ctx.restore();
  }
  sp(ctx, rect(x0, y0 - 5, x1 - x0, 8), darken(col, 0.1), { ink: 0.45, shade: 0.2, soft: 0 }); // dado rail
  sp(ctx, rect(x0, y1 - 12, x1 - x0, 12), darken(col, 0.22), { ink: 0.45, shade: 0.2, soft: 0 }); // skirting
}
// brick wall with mortar and colour variation
export function bricks(ctx, x0, x1, y0, y1, base, seed = 0, o = {}) {
  const R = RNG('bricks', seed), bw = o.bw ?? 23, bh = o.bh ?? 7.5;
  ctx.fillStyle = o.mortar || mix(base, '#d8c8b0', 0.55); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y1, r = 0; y > y0 - bh; y -= bh, r++) for (let x = x0 - (r % 2 ? bw / 2 : 0); x < x1; x += bw) {
    const c = mix(base, R.f() < 0.5 ? '#3a1a10' : '#e8a070', R.r(0, 0.28)); ctx.fillStyle = c; ctx.fillRect(x + 0.8, y - bh + 0.8, bw - 1.6, bh - 1.6);
    if (R.f() < 0.3) { ctx.fillStyle = rgba('#fff', 0.08); ctx.fillRect(x + 0.8, y - bh + 0.8, bw - 1.6, 1.4); }
  }
  texOver(ctx, rect(x0, y0, x1 - x0, y1 - y0), 'brush', { seed, amt: 0.6 });
}
// an old wall: damp stains, peeling patches of plaster with the layer underneath showing (anime preset rooms)
export function weathered(ctx, x0, x1, y0, y1, base, seed = 0) {
  const R = RNG('weather', seed);
  for (let i = 0; i < 26; i++) { const x = R.r(x0 * 0.4, x1 * 0.4), y = R.f() < 0.5 ? y0 + R.r(0, 80) : y1 - R.r(0, 60), r = R.r(30, 110), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba('#5a3a1a', 0.22)); g.addColorStop(0.7, rgba('#5a3a1a', 0.08)); g.addColorStop(1, rgba('#5a3a1a', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 34; i++) {
    const x = R.r(x0 * 0.35, x1 * 0.35), y = R.r(y0 + 20, y1 - 20), sh = core.blob(x, y, R.r(3, 11), R.r(2.5, 8), 'peel' + seed + i, 11, 0.35);
    ctx.save(); ctx.fillStyle = mix(base, '#7a5a3a', 0.28); ctx.fill(sh.p); ctx.clip(sh.p); ctx.fillStyle = rgba(darken(base, 0.35), 0.35); ctx.fillRect(x - 40, y - 4, 80, 60); ctx.restore();
    ctx.save(); ctx.strokeStyle = rgba(darken(base, 0.55), 0.7); ctx.lineWidth = inkW(ctx, 0.35); ctx.stroke(sh.p); ctx.restore();
  }
}
// a gilt frame with a small painted landscape inside
export function framedPicture(ctx, x, y, w, h, seed = 0, o = {}) {
  const R = RNG('pic', seed), fr = Math.max(4, w * 0.09);
  ctx.save(); ctx.fillStyle = rgba('#1a0c06', 0.3); ctx.fillRect(x - w / 2 + 3, y - h / 2 + 4, w, h); ctx.restore();
  sp(ctx, rect(x - w / 2, y - h / 2, w, h), o.frame || '#b8893a', { gloss: 0.4, ink: 0.55, shade: 0.3 });
  const ix = x - w / 2 + fr, iy = y - h / 2 + fr, iw = w - fr * 2, ih = h - fr * 2;
  ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  if (o.portrait) { vgrad(ctx, ix, iy, iw, ih, ['#5a4632', '#2a1e16']); fp(ctx, ellipse(x, iy + ih * 0.42, iw * 0.2, ih * 0.2), '#e3b48a', { ink: 0.25 }); fp(ctx, custom((p) => { p.moveTo(ix + iw * 0.18, iy + ih); p.quadraticCurveTo(x, iy + ih * 0.5, ix + iw * 0.82, iy + ih); p.closePath(); }, [ix, iy + ih * 0.5, ix + iw, iy + ih]), '#2a2a32', { ink: 0.25 }); fp(ctx, ellipse(x, iy + ih * 0.3, iw * 0.22, ih * 0.13), '#6a4a2a', { ink: 0.2 }); }
  else {
    vgrad(ctx, ix, iy, iw, ih, [o.sky0 || '#e9c48a', o.sky1 || '#f6e2b8']);
    const hz = iy + ih * R.r(0.5, 0.62);
    ctx.fillStyle = '#9aa08a'; ctx.beginPath(); ctx.moveTo(ix, hz); for (let k = 0; k <= 8; k++) ctx.lineTo(ix + iw * k / 8, hz - R.r(0, ih * 0.16)); ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih); ctx.fill();
    ctx.fillStyle = '#6f7a4e'; ctx.fillRect(ix, hz + ih * 0.08, iw, ih); ctx.fillStyle = '#4e5a36'; ctx.beginPath(); ctx.ellipse(ix + iw * R.r(0.25, 0.75), hz + ih * 0.02, iw * 0.09, ih * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  texOver(ctx, rect(ix, iy, iw, ih), 'canvas', { amt: 0.5 });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = rgba('#fff3c8', 0.5); ctx.lineWidth = inkW(ctx, 0.3); ctx.strokeRect(ix - 1, iy - 1, iw + 2, ih + 2); ctx.restore();
}
// rows of books on a shelf (x0..x1, standing on y); some lean, some lie in stacks
const BOOKC = ['#7a2420', '#2f4a36', '#2a3858', '#8a5a2a', '#5a2a3a', '#a8782e', '#3e2e24', '#6a6a3a', '#8e3a22', '#24404a'];
export function books(ctx, x0, x1, y, seed = 0, o = {}) {
  const R = RNG('books', seed), maxH = o.maxH ?? 30; let x = x0 + R.r(0, 3);
  while (x < x1 - 4) {
    if (R.f() < 0.08 && x < x1 - 30) { // a lying stack
      let yy = y; const n = R.i(2, 4), w = R.r(18, 26); for (let i = 0; i < n; i++) { const h = R.r(3.5, 5.5), c = R.pick(BOOKC); sf(ctx, rect(x + R.r(-1.5, 1.5), yy - h, w, h), c, { ink: 0.35 }); ctx.fillStyle = rgba('#f0e2c0', 0.7); ctx.fillRect(x + w - 2.2, yy - h + 0.8, 1.6, h - 1.6); yy -= h; }
      x += w + R.r(1, 3); continue;
    }
    const w = R.r(3.2, 7), h = R.r(maxH * 0.68, maxH), c = R.pick(BOOKC), lean = R.f() < 0.07 ? R.r(0.12, 0.28) : 0;
    ctx.save(); ctx.translate(x, y); if (lean) ctx.rotate(lean);
    sf(ctx, rect(0, -h, w, h), c, { ink: 0.3 });
    ctx.fillStyle = rgba('#e8c060', 0.75); ctx.fillRect(0.4, -h + h * 0.12, w - 0.8, 0.9); ctx.fillRect(0.4, -h * 0.2, w - 0.8, 0.9);
    if (w > 5 && R.f() < 0.5) { ctx.fillStyle = rgba('#000', 0.25); ctx.fillRect(w * 0.25, -h * 0.66, w * 0.5, h * 0.18); }
    ctx.restore();
    x += w + (lean ? 4 : R.r(0, 0.6));
  }
}
export function bookcase(ctx, x, w, h, seed = 0, o = {}) {
  const col = o.color || '#5a361e', x0 = x - w / 2, sh = h / (o.rows ?? 5);
  sp(ctx, rect(x0 - 5, -h - 14, w + 10, h + 14), col, { ink: 0.6, shade: 0.3, tex: 'wood', texSeed: seed });
  ctx.fillStyle = darken(col, 0.62); ctx.fillRect(x0 + 3, -h - 6, w - 6, h - 2);
  for (let r = 0; r < (o.rows ?? 5); r++) {
    const yb = -r * sh - 6; const g = ctx.createLinearGradient(0, yb - sh, 0, yb); g.addColorStop(0, rgba('#000', 0.4)); g.addColorStop(1, rgba('#000', 0)); ctx.fillStyle = g; ctx.fillRect(x0 + 3, yb - sh + 4, w - 6, sh);
    books(ctx, x0 + 4, x0 + w - 4, yb, seed + 'r' + r, { maxH: sh * 0.82 });
    sp(ctx, rect(x0 + 2, yb, w - 4, 5), lighten(col, 0.06), { ink: 0.45, shade: 0.2, soft: 0 });
  }
  sp(ctx, rect(x0 - 8, -h - 22, w + 16, 10), darken(col, 0.05), { ink: 0.55, shade: 0.25, soft: 0 }); // cornice
}
// snowy rooftops seen through a window (drawn inside the glass area)
function outsideView(ctx, x0, y0, w, h, M, seed = 0) {
  const L = core.LOOK, sky = L.sky || ['#f4b26a', '#fde2b4'], R = RNG('view', seed);
  vgrad(ctx, x0, y0, w, h, [[0, sky[0]], [0.75, sky[1]], [1, lighten(sky[1], 0.2)]]);
  if (!M.night) glow(ctx, x0 + w * 0.3, y0 + h * 0.55, w * 0.7, '#fff0c8', 0.45);
  const base = y0 + h * 0.98;
  for (let layer = 0; layer < 2; layer++) {
    const yb = base - h * (0.42 - layer * 0.2), col = layer ? mix('#8a5a4a', sky[1], 0.35) : mix('#6a4a52', sky[1], 0.55);
    let x = x0 - 10;
    while (x < x0 + w + 10) {
      const bw = R.r(22, 46), bh = R.r(10, 26), roofH = R.r(6, 14);
      ctx.fillStyle = col; ctx.fillRect(x, yb - bh, bw, bh + h);
      ctx.fillStyle = darken(col, 0.15); ctx.beginPath(); ctx.moveTo(x - 2, yb - bh); ctx.lineTo(x + bw * 0.5, yb - bh - roofH); ctx.lineTo(x + bw + 2, yb - bh); ctx.fill();
      ctx.fillStyle = rgba('#fffaf0', 0.92); ctx.beginPath(); ctx.moveTo(x - 2, yb - bh); ctx.lineTo(x + bw * 0.5, yb - bh - roofH); ctx.lineTo(x + bw + 2, yb - bh); ctx.lineTo(x + bw * 0.5, yb - bh - roofH * 0.55); ctx.fill();
      if (R.f() < 0.7) { const cx = x + bw * R.r(0.2, 0.7); ctx.fillStyle = darken(col, 0.1); ctx.fillRect(cx, yb - bh - roofH - 7, 5, 10); ctx.fillStyle = '#fffaf0'; ctx.fillRect(cx - 0.5, yb - bh - roofH - 8, 6, 1.6); }
      for (let wy = yb - bh + 5; wy < yb + 4; wy += 8) for (let wx = x + 4; wx < x + bw - 5; wx += 9) if (R.f() < 0.45) { ctx.fillStyle = R.f() < 0.65 ? '#ffd27a' : rgba('#2a1a1a', 0.5); ctx.fillRect(wx, wy, 3.4, 4.4); }
      x += bw + R.r(-2, 3);
    }
  }
  ctx.fillStyle = rgba('#ffffff', 0.15); ctx.fillRect(x0, y0, w, h);
}
// a tall sash window with curtains; returns the glass rectangle
export function bigWindow(ctx, cx, yTop, w, h, M, o = {}) {
  const x0 = cx - w / 2, fc = o.frame || '#e8dcc4', fw = 5.5;
  outsideView(ctx, x0, yTop, w, h, M, o.seed || 0);
  const cols = o.cols ?? 3, rows = o.rows ?? 4;
  ctx.save(); ctx.strokeStyle = fc; ctx.lineWidth = 2.6;
  for (let i = 1; i < cols; i++) { ctx.beginPath(); ctx.moveTo(x0 + (w * i) / cols, yTop); ctx.lineTo(x0 + (w * i) / cols, yTop + h); ctx.stroke(); }
  for (let j = 1; j < rows; j++) { ctx.beginPath(); ctx.moveTo(x0, yTop + (h * j) / rows); ctx.lineTo(x0 + w, yTop + (h * j) / rows); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = mix(fc, LIGHT.ink, 0.7); ctx.lineWidth = inkW(ctx, 0.3); for (let i = 1; i < cols; i++) { ctx.beginPath(); ctx.moveTo(x0 + (w * i) / cols + 1.3, yTop); ctx.lineTo(x0 + (w * i) / cols + 1.3, yTop + h); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = rgba('#fff8e0', 0.12); ctx.beginPath(); ctx.moveTo(x0 + w * 0.1, yTop); ctx.lineTo(x0 + w * 0.32, yTop); ctx.lineTo(x0 + w * 0.08, yTop + h); ctx.lineTo(x0 - w * 0.14, yTop + h); ctx.closePath(); ctx.fill();
  const frame = custom((p) => { p.rect(x0 - fw, yTop - fw, w + fw * 2, h + fw * 2); p.rect(x0, yTop, w, h); }, [x0 - fw, yTop - fw, x0 + w + fw, yTop + h + fw]);
  ctx.save(); ctx.fillStyle = fc; ctx.fill(frame.p, 'evenodd'); ctx.strokeStyle = mix(fc, LIGHT.ink, 0.8); ctx.lineWidth = inkW(ctx, 0.55); ctx.stroke(frame.p); ctx.restore();
  sp(ctx, rect(x0 - fw - 6, yTop + h + fw - 1, w + fw * 2 + 12, 7), fc, { ink: 0.55, shade: 0.25 }); // sill
  if (o.curtains !== false) {
    const cc = o.curtains || '#8a2a22';
    for (const s of [-1, 1]) {
      const ex = cx + s * (w / 2 + fw), ox = ex + s * 34, tie = yTop + h * 0.58;
      const sh = custom((p) => { p.moveTo(ex - s * 6, yTop - 22); p.lineTo(ox, yTop - 22); p.lineTo(ox + s * 2, yTop + h + 40); p.quadraticCurveTo(ex + s * 8, yTop + h + 46, ex + s * 10, tie + 6); p.quadraticCurveTo(ex - s * 12, tie - 40, ex - s * 6, yTop - 22); p.closePath(); }, [Math.min(ex, ox) - 14, yTop - 22, Math.max(ex, ox) + 14, yTop + h + 46]);
      sp(ctx, sh, cc, { shade: 0.45, rim: LIGHT.rimAmt * 0.7, ink: 0.6 });
      ctx.save(); ctx.clip(sh.p); ctx.strokeStyle = rgba(darken(cc, 0.5), 0.5); ctx.lineWidth = 2.2; for (let k = 0; k < 4; k++) { const fx = lerp(ex, ox, (k + 0.6) / 4.2); ctx.beginPath(); ctx.moveTo(fx, yTop - 20); ctx.quadraticCurveTo(fx + s * 3, tie, fx + s * 2, yTop + h + 40); ctx.stroke(); } ctx.restore();
      sp(ctx, rrect(ex + s * 6 - 6, tie - 2, 14, 7, 3), '#d8aa4a', { gloss: 0.5, ink: 0.4 });
    }
    sp(ctx, rect(cx - w / 2 - 50, yTop - 34, w + 100, 16), darken(o.curtains || '#8a2a22', 0.15), { ink: 0.55, shade: 0.3 }); // pelmet
    for (let k = 0; k < 9; k++) sf(ctx, circle(cx - w / 2 - 44 + k * (w + 88) / 8, yTop - 17, 2.4), '#d8aa4a', { ink: 0.25 });
  }
  return { x0, y0: yTop, w, h };
}
// fireplace with a mantel shelf; the fire itself is live (drawn every frame)
function fireplaceStatic(ctx, x, o = {}) {
  const w = o.w ?? 150, h = o.h ?? 118, col = o.color || '#d9cdb8';
  sp(ctx, rect(x - w / 2, -h, w, h), col, { ink: 0.6, shade: 0.3, tex: 'plaster', texAmt: 0.6 });
  sp(ctx, rect(x - w / 2 - 12, -h - 10, w + 24, 12), lighten(col, 0.05), { ink: 0.6, shade: 0.25 });
  const arch = custom((p) => { p.moveTo(x - 42, 0); p.lineTo(x - 42, -62); p.quadraticCurveTo(x, -92, x + 42, -62); p.lineTo(x + 42, 0); p.closePath(); }, [x - 42, -92, x + 42, 0]);
  ctx.fillStyle = '#160c08'; ctx.fill(arch.p); ctx.save(); ctx.strokeStyle = mix(col, LIGHT.ink, 0.8); ctx.lineWidth = inkW(ctx, 0.55); ctx.stroke(arch.p); ctx.restore();
  sp(ctx, rect(x - 50, -6, 100, 6), '#2e2a2a', { ink: 0.4, gloss: 0.3 }); // grate bar
  return arch;
}
function fireLive(ctx, x, t, seed = 'fire') {
  const arch = custom((p) => { p.moveTo(x - 42, 0); p.lineTo(x - 42, -62); p.quadraticCurveTo(x, -92, x + 42, -62); p.lineTo(x + 42, 0); p.closePath(); }, [x - 42, -92, x + 42, 0]);
  ctx.save(); ctx.clip(arch.p); glow(ctx, x, -12, 110, '#ff7a2a', 0.65);
  pp(ctx, capsule(x - 30, -8, x + 28, -11, 5, 5), WOOD.dark); pp(ctx, capsule(x - 24, -14, x + 22, -6, 4.5, 4.5), WOOD.mid);
  flame(ctx, x - 14, -10, 22, 44, t, seed + '1', { glowR: 1 }); flame(ctx, x + 10, -10, 19, 36, t + 0.4, seed + '2', { glowR: 1 }); flame(ctx, x, -12, 14, 28, t + 0.8, seed + '3', { glowR: 1 });
  ctx.restore();
  glow(ctx, x, -40, 240, '#ff8a3a', 0.22 * (1 + noise1(t * 5, seed) * 0.12));
}

// ---------- SETS.room: a rich period interior ----------
// o: look ('sunlit' default), seed, wall { kind: 'paper' | 'panel' | 'brick' | 'plaster', color, accent }, dado (y of the
//    wainscot top, default -95; false = none), floor ('boards' | 'rug' | { color }), window { x, w, h, top, cols, rows,
//    curtains, shafts }, bookcases [{ x, w, h }], fireplace { x, w } (mantel at y -128), frames [{ x, y, w, h, portrait }],
//    shelves [{ x, w, y, kind: 'books' | 'jars' | 'paper' }], clock { x }, desk { x, y, w } (a writing desk in front),
//    counter { x, y, w } (a shop counter in front), lamp { x } (an oil lamp on the desk/counter, lit in candle looks),
//    rug { x, y, w }, beams (ceiling beams), extra(ctx, t) (static drawing on the back wall), live(ctx, t),
//    onDesk(ctx, t, top) (things on the desk / counter top, drawn each frame), dust, blur
// returns { floorY: 0, desk: { x, y, top, left, right }, counter, window, fire, mantel, lamp, back }
SETS.room = (S, o = {}) => {
  if (!o.look && S.lookName === 'day') S.look('sunlit');
  const M = moodOf(S, o), R = RNG('room', o.seed || 0), seed = o.seed || 0;
  const wall = { kind: 'paper', color: '#c98d4e', accent: '#8a4a22', ...(o.wall || {}) };
  const dado = o.dado === false ? null : o.dado ?? -95, ceil = o.ceiling ?? -330;
  const win = o.window === false ? null : { x: -150, w: 118, h: 168, top: -268, ...(o.window || {}) };
  const desk = o.desk ? { x: 40, y: 34, w: 170, ...o.desk } : null, counter = o.counter ? { x: 0, y: 40, w: 300, ...o.counter } : null;
  const deskTop = desk ? desk.y - 78 : null, counterTop = counter ? counter.y - 96 : null;
  const fire = o.fireplace ? { x: 140, w: 150, ...o.fireplace } : null;
  const lit = /candle|lamp|night|cozy/.test(M.n);
  const back = staticLayer(S, o.depth ?? 0.94, (ctx, t) => {
    // ceiling + cornice
    ctx.fillStyle = darken(wall.color, 0.55); ctx.fillRect(-BIG, -BIG, BIG * 2, BIG + ceil);
    if (o.beams) { for (let x = -1500; x < 1500; x += 150) sp(ctx, rect(x, ceil - 40, 26, 44), WOOD.dark, { ink: 0.5, shade: 0.3, tex: 'wood' }); }
    // wall
    const wy0 = ceil, wy1 = dado ?? 0;
    if (wall.kind === 'brick') bricks(ctx, -1600, 1600, wy0, 0, wall.color, seed);
    else if (wall.kind === 'panel') panelling(ctx, -1600, 1600, wy0, 0, wall.color, seed);
    else if (wall.kind === 'plaster') { vgrad(ctx, -1600, wy0, 3200, -wy0, [lighten(wall.color, 0.06), wall.color, darken(wall.color, 0.1)]); texOver(ctx, rect(-1600, wy0, 3200, -wy0), 'plaster', { seed, amt: 0.9 }); }
    else wallpaper(ctx, -1600, 1600, wy0, wy1, wall.color, wall.accent, seed);
    if (wall.weathered) weathered(ctx, -1600, 1600, wy0, wy1, wall.color, seed);
    if (dado != null && wall.kind !== 'panel' && wall.kind !== 'brick') panelling(ctx, -1600, 1600, dado, 0, o.panel || '#6a3e20', seed);
    sp(ctx, rect(-1600, ceil, 3200, 14), lighten(wall.color, 0.15), { ink: 0.5, shade: 0.25, soft: 0 }); // cornice
    occlude(ctx, ceil, 0, 0.38);
    // floor
    const fl = typeof o.floor === 'object' ? o.floor : {};
    floorBoards(ctx, { color: fl.color || '#7a4a26', seed: 'rf' + seed, vy: -170, bw: 15 });
    texOver(ctx, rect(-1600, 0, 3200, 1400), 'wood', { amt: 0.35, scale: 2 });
    if (o.rug !== false && (o.rug || o.floor === 'rug')) { const rg = { x: 0, y: 70, w: 360, ...(o.rug || {}) }; const rs = custom((p) => { p.moveTo(rg.x - rg.w * 0.42, 12); p.lineTo(rg.x + rg.w * 0.42, 12); p.lineTo(rg.x + rg.w * 0.55, rg.y + 60); p.lineTo(rg.x - rg.w * 0.55, rg.y + 60); p.closePath(); }, [rg.x - rg.w * 0.55, 12, rg.x + rg.w * 0.55, rg.y + 60]); sp(ctx, rs, '#8a2a22', { ink: 0.5, shade: 0.25 }); ctx.save(); ctx.clip(rs.p); ctx.strokeStyle = rgba('#e8b860', 0.7); ctx.lineWidth = 4; ctx.stroke(rs.p); ctx.strokeStyle = rgba('#e8b860', 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(rg.x, (12 + rg.y + 60) / 2, rg.w * 0.2, (rg.y + 48) * 0.24, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = rgba('#5a1a16', 0.35); ctx.beginPath(); ctx.ellipse(rg.x, (12 + rg.y + 60) / 2, rg.w * 0.12, (rg.y + 48) * 0.14, 0, 0, Math.PI * 2); ctx.fill(); texOver(ctx, rs, 'tweed', { amt: 0.5, scale: 3 }); ctx.restore(); }
    // window
    if (win) bigWindow(ctx, win.x, win.top, win.w, win.h, M, { cols: win.cols, rows: win.rows, curtains: win.curtains, seed: 'w' + seed, frame: win.frame });
    // fireplace
    if (fire) { fireplaceStatic(ctx, fire.x, fire); if (o.mirror !== false) framedPicture(ctx, fire.x, -205, 96, 70, 'fm' + seed, { frame: '#c89a40', sky0: '#d8b27a', sky1: '#f2dfb4' }); }
    // bookcases
    for (const b of o.bookcases || []) bookcase(ctx, b.x, b.w ?? 120, b.h ?? 230, 'bc' + seed + b.x, b);
    // framed pictures
    for (const f of o.frames || []) framedPicture(ctx, f.x, f.y ?? -190, f.w ?? 60, f.h ?? 46, 'fr' + seed + f.x, f);
    // wall shelves
    for (const s of o.shelves || []) {
      const y = s.y ?? -180, w = s.w ?? 120; sp(ctx, rect(s.x - w / 2, y, w, 5), WOOD.mid, { ink: 0.5, shade: 0.2, soft: 0 });
      for (const bx of [s.x - w / 2 + 10, s.x + w / 2 - 14]) sf(ctx, poly([[bx, y + 5], [bx + 4, y + 5], [bx + 4, y + 16]]), WOOD.dark, { ink: 0.3 });
      if ((s.kind || 'books') === 'books') books(ctx, s.x - w / 2 + 3, s.x + w / 2 - 3, y, 'sh' + seed + s.x, { maxH: 26 });
      else if (s.kind === 'paper') { const Q = RNG('pap', seed, s.x); for (let x = s.x - w / 2 + 4; x < s.x + w / 2 - 22; x += 24) { let yy = y; for (let k = 0; k < Q.i(3, 8); k++) { sf(ctx, rect(x + Q.r(-1, 1), yy - 1.6, 20, 1.6), mix('#efe4cc', '#d8c8a8', Q.f()), { ink: 0.2 }); yy -= 1.6; } } }
      else { const Q = RNG('jar', seed, s.x); for (let x = s.x - w / 2 + 6; x < s.x + w / 2 - 12; x += Q.r(12, 18)) { const h = Q.r(10, 18), c = Q.pick(['#7a5a3a', '#4a6a5a', '#9a6a3a', '#c8b89a']); sf(ctx, rrect(x, y - h, 10, h, 2), c, { ink: 0.3 }); } }
    }
    if (o.clock) { const c = o.clock; sp(ctx, circle(c.x, c.y ?? -230, 16), '#7a4a22', { ink: 0.55, shade: 0.3 }); sp(ctx, circle(c.x, c.y ?? -230, 12), '#f2e8d2', { ink: 0.4, shade: 0.15 }); line(ctx, [[c.x, (c.y ?? -230)], [c.x, (c.y ?? -230) - 8]], { k: 0.5 }); line(ctx, [[c.x, (c.y ?? -230)], [c.x + 6, (c.y ?? -230) + 2]], { k: 0.5 }); }
    if (o.extra) o.extra(ctx, t);
  }, { dof: o.dof ?? 1.4, blur: o.blur, live: fire || o.live ? (ctx, t) => { if (fire) fireLive(ctx, fire.x, t, 'f' + seed); if (o.live) o.live(ctx, t); } : null });
  // window light: shafts and dust in the beam
  if (win && !M.night && o.window?.shafts !== false) {
    FX.shafts(S, { x: win.x, y: win.top + 20, angle: win.angle ?? (win.x < 0 ? -32 : 32), w: win.w * 0.9, len: 520, amt: M.n === 'sunlit' || M.warm ? 0.34 : 0.2, color: '#ffd896', count: 6, seed: 'rs' + seed });
    if (o.dust !== false) FX.dust(S, { area: [win.x - 120, win.top, win.x + 320, 40], count: 46, seed: 'rd' + seed });
  }
  // desk / counter in front of the subject plane
  if (desk) S.layer(o.deskDepth ?? 1.001, (ctx, t) => {
    const x0 = desk.x - desk.w / 2, top = deskTop, col = o.deskColor || '#6a3a1c';
    sp(ctx, rect(x0 + 6, top + 6, desk.w - 12, desk.y - top - 6), col, { ink: 0.6, shade: 0.35, tex: 'wood' });
    for (const dx of [x0 + 10, x0 + desk.w - 56]) { for (let k = 0; k < 3; k++) { const dy = top + 12 + k * 22; sp(ctx, rect(dx, dy, 46, 18), lighten(col, 0.06), { ink: 0.45, shade: 0.25, soft: 0, tex: 'wood' }); sp(ctx, rrect(dx + 19, dy + 7, 8, 3, 1.5), '#d8aa4a', { gloss: 0.6, ink: 0.3 }); } }
    sp(ctx, rect(x0, top - 2, desk.w, 9), darken(col, 0.05), { ink: 0.6, shade: 0.25, tex: 'wood' });
    sp(ctx, rect(x0 + 14, top - 2.5, desk.w - 28, 3), '#3e5a3a', { ink: 0.35, shade: 0.1 }); // leather inlay
    if (o.onDesk) o.onDesk(ctx, t, { x: desk.x, y: top - 2, left: x0, right: x0 + desk.w });
  });
  if (counter) S.layer(o.deskDepth ?? 1.001, (ctx, t) => {
    const x0 = counter.x - counter.w / 2, top = counterTop, col = o.counterColor || '#5e341a';
    sp(ctx, rect(x0 + 4, top + 6, counter.w - 8, counter.y - top - 6), col, { ink: 0.6, shade: 0.35, tex: 'wood' });
    for (let px = x0 + 14; px < x0 + counter.w - 50; px += 62) sp(ctx, rect(px, top + 18, 48, counter.y - top - 30), lighten(col, 0.05), { ink: 0.4, shade: 0.25, soft: 0, tex: 'wood' });
    sp(ctx, rect(x0 - 4, top - 4, counter.w + 8, 11), lighten(col, 0.08), { ink: 0.6, shade: 0.25, tex: 'wood' });
    if (o.onDesk) o.onDesk(ctx, t, { x: counter.x, y: top - 4, left: x0, right: x0 + counter.w });
  });
  // lamp on the desk or counter
  const lampAt = o.lamp ? { x: o.lamp.x ?? ((desk || counter)?.x ?? 0) + 50, y: (desk ? deskTop - 2 : counter ? counterTop - 4 : -80) } : null;
  if (lampAt) S.layer((o.deskDepth ?? 1.001) + 0.0005, (ctx, t) => put(ctx, 'oillamp', { x: lampAt.x, y: lampAt.y, lit: o.lamp.lit ?? lit, seed: 'rl' + seed }, t, S));
  if (lampAt && (o.lamp.lit ?? lit)) FX.light(S, { x: lampAt.x, y: lampAt.y - 31, r: o.lightR ?? 360, amt: o.lightAmt ?? 0.32, dark: o.dark ?? 0.55, darkColor: '#1a0c14', color: '#ffae55', post: true });
  if (fire) FX.light(S, { x: fire.x, y: -40, r: 420, amt: lit ? 0.4 : 0.18, dark: 0, color: '#ff9a4a', post: true });
  return { floorY: 0, desk: desk ? { x: desk.x, y: desk.y, top: deskTop - 2, left: desk.x - desk.w / 2, right: desk.x + desk.w / 2 } : null, counter: counter ? { x: counter.x, y: counter.y, top: counterTop - 4 } : null, window: win, fire: fire ? { x: fire.x, y: -40 } : null, mantel: fire ? { x: fire.x, y: -128 } : null, lamp: lampAt ? { x: lampAt.x, y: lampAt.y - 31 } : null, back };
};

// ---------- SETS.street: a snowy period street ----------
// o: look ('wintergold' default), seed, side ('both' | 'left' | 'right': which pavement is near), shops (signs: list of
//    words painted on shop fronts, e.g. ['STATIONER', 'PRINTS']), lamps (x positions of gas lamps on the near kerb),
//    crowd (count of small walking figures), snow (falling snow amount 0..1), far (show far rooftops, default true)
// returns { ground: 0, kerb: 40, lamps, shops: [{ x, w, sign }] }
const FACADE = ['#9a4a32', '#b0623e', '#8a5a44', '#c8b090', '#a85a3a', '#7a4a3a'];
function facade(ctx, x, w, h, seed, M, o = {}) {
  const R = RNG('facade', seed), col = o.color || R.pick(FACADE), stone = /c8b0/.test(col);
  if (stone) { sp(ctx, rect(x, -h, w, h), col, { ink: 0.6, shade: 0.25, tex: 'plaster' }); ctx.save(); ctx.strokeStyle = rgba(darken(col, 0.3), 0.35); ctx.lineWidth = 0.8; for (let y = -h + 30; y < 0; y += 30) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); } ctx.restore(); }
  else { bricks(ctx, x, x + w, -h, 0, col, seed, { bw: 26, bh: 8.5 }); ctx.save(); ctx.strokeStyle = mix(col, LIGHT.ink, 0.8); ctx.lineWidth = inkW(ctx, 0.6); ctx.strokeRect(x, -h, w, h); ctx.restore(); }
  sp(ctx, rect(x - 4, -h - 14, w + 8, 14), lighten(stone ? col : '#d8c8a8', 0.05), { ink: 0.55, shade: 0.25 }); // parapet
  ctx.fillStyle = rgba('#fffaf2', 0.95); ctx.fillRect(x - 4, -h - 17, w + 8, 4); // snow on the parapet
  const floors = Math.max(2, Math.floor((h - 120) / 92)), cols = Math.max(2, Math.round(w / 70));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const wx = x + (w * (c + 0.5)) / cols, wy = -h + 40 + f * 92, ww = 34, wh = 58, litW = R.f() < (M.night || M.n === 'wintergold' ? 0.6 : 0.3);
    sp(ctx, rect(wx - ww / 2 - 4, wy - 6, ww + 8, 6), '#e8dcc4', { ink: 0.4, shade: 0.2, soft: 0 });
    const gl = rect(wx - ww / 2, wy, ww, wh);
    ctx.fillStyle = litW ? '#ffcf73' : '#3a3442'; ctx.fill(gl.p);
    if (litW) glow(ctx, wx, wy + wh / 2, 46, '#ffb54a', 0.35); else { const g = ctx.createLinearGradient(wx - ww / 2, wy, wx + ww / 2, wy + wh); g.addColorStop(0, rgba(core.LOOK.sky?.[1] || '#fbd9a8', 0.5)); g.addColorStop(0.5, rgba('#000', 0)); ctx.fillStyle = g; ctx.fill(gl.p); }
    ctx.save(); ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 2; ctx.strokeRect(wx - ww / 2, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + wh); ctx.moveTo(wx - ww / 2, wy + wh / 2); ctx.lineTo(wx + ww / 2, wy + wh / 2); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = mix('#efe6d2', LIGHT.ink, 0.85); ctx.lineWidth = inkW(ctx, 0.35); ctx.strokeRect(wx - ww / 2 - 1, wy - 1, ww + 2, wh + 2); ctx.restore();
    sp(ctx, rect(wx - ww / 2 - 5, wy + wh, ww + 10, 5), '#e8dcc4', { ink: 0.4, shade: 0.2, soft: 0 }); ctx.fillStyle = rgba('#fffaf2', 0.95); ctx.fillRect(wx - ww / 2 - 5, wy + wh - 2, ww + 10, 2.5);
  }
}
function shopFront(ctx, x, w, sign, seed, M) {
  const R = RNG('shop', seed), col = R.pick(['#2e4a3a', '#5a2a2a', '#2a3a5a', '#4a3a22']), h = 118;
  sp(ctx, rect(x + 4, -h, w - 8, h), col, { ink: 0.6, shade: 0.3, tex: 'wood' });
  sp(ctx, rect(x, -h - 26, w, 26), darken(col, 0.15), { ink: 0.6, shade: 0.25 }); // fascia
  if (sign) core.text(ctx, sign, x + w / 2, -h - 12.5, { size: 13, font: 'TaleSerif, Georgia, serif', weight: 400, color: '#f2d27a', maxW: w - 20 });
  ctx.fillStyle = rgba('#fffaf2', 0.95); ctx.fillRect(x - 2, -h - 29, w + 4, 4);
  // bow window full of warm light and goods
  const bx = x + 14, bw = w - 70, by = -h + 12, bh = 70;
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(bx, by, bw, bh); glow(ctx, bx + bw / 2, by + bh / 2, bw * 0.7, '#ffb84a', 0.5);
  for (let k = 0; k < 7; k++) { const gx = bx + 6 + R.r(0, bw - 18), gy = by + bh - R.r(8, 26), gw = R.r(7, 12), gh = R.r(9, 14); sf(ctx, rect(gx, gy, gw, gh), R.pick(['#f6efe0', '#e8d8b8', '#c83a2a', '#3a6a4a']), { ink: 0.25, shade: 0.2 }); }
  ctx.save(); ctx.strokeStyle = '#efe2c4'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(bx + (bw * k) / 4, by); ctx.lineTo(bx + (bw * k) / 4, by + bh); ctx.stroke(); } ctx.strokeRect(bx, by, bw, bh); ctx.restore();
  // door
  const dx = x + w - 50; sp(ctx, rect(dx, -h + 12, 38, h - 12), darken(col, 0.2), { ink: 0.55, shade: 0.3 }); ctx.fillStyle = '#ffd98a'; ctx.fillRect(dx + 7, -h + 20, 24, 30); sp(ctx, circle(dx + 30, -50, 1.8), '#d8aa4a', { gloss: 0.6, ink: 0.2 });
  // awning-like snow ledge
  ctx.fillStyle = rgba('#fffaf2', 0.9); ctx.fillRect(x, 0 - 4, w, 4);
}
function streetLamp(ctx, x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sp(ctx, rect(-3, -300, 6, 300), '#2a2a2e', { ink: 0.5, gloss: 0.3 });
  sp(ctx, rect(-7, -18, 14, 18), '#2a2a2e', { ink: 0.5 });
  sp(ctx, rect(-14, -304, 28, 4), '#2a2a2e', { ink: 0.5 });
  const lamp = poly([[-12, -340], [12, -340], [9, -304], [-9, -304]]); ctx.fillStyle = '#ffe2a0'; ctx.fill(lamp.p); glow(ctx, 0, -322, 26, '#fff2c8', 0.9);
  ctx.save(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 2; ctx.stroke(lamp.p); ctx.beginPath(); ctx.moveTo(0, -340); ctx.lineTo(0, -304); ctx.stroke(); ctx.restore();
  sp(ctx, poly([[-16, -340], [16, -340], [0, -356]]), '#2a2a2e', { ink: 0.5 }); ctx.fillStyle = rgba('#fffaf2', 0.95); ctx.beginPath(); ctx.moveTo(-15, -341); ctx.lineTo(0, -355); ctx.lineTo(15, -341); ctx.lineTo(0, -348); ctx.fill();
  ctx.restore();
}
SETS.street = (S, o = {}) => {
  if (!o.look && S.lookName === 'day') S.look('wintergold');
  const M = moodOf(S, o), seed = o.seed || 0, R = RNG('street', seed);
  const signs = o.shops || ['STATIONER', 'PRINTS', 'TEA', 'BOOKS'];
  // sky + far rooftops
  staticLayer(S, 0.35, (ctx) => {
    const L = core.LOOK, sky = L.sky || ['#d9876a', '#fbd9a8'];
    vgrad(ctx, -BIG, -2400, BIG * 2, 2400, [[0, darken(sky[0], 0.15)], [0.55, sky[0]], [0.85, sky[1]], [1, lighten(sky[1], 0.2)]]);
    glow(ctx, o.sunX ?? 220, -520, 900, '#ffe6b0', 0.55);
    const Q = RNG('far', seed);
    for (let layer = 0; layer < 2; layer++) { let x = -2400; const yb = -380 + layer * 60, col = mix('#7a5a6a', sky[1], 0.5 - layer * 0.2); while (x < 2400) { const bw = Q.r(80, 170), bh = Q.r(60, 190); ctx.fillStyle = col; ctx.fillRect(x, yb - bh, bw, bh + 600); ctx.fillStyle = rgba('#fffaf0', 0.8); ctx.fillRect(x - 3, yb - bh - 4, bw + 6, 6); if (Q.f() < 0.8) { const cx = x + Q.r(10, bw - 30); ctx.fillStyle = darken(col, 0.1); ctx.fillRect(cx, yb - bh - 40, 22, 40); ctx.fillStyle = rgba('#fffaf0', 0.85); ctx.fillRect(cx - 2, yb - bh - 43, 26, 5); } for (let k = 0; k < 4; k++) if (Q.f() < 0.5) { ctx.fillStyle = rgba('#ffc860', 0.8); ctx.fillRect(x + Q.r(8, bw - 14), yb - bh + Q.r(20, bh - 10), 8, 10); } x += bw + Q.r(-6, 6); } }
  });
  // the row of houses with shop fronts
  const houses = []; { let x = -1500; let i = 0; while (x < 1500) { const w = R.r(190, 260), h = R.r(420, 560); houses.push({ x, w, h, sign: i % 2 === 0 ? signs[(i / 2) % signs.length] : null, i }); x += w; i++; } }
  staticLayer(S, o.depth ?? 0.9, (ctx) => {
    for (const hs of houses) { facade(ctx, hs.x, hs.w, hs.h, 'f' + seed + hs.i, M); if (hs.sign) shopFront(ctx, hs.x + 10, hs.w - 20, hs.sign, 's' + seed + hs.i, M); else { const dx = hs.x + hs.w / 2 - 22; sp(ctx, rect(dx, -112, 44, 112), '#2a2028', { ink: 0.55, shade: 0.3 }); sp(ctx, custom((p) => { p.moveTo(dx - 6, -112); p.quadraticCurveTo(dx + 22, -150, dx + 50, -112); p.closePath(); }, [dx - 6, -150, dx + 50, -112]), '#e8dcc4', { ink: 0.5 }); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(dx + 2, -114); ctx.quadraticCurveTo(dx + 22, -140, dx + 42, -114); ctx.fill(); } }
    // pavement + kerb, cobbles under snow
    vgrad(ctx, -BIG, 0, BIG * 2, 40, ['#e9e1d8', '#d8ccc4']); ctx.fillStyle = rgba('#7a6a6a', 0.25); for (let x = -1600; x < 1600; x += 46) ctx.fillRect(x, 0, 1.2, 40);
    sp(ctx, rect(-1600, 38, 3200, 8), '#9a9090', { ink: 0.45, shade: 0.2 });
    vgrad(ctx, -BIG, 46, BIG * 2, 1400, ['#cfc0b8', '#b8a8a4', '#a89898']);
    const Q = RNG('cob', seed); ctx.save(); for (let y = 52; y < 900; y += 9 + y * 0.03) for (let x = -1600 + Q.r(0, 10); x < 1600; x += 14 + y * 0.05) { if (Q.f() < 0.55) continue; ctx.fillStyle = rgba(Q.f() < 0.5 ? '#6a5a5a' : '#8a7a70', 0.5); ctx.beginPath(); ctx.ellipse(x, y, 5 + y * 0.012, 2.4 + y * 0.006, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    ctx.fillStyle = rgba('#fff8f0', 0.75); for (let k = 0; k < 60; k++) { ctx.beginPath(); ctx.ellipse(Q.r(-1600, 1600), Q.r(50, 600), Q.r(30, 120), Q.r(4, 14), 0, 0, Math.PI * 2); ctx.fill(); }
    // wheel ruts
    ctx.strokeStyle = rgba('#6a5a58', 0.35); ctx.lineWidth = 5; for (const yy of [130, 170, 330, 380]) { ctx.beginPath(); ctx.moveTo(-1600, yy); ctx.bezierCurveTo(-500, yy + 8, 500, yy - 6, 1600, yy + 4); ctx.stroke(); }
    texOver(ctx, rect(-1600, 46, 3200, 900), 'brush', { amt: 0.5, scale: 1.5 });
  }, { dof: o.dof ?? 2.5, blur: o.blur });
  // small walking figures on the pavement
  if (o.crowd !== 0) S.char({ kind: 'crowd', n: o.crowd ?? 9, x0: -700, x1: 700, y: 22, spread: 14, far: 0.75, seed: 'sc' + seed, actions: ['walk', 'stand', 'walk', 'carry'], depth: 0.97 });
  const lamps = o.lamps || [-260, 280];
  S.layer(1.05, (ctx, t) => { for (const lx of lamps) streetLamp(ctx, lx, 60, t, 1); });
  S.layer(1.06, (ctx, t) => { for (const lx of lamps) glow(ctx, lx, -262, 130, '#ffcf7a', 0.35); }, { post: true });
  if (o.snow !== 0) FX.snow(S, { count: 150, amt: 0.8 * (o.snow ?? 1), speed: 0.09, seed: 'sn' + seed });
  return { ground: 0, kerb: 42, lamps, shops: houses.filter((h) => h.sign).map((h) => ({ x: h.x + h.w / 2, w: h.w, sign: h.sign })) };
};
