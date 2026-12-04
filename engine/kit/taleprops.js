// paint-tale storybook props (real size in cm, origin at the bottom centre unless noted, y down). Use them with
// S.prop(name, { x, y, scale, rot, ...options }), put(ctx, name, o, t, S) inside a set, or draw them in a hand with
// actor.hold((ctx, t) => PROPS.quill(ctx, {...}, t, S), { anchor, angle }).
//   letter       folded letter with a wax seal, an address in script and a red penny stamp ({ w, addr, seal, stamp })
//   letterOpen   an open handwritten letter ({ w, lines: ['My dear Cole,', ...], seed })
//   letterpile   a heap of folded letters ({ n, w, grow 0..1, seed })
//   quill        a feather quill, nib at the origin, feather up ({ len })
//   inkwell      a glass inkwell with dark ink
//   diary        an open diary with handwritten lines ({ w, lines: [...], date })
//   card1843     a period greeting card: a toasting family in a hand-coloured centre panel, two ink panels of giving,
//                a rustic trellis frame and a banner ({ w (13 cm), colour 0..1, text, to }) origin = card centre
//   cardstack    a stack of printed cards ({ n, w })
//   coin         a silver shilling or a copper penny, face up, origin = centre ({ r, kind: 'shilling' | 'penny' })
//   easel        a wooden easel with a board ({ sketch 0..1: the card design drawn on the board })
//   press        a hand lithograph press (wood and iron) with a star wheel ({ turn: wheel angle })
//   pillarbox    a red pillar post box with snow on the cap
//   xmastree     a decorated Christmas tree with warm lights ({ h })
//   sofa         a modern sofa ({ color })
//   mantelcards  a row of standing greeting cards ({ n, w, seed }) on a mantel shelf
//   wineglass    a small wine glass ({ fill })
//   brush        a fine paintbrush, tip at the origin ({ color })
import * as core from './core.js';
import { PROPS } from './props.js';
import { sp } from './tale.js';
const { paint, line, glow, vgrad, ellipse, circle, rect, rrect, poly, capsule, custom, RNG, noise1, clamp, lerp, mix, darken, lighten, rgba, LIGHT, inkW, text } = core;

const SERIF = 'TaleSerif, Georgia, serif', SCRIPT = 'TaleScript, cursive';
const PAPER = '#f3e6c8', WOODC = '#8a5a30';

// handwriting: scribble lines that read as writing from afar
function scribbleLines(ctx, x, y, w, n, lh, seed, col = '#3a2a22', a = 0.75) {
  const R = RNG('scrib', seed); ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = lh * 0.09; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const yy = y + i * lh, ww = w * (i === n - 1 ? R.r(0.3, 0.6) : R.r(0.82, 1)); ctx.beginPath(); for (let xx = 0; xx <= ww; xx += lh * 0.22) ctx.lineTo(x + xx, yy + Math.sin(xx * 3.1 / lh + i) * lh * 0.12 + (R.f() < 0.12 ? -lh * 0.25 : 0)); ctx.stroke(); }
  ctx.restore();
}
const handText = (ctx, s, x, y, size, o = {}) => text(ctx, s, x, y, { size, font: SCRIPT, weight: 400, color: o.color || '#2e211a', align: o.align || 'left', maxW: o.maxW });

PROPS.letter = (ctx, o = {}) => {
  const w = o.w ?? 16, h = w * 0.62, x0 = -w / 2, y0 = -h;
  sp(ctx, rect(x0, y0, w, h), o.paper || PAPER, { ink: 0.6, shade: 0.18, tex: 'paper' });
  ctx.save(); ctx.strokeStyle = rgba('#8a6a40', 0.5); ctx.lineWidth = w * 0.006; ctx.beginPath(); ctx.moveTo(x0, y0 + h * 0.33); ctx.lineTo(x0 + w, y0 + h * 0.33); ctx.moveTo(x0 + w * 0.25, y0); ctx.lineTo(x0 + w * 0.25, y0 + h); ctx.stroke(); ctx.restore();
  if (o.addr !== false) { handText(ctx, o.addr || 'H. Cole Esq.', x0 + w * 0.3, y0 + h * 0.55, h * 0.16, { maxW: w * 0.6 }); scribbleLines(ctx, x0 + w * 0.34, y0 + h * 0.72, w * 0.45, 2, h * 0.11, 'addr' + (o.seed || 0), '#2e211a', 0.7); }
  if (o.stamp !== false) { const sx = x0 + w * 0.8, sy = y0 + h * 0.08, sw = w * 0.11, sh = sw * 1.2; sp(ctx, rect(sx, sy, sw, sh), '#b4322a', { ink: 0.4, shade: 0.1 }); ctx.fillStyle = rgba('#f4e0d0', 0.9); ctx.beginPath(); ctx.ellipse(sx + sw / 2, sy + sh * 0.45, sw * 0.3, sh * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9a2420'; ctx.beginPath(); ctx.moveTo(sx + sw * 0.58, sy + sh * 0.2); ctx.quadraticCurveTo(sx + sw * 0.38, sy + sh * 0.2, sx + sw * 0.4, sy + sh * 0.42); ctx.lineTo(sx + sw * 0.34, sy + sh * 0.5); ctx.lineTo(sx + sw * 0.42, sy + sh * 0.54); ctx.quadraticCurveTo(sx + sw * 0.42, sy + sh * 0.7, sx + sw * 0.62, sy + sh * 0.72); ctx.quadraticCurveTo(sx + sw * 0.72, sy + sh * 0.45, sx + sw * 0.58, sy + sh * 0.2); ctx.fill(); ctx.strokeStyle = rgba('#2a1a1a', 0.55); ctx.lineWidth = w * 0.006; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(sx + sw * 0.3, sy + sh * 0.5, sw * (0.4 + k * 0.12), -0.6, 0.6); ctx.stroke(); } }
  if (o.seal !== false) { const cx = x0 + w * 0.12, cy = y0 + h * 0.33; sp(ctx, circle(cx, cy, w * 0.055), '#a3221c', { gloss: 0.5, ink: 0.4 }); ctx.fillStyle = rgba('#5a0e0a', 0.6); ctx.beginPath(); ctx.arc(cx, cy, w * 0.028, 0, Math.PI * 2); ctx.fill(); }
};
PROPS.letterOpen = (ctx, o = {}) => {
  const w = o.w ?? 18, h = w * 1.3, x0 = -w / 2, y0 = -h;
  sp(ctx, rect(x0, y0, w, h), o.paper || PAPER, { ink: 0.55, shade: 0.15, tex: 'paper' });
  ctx.save(); ctx.strokeStyle = rgba('#8a6a40', 0.35); ctx.lineWidth = w * 0.005; ctx.beginPath(); ctx.moveTo(x0, y0 + h / 3); ctx.lineTo(x0 + w, y0 + h / 3); ctx.moveTo(x0, y0 + (2 * h) / 3); ctx.lineTo(x0 + w, y0 + (2 * h) / 3); ctx.stroke(); ctx.restore();
  const lines = o.lines || ['My dear Cole,'];
  lines.forEach((s, i) => handText(ctx, s, x0 + w * 0.1, y0 + h * 0.1 + i * h * 0.075, h * 0.05, { maxW: w * 0.8 }));
  scribbleLines(ctx, x0 + w * 0.1, y0 + h * 0.12 + lines.length * h * 0.075, w * 0.8, o.n ?? 9, h * 0.065, o.seed || 'lo');
};
PROPS.letterpile = (ctx, o = {}) => {
  const n = o.n ?? 30, w = o.w ?? 60, R = RNG('pile', o.seed || 0), vis = Math.round(n * clamp(o.grow ?? 1));
  const items = []; let hgt = 0;
  for (let i = 0; i < n; i++) { const lw = R.r(13, 18), spread = w * 0.5 * (1 - i / n) ** 0.6; items.push({ x: R.r(-spread, spread) * 0.8, y: -hgt, rot: R.r(-0.5, 0.5), lw, paper: mix(PAPER, R.pick(['#ffffff', '#e8d4b0', '#f6e8d0', '#dcc8a4']), R.r(0.2, 0.7)), seed: i }); hgt += R.r(0.5, 1.2); }
  for (let i = 0; i < vis; i++) { const it = items[i]; ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot); PROPS.letter(ctx, { w: it.lw, paper: it.paper, seed: it.seed, addr: i > vis - 6 ? undefined : false, stamp: i % 3 !== 1, seal: i % 2 === 0 }); ctx.restore(); }
};
PROPS.quill = (ctx, o = {}) => {
  const L = o.len ?? 30;
  sp(ctx, poly([[0, 0], [0.55, -2.6], [0.4, -5], [-0.4, -5], [-0.55, -2.6]]), '#2a2420', { ink: 0.4, gloss: 0.5 });
  sp(ctx, capsule(0, -4.8, 0.6, -L * 0.42, 0.42, 0.5), '#e8dcc0', { ink: 0.45, shade: 0.2 });
  const vane = custom((p) => { p.moveTo(0.5, -L * 0.3); p.bezierCurveTo(4.2, -L * 0.45, 5.6, -L * 0.8, 2.2, -L); p.bezierCurveTo(0.4, -L * 0.92, -1.6, -L * 0.6, 0.5, -L * 0.3); p.closePath(); }, [-1.6, -L, 5.6, -L * 0.3]);
  sp(ctx, vane, o.color || '#f2ead8', { ink: 0.5, shade: 0.3, rim: LIGHT.rimAmt * 0.6 });
  ctx.save(); ctx.clip(vane.p); ctx.strokeStyle = rgba('#a89878', 0.55); ctx.lineWidth = 0.12; for (let k = 0; k < 26; k++) { const u = k / 26, yy = -L * (0.32 + u * 0.66), xx = 0.5 + Math.sin(u * 2.6) * 1.6; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 4.5, yy - 1.8); ctx.moveTo(xx, yy); ctx.lineTo(xx - 3, yy - 1.2); ctx.stroke(); } ctx.restore();
  line(ctx, [[0.5, -L * 0.3], [1.6, -L * 0.62], [2.0, -L * 0.98]], { k: 0.35, color: '#b8a888' });
};
PROPS.inkwell = (ctx, o = {}) => {
  const w = o.w ?? 7;
  sp(ctx, custom((p) => { p.moveTo(-w / 2, 0); p.lineTo(-w / 2, -w * 0.5); p.quadraticCurveTo(-w / 2, -w * 0.75, -w * 0.2, -w * 0.78); p.lineTo(w * 0.2, -w * 0.78); p.quadraticCurveTo(w / 2, -w * 0.75, w / 2, -w * 0.5); p.lineTo(w / 2, 0); p.closePath(); }, [-w / 2, -w * 0.78, w / 2, 0]), '#3a4a52', { ink: 0.5, gloss: 0.8, shade: 0.3 });
  ctx.fillStyle = rgba('#0a0a14', 0.7); ctx.fillRect(-w * 0.42, -w * 0.42, w * 0.84, w * 0.4);
  sp(ctx, rrect(-w * 0.18, -w * 0.95, w * 0.36, w * 0.2, w * 0.04), '#c99d45', { ink: 0.4, gloss: 0.6 });
};
PROPS.diary = (ctx, o = {}) => {
  const w = o.w ?? 34, h = w * 0.66, x0 = -w / 2;
  sp(ctx, rrect(x0 - 1.2, -h - 1, w + 2.4, h + 2, 1), '#5a2a1c', { ink: 0.6, shade: 0.3, tex: 'brush' });
  for (const s of [-1, 1]) { const pg = custom((p) => { p.moveTo(0, -h + 0.6); p.quadraticCurveTo(s * w * 0.25, -h - 0.4, s * (w / 2 - 0.3), -h + 0.2); p.lineTo(s * (w / 2 - 0.3), -0.4); p.quadraticCurveTo(s * w * 0.25, -1.2, 0, -0.2); p.closePath(); }, [Math.min(0, s * w / 2), -h - 0.4, Math.max(0, s * w / 2), 0]); sp(ctx, pg, '#f2e4c4', { ink: 0.45, shade: 0.12, tex: 'paper' }); }
  ctx.save(); const g = ctx.createLinearGradient(-w * 0.08, 0, w * 0.08, 0); g.addColorStop(0, rgba('#000', 0)); g.addColorStop(0.5, rgba('#5a3a20', 0.35)); g.addColorStop(1, rgba('#000', 0)); ctx.fillStyle = g; ctx.fillRect(-w * 0.08, -h, w * 0.16, h); ctx.restore();
  scribbleLines(ctx, x0 + w * 0.06, -h + h * 0.14, w * 0.38, 11, h * 0.075, 'dl' + (o.seed || 0), '#3a2a22', 0.55);
  if (o.date) handText(ctx, o.date, w * 0.05, -h + h * 0.12, h * 0.075);
  (o.lines || []).forEach((s, i) => handText(ctx, s, w * 0.05, -h + h * 0.27 + i * h * 0.1, h * 0.068, { maxW: w * 0.42 }));
  if (o.lines) scribbleLines(ctx, w * 0.05, -h + h * 0.31 + o.lines.length * h * 0.1, w * 0.4, 3, h * 0.075, 'dr' + (o.seed || 0), '#3a2a22', 0.45);
};
// a tiny dot-eyed figure for the card's little scenes (s = height in cm)
function fig(ctx, x, y, s, o = {}) {
  const c = o.col || '#7a2a2a', skin = o.skin || '#f0c49a', hs = s * 0.17, fem = !!o.bonnet, ink = '#2a1810', sh = -s * 0.7;
  ctx.save(); ctx.translate(x, y);
  // body: a dress (bell) or a coat with shoulders, a white collar for the men
  const body = fem ? custom((p) => { p.moveTo(-s * 0.25, 0); p.quadraticCurveTo(-s * 0.2, -s * 0.38, -s * 0.13, sh); p.quadraticCurveTo(0, sh - s * 0.05, s * 0.13, sh); p.quadraticCurveTo(s * 0.2, -s * 0.38, s * 0.25, 0); p.closePath(); }, [-s * 0.25, sh - s * 0.05, s * 0.25, 0])
    : custom((p) => { p.moveTo(-s * 0.17, 0); p.lineTo(-s * 0.19, sh + s * 0.08); p.quadraticCurveTo(-s * 0.19, sh, -s * 0.1, sh - s * 0.02); p.lineTo(s * 0.1, sh - s * 0.02); p.quadraticCurveTo(s * 0.19, sh, s * 0.19, sh + s * 0.08); p.lineTo(s * 0.17, 0); p.closePath(); }, [-s * 0.19, sh - s * 0.02, s * 0.19, 0]);
  paint(ctx, body, { fill: c, ink: 0.4, shade: 0.32, soft: 0, inkColor: ink });
  if (!fem) { ctx.fillStyle = '#f6eee0'; ctx.beginPath(); ctx.moveTo(-s * 0.05, sh); ctx.lineTo(0, sh + s * 0.12); ctx.lineTo(s * 0.05, sh); ctx.fill(); }
  else { ctx.fillStyle = rgba('#fff4e4', 0.85); ctx.beginPath(); ctx.ellipse(0, sh + s * 0.03, s * 0.09, s * 0.035, 0, 0, Math.PI * 2); ctx.fill(); }
  // arm: raised with a glass, or held out to give
  const arm = (pts, w) => { ctx.save(); ctx.strokeStyle = ink; ctx.lineWidth = w + s * 0.035; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); const [hx, hy] = pts[pts.length - 1]; paint(ctx, circle(hx, hy, w * 0.62), { fill: skin, ink: 0.3, shade: 0.2, soft: 0, inkColor: ink }); return [hx, hy]; };
  if (o.raise) { const [hx, hy] = arm([[s * 0.13, sh + s * 0.1], [s * 0.26, sh - s * 0.02], [s * 0.24, sh - s * 0.2]], s * 0.075); ctx.save(); ctx.translate(hx, hy - s * 0.03); ctx.fillStyle = rgba('#fff8e8', 0.9); ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.12); ctx.lineTo(s * 0.05, -s * 0.12); ctx.lineTo(0, -s * 0.03); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9a1a2a'; ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.105); ctx.lineTo(s * 0.04, -s * 0.105); ctx.lineTo(0, -s * 0.045); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.12); ctx.lineTo(0, -s * 0.03); ctx.lineTo(s * 0.05, -s * 0.12); ctx.moveTo(0, -s * 0.03); ctx.lineTo(0, s * 0.01); ctx.stroke(); ctx.restore(); }
  if (o.give) arm([[s * 0.13, sh + s * 0.1], [s * 0.3, sh + s * 0.2], [s * 0.42, sh + s * 0.16]], s * 0.075);
  // head, hair, dot eyes, a small smile
  const hy = sh - hs * 0.95;
  paint(ctx, circle(0, hy, hs), { fill: skin, ink: 0.4, shade: 0.25, soft: 0, inkColor: ink });
  ctx.fillStyle = o.hair || '#4a2a18';
  if (fem) { ctx.beginPath(); ctx.ellipse(0, hy - hs * 0.25, hs * 1.02, hs * 0.85, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillStyle = o.bonnet; ctx.beginPath(); ctx.ellipse(0, hy - hs * 0.35, hs * 1.2, hs * 0.95, 0, Math.PI * 0.92, Math.PI * 2.08); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.015; ctx.stroke(); }
  else { ctx.beginPath(); ctx.ellipse(0, hy - hs * 0.4, hs * 0.98, hs * 0.66, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(hs * 0.98, hy - hs * 0.1); ctx.quadraticCurveTo(0, hy - hs * 0.6, -hs * 0.98, hy - hs * 0.1); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#1a100a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * hs * 0.36 + (o.look || 0) * hs * 0.18, hy + hs * 0.12, hs * 0.1, hs * 0.14, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = rgba('#5a1a12', 0.8); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.arc((o.look || 0) * hs * 0.15, hy + hs * 0.38, hs * 0.18, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore();
}
PROPS.card1843 = (ctx, o = {}) => {
  const w = o.w ?? 13, h = w * 0.63, x0 = -w / 2, y0 = -h / 2, col = clamp(o.colour ?? 1), u = w / 13;
  ctx.save();
  ctx.fillStyle = rgba('#1a0c06', 0.35); ctx.fillRect(x0 + 0.25 * u, y0 + 0.35 * u, w, h);
  sp(ctx, rect(x0, y0, w, h), '#f4ead2', { ink: 0.5, shade: 0.1, tex: 'paper' });
  const sepia = '#4a3424', ink = (a = 0.9) => rgba(sepia, a);
  const cw = w * 0.46, ch = h * 0.6, cx0 = -cw / 2, cy0 = y0 + h * 0.13, sw = w * 0.22, shh = h * 0.5, sy0 = y0 + h * 0.2;
  const arch = (ax, ay, aw, ah) => custom((p) => { p.moveTo(ax, ay + ah); p.lineTo(ax, ay + ah * 0.25); p.quadraticCurveTo(ax + aw / 2, ay - ah * 0.12, ax + aw, ay + ah * 0.25); p.lineTo(ax + aw, ay + ah); p.closePath(); }, [ax, ay - ah * 0.12, ax + aw, ay + ah]);
  const centre = arch(cx0, cy0, cw, ch), left = arch(x0 + w * 0.035, sy0, sw, shh), right = arch(w / 2 - w * 0.035 - sw, sy0, sw, shh);
  // centre: a family toasting round a table (the colour fades in with o.colour)
  ctx.save(); ctx.clip(centre.p);
  vgrad(ctx, cx0, cy0, cw, ch, [mix('#efe2c4', '#e8c88a', col), mix('#efe2c4', '#c98a4a', col)]);
  const tint = (c) => mix('#cfc2a8', c, col);
  const ty = cy0 + ch * 0.86;
  [[-0.36, '#7a2a2a', 1.0, false], [-0.2, '#2a4a6a', 0.92, true], [-0.04, '#5a3a6a', 1.05, false], [0.13, '#2f5a3a', 0.98, true], [0.3, '#8a5a2a', 1.02, false]].forEach(([fx, c, k, fem], i) => fig(ctx, fx * cw, ty - ch * 0.12, ch * 0.42 * k, { col: tint(c), raise: true, bonnet: fem ? tint('#e8dcc8') : null, hair: tint(i % 2 ? '#3a2214' : '#6a4a2a'), skin: tint('#f0c49a') }));
  sp(ctx, rect(cx0 + cw * 0.06, ty - ch * 0.12, cw * 0.88, ch * 0.08), tint('#f2ead8'), { ink: 0.3, shade: 0.1 });
  sp(ctx, ellipse(0, ty - ch * 0.15, cw * 0.06, ch * 0.05), tint('#5a2a14'), { ink: 0.3 }); // the pudding
  ctx.fillStyle = tint('#2f6a2a'); ctx.beginPath(); ctx.ellipse(0, ty - ch * 0.2, cw * 0.025, ch * 0.015, 0, 0, Math.PI * 2); ctx.fill();
  // in front: a little girl in green being handed a glass by her older sister
  fig(ctx, -0.3 * cw, cy0 + ch * 1.02, ch * 0.5, { col: tint('#b8506a'), give: true, bonnet: tint('#efe0cc'), hair: tint('#6a3a1a'), skin: tint('#f0c49a'), look: 1 });
  fig(ctx, -0.1 * cw, cy0 + ch * 1.02, ch * 0.34, { col: tint('#3e8a3a'), raise: true, hair: tint('#9a6a32'), skin: tint('#f0c49a'), look: -1 });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = sepia; ctx.lineJoin = 'round'; ctx.lineWidth = inkW(ctx, 0.55); ctx.stroke(centre.p); ctx.restore();
  // side panels in ink: feeding the hungry (left), clothing the poor (right)
  for (const [P, give] of [[left, 'bread'], [right, 'cloak']]) {
    ctx.save(); ctx.clip(P.p); ctx.fillStyle = '#efe4cc'; ctx.fillRect(P.x0, P.y0, P.w, P.h);
    const bx = (P.x0 + P.x1) / 2, by = P.y1 - shh * 0.06;
    fig(ctx, bx - P.w * 0.18, by, shh * 0.62, { col: '#cbb89a', give: true, hair: '#6a5a4a', skin: '#e8d8c0', look: 1 });
    fig(ctx, bx + P.w * 0.22, by, shh * 0.46, { col: give === 'cloak' ? '#8a7a6a' : '#b8a888', hair: '#5a4a3a', skin: '#e8d8c0', look: -1 });
    if (give === 'bread') sp(ctx, ellipse(bx + P.w * 0.03, by - shh * 0.33, P.w * 0.07, P.w * 0.045), '#c8a878', { ink: 0.25 });
    else { ctx.fillStyle = '#9a8a7a'; ctx.beginPath(); ctx.moveTo(bx + P.w * 0.05, by - shh * 0.45); ctx.quadraticCurveTo(bx + P.w * 0.3, by - shh * 0.5, bx + P.w * 0.38, by - shh * 0.1); ctx.lineTo(bx + P.w * 0.08, by - shh * 0.05); ctx.fill(); }
    ctx.strokeStyle = ink(0.3); ctx.lineWidth = 0.05 * u; for (let k = 0; k < 14; k++) { const yy = P.y0 + (P.h * k) / 14; ctx.beginPath(); ctx.moveTo(P.x0, yy); ctx.lineTo(P.x1, yy + P.h * 0.05); ctx.stroke(); }
    ctx.restore(); ctx.save(); ctx.strokeStyle = sepia; ctx.lineJoin = 'round'; ctx.lineWidth = inkW(ctx, 0.5); ctx.stroke(P.p); ctx.restore();
  }
  // rustic trellis: ivy leaves along the arches
  const R = RNG('ivy', o.seed || 0);
  ctx.save(); ctx.strokeStyle = ink(0.9); ctx.lineWidth = 0.12 * u; ctx.lineCap = 'round';
  for (const P of [left, centre, right]) for (let k = 0; k < 22; k++) { const a = k / 21, px = lerp(P.x0, P.x1, a), py = P.y0 + P.h * 0.08 + Math.abs(a - 0.5) * P.h * 0.4 + R.r(-0.1, 0.1) * u; ctx.fillStyle = mix('#3a4a2a', '#2f6a2a', col * 0.8); ctx.beginPath(); ctx.ellipse(px, py, 0.32 * u, 0.18 * u, R.r(0, 3), 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(x0 + w * 0.02, y0 + h * 0.88); ctx.lineTo(w / 2 - w * 0.02, y0 + h * 0.88); ctx.stroke();
  ctx.restore();
  // banner with the greeting
  const bannerY = y0 + h * 0.83;
  sp(ctx, custom((p) => { p.moveTo(x0 + w * 0.12, bannerY - h * 0.06); p.quadraticCurveTo(0, bannerY - h * 0.02, w / 2 - w * 0.12, bannerY - h * 0.06); p.lineTo(w / 2 - w * 0.1, bannerY + h * 0.05); p.quadraticCurveTo(0, bannerY + h * 0.09, x0 + w * 0.1, bannerY + h * 0.05); p.closePath(); }, [x0 + w * 0.1, bannerY - h * 0.06, w / 2 - w * 0.1, bannerY + h * 0.09]), mix('#efe4cc', '#f4e4b8', col), { ink: 0.4, inkColor: sepia, shade: 0.1 });
  text(ctx, o.text || 'A MERRY CHRISTMAS AND A HAPPY NEW YEAR TO YOU', 0, bannerY + h * 0.012, { size: h * 0.052, font: SERIF, weight: 400, color: mix(sepia, '#8a1a1a', col * 0.8), maxW: w * 0.68 });
  if (o.to !== false) { text(ctx, 'To:', x0 + w * 0.07, y0 + h * 0.075, { size: h * 0.06, font: SERIF, weight: 400, color: sepia, align: 'left' }); ctx.strokeStyle = ink(0.4); ctx.lineWidth = 0.04 * u; ctx.beginPath(); ctx.moveTo(x0 + w * 0.12, y0 + h * 0.09); ctx.lineTo(x0 + w * 0.42, y0 + h * 0.09); ctx.stroke(); if (o.toName) handText(ctx, o.toName, x0 + w * 0.13, y0 + h * 0.07, h * 0.07, { maxW: w * 0.3 }); }
  ctx.restore();
};
PROPS.cardstack = (ctx, o = {}) => {
  const n = o.n ?? 14, w = o.w ?? 13, R = RNG('cstack', o.seed || 0);
  for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(R.r(-0.3, 0.3), -i * 0.35); sp(ctx, custom((p) => { p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w / 2 - 1.5, -2.2); p.lineTo(-w / 2 + 1.5, -2.2); p.closePath(); }, [-w / 2, -2.2, w / 2, 0]), i % 2 ? '#f4ead2' : '#eee2c6', { ink: 0.3, shade: 0.1 }); ctx.restore(); }
};
PROPS.coin = (ctx, o = {}) => {
  const r = o.r ?? 1.2, sh = o.kind !== 'penny', base = sh ? '#c9ccd2' : '#b8693a';
  sp(ctx, circle(0, 0, r), base, { gloss: 0.8, ink: 0.55, shade: 0.35 });
  ctx.strokeStyle = rgba(darken(base, 0.4), 0.8); ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = rgba(darken(base, 0.35), 0.7); ctx.beginPath(); ctx.moveTo(-r * 0.05, -r * 0.55); ctx.bezierCurveTo(r * 0.35, -r * 0.55, r * 0.35, r * 0.1, r * 0.1, r * 0.3); ctx.lineTo(r * 0.2, r * 0.5); ctx.lineTo(-r * 0.3, r * 0.5); ctx.bezierCurveTo(-r * 0.35, r * 0.1, -r * 0.4, -r * 0.5, -r * 0.05, -r * 0.55); ctx.fill();
  text(ctx, sh ? 'ONE SHILLING' : 'ONE PENNY', 0, r * 0.68, { size: r * 0.16, font: SERIF, weight: 400, color: rgba(darken(base, 0.5), 0.9) });
};
PROPS.easel = (ctx, o = {}) => {
  const H = o.h ?? 170, bw = o.bw ?? 70, bh = o.bh ?? 50;
  for (const [x1, x2] of [[-34, -16], [34, 16]]) sp(ctx, poly([[x1 - 2.5, 0], [x1 + 2.5, 0], [x2 + 2, -H], [x2 - 2, -H]]), WOODC, { ink: 0.5, shade: 0.3, tex: 'wood' });
  sp(ctx, poly([[-2, -H * 0.9], [2, -H * 0.9], [10, 0], [6, 0]]), darken(WOODC, 0.15), { ink: 0.45, shade: 0.3 });
  sp(ctx, rect(-bw / 2 - 6, -H * 0.42, bw + 12, 4), WOODC, { ink: 0.5, shade: 0.3 });
  const by = -H * 0.42 - bh;
  sp(ctx, rect(-bw / 2, by, bw, bh), '#f2e8d2', { ink: 0.55, shade: 0.15, tex: 'canvas' });
  if ((o.sketch ?? 0) > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, by, bw * clamp(o.sketch), bh); ctx.clip(); ctx.translate(0, by + bh / 2); PROPS.card1843(ctx, { w: bw * 0.9, colour: o.colour ?? 0.35, to: false }); ctx.restore(); }
};
PROPS.press = (ctx, o = {}) => {
  const w = o.w ?? 130, H = o.h ?? 150, wood = '#6a4022', iron = '#3a3a40';
  for (const s of [-1, 1]) sp(ctx, rect(s > 0 ? w / 2 - 12 : -w / 2, -H, 12, H), wood, { ink: 0.6, shade: 0.35, tex: 'wood' });
  sp(ctx, rect(-w / 2, -H - 14, w, 16), darken(wood, 0.1), { ink: 0.6, shade: 0.3, tex: 'wood' });
  sp(ctx, rect(-w / 2 - 10, -78, w + 50, 14), wood, { ink: 0.6, shade: 0.3, tex: 'wood' });
  sp(ctx, rect(-w / 2 + 14, -92, w - 28, 14), '#9a9a90', { ink: 0.5, shade: 0.25, tex: 'plaster' });
  sp(ctx, rect(-w / 2 + 18, -110, w - 36, 16), iron, { ink: 0.6, shade: 0.35, gloss: 0.3 });
  sp(ctx, rect(-6, -H + 2, 12, H - 112), iron, { ink: 0.55, gloss: 0.4 });
  const cx = w / 2 + 30, cy = -84, a0 = o.turn ?? 0;
  for (let k = 0; k < 5; k++) { const a = a0 + (k * Math.PI * 2) / 5; sp(ctx, capsule(cx, cy, cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 2.6, 2.2), wood, { ink: 0.5, shade: 0.3 }); sp(ctx, circle(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 3.2), lighten(wood, 0.1), { ink: 0.45 }); }
  sp(ctx, circle(cx, cy, 8), iron, { ink: 0.55, gloss: 0.4 });
  for (const s of [-1, 1]) sp(ctx, rect(s * (w / 2 - 6) - 5, -12, 10, 12), darken(wood, 0.2), { ink: 0.5 });
};
PROPS.pillarbox = (ctx, o = {}) => {
  const r = 24, H = 140, red = o.color || '#c42a22';
  sp(ctx, rect(-r - 3, -16, 2 * r + 6, 16), darken(red, 0.25), { ink: 0.6, shade: 0.3 });
  sp(ctx, rect(-r, -H + 20, 2 * r, H - 36), red, { ink: 0.6, shade: 0.42, rim: LIGHT.rimAmt, gloss: 0.3 });
  sp(ctx, custom((p) => { p.moveTo(-r - 4, -H + 20); p.quadraticCurveTo(0, -H - 14, r + 4, -H + 20); p.closePath(); }, [-r - 4, -H - 14, r + 4, -H + 20]), red, { ink: 0.6, shade: 0.35, gloss: 0.4 });
  sp(ctx, rect(-r - 4, -H + 18, 2 * r + 8, 6), darken(red, 0.15), { ink: 0.55 });
  sp(ctx, rrect(-15, -H + 40, 30, 5, 1), '#1a0c0a', { ink: 0.4 });
  sp(ctx, rrect(-12, -H + 56, 24, 14, 1.5), '#f2ead8', { ink: 0.4, shade: 0.1 }); text(ctx, 'LETTERS', 0, -H + 63, { size: 3.6, font: 'TaleCap, sans-serif', weight: 700, color: '#2a1a1a' });
  ctx.fillStyle = rgba('#fffaf2', 0.96); ctx.beginPath(); ctx.moveTo(-r - 4, -H + 18); ctx.quadraticCurveTo(0, -H - 22, r + 4, -H + 18); ctx.quadraticCurveTo(0, -H - 6, -r - 4, -H + 18); ctx.fill();
};
PROPS.xmastree = (ctx, o = {}, t = 0) => {
  const H = o.h ?? 190, R = RNG('tree', o.seed || 0);
  sp(ctx, rect(-6, -18, 12, 18), '#5a3a22', { ink: 0.5 });
  sp(ctx, poly([[-22, 0], [22, 0], [17, -22], [-17, -22]]), '#8a2a22', { ink: 0.5, shade: 0.3 });
  for (let k = 0; k < 4; k++) { const yb = -22 - k * (H - 30) / 4.6, wb = 62 - k * 13, ht = (H - 20) * 0.38; sp(ctx, custom((p) => { p.moveTo(-wb, yb); for (let j = 0; j <= 6; j++) p.lineTo(-wb + (2 * wb * j) / 6, yb + (j % 2 ? -4 : 3)); p.lineTo(0, yb - ht); p.closePath(); }, [-wb, yb - ht, wb, yb + 3]), mix('#2f5a32', '#3e7a3a', k / 4), { ink: 0.55, shade: 0.4, rim: LIGHT.rimAmt * 0.7, tex: 'brush' }); }
  for (let k = 0; k < 26; k++) { const yy = -30 - R.r(0, H - 50), half = 58 * (1 - (-yy - 22) / (H - 10)), xx = R.r(-half, half) * 0.85; const c = R.pick(['#d8282a', '#e8b838', '#3a6ad8', '#e8e0d0']); sp(ctx, circle(xx, yy, 3.2), c, { gloss: 0.8, ink: 0.35 }); }
  for (let k = 0; k < 30; k++) { const yy = -30 - R.r(0, H - 50), half = 58 * (1 - (-yy - 22) / (H - 10)), xx = R.r(-half, half) * 0.9, a = 0.6 + 0.4 * noise1(t * 2 + k, 'tl'); glow(ctx, xx, yy, 7, '#ffd27a', 0.7 * a); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(xx, yy, 1.1, 0, 7); ctx.fill(); }
  const sy = -H - 6; ctx.save(); ctx.fillStyle = '#f2c43a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 4 : 10; ctx.lineTo(Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = LIGHT.ink; ctx.lineWidth = inkW(ctx, 0.5); ctx.stroke(); ctx.restore(); glow(ctx, 0, sy, 30, '#ffe08a', 0.6);
};
PROPS.sofa = (ctx, o = {}) => {
  const w = o.w ?? 190, c = o.color || '#3a5a6a';
  sp(ctx, rrect(-w / 2, -88, w, 50, 10), c, { ink: 0.6, shade: 0.35, tex: 'tweed', texScale: 2 });
  sp(ctx, rrect(-w / 2 + 10, -50, w - 20, 26, 8), lighten(c, 0.06), { ink: 0.55, shade: 0.3, tex: 'tweed', texScale: 2 });
  for (const s of [-1, 1]) sp(ctx, rrect(s > 0 ? w / 2 - 26 : -w / 2, -64, 26, 46, 10), darken(c, 0.05), { ink: 0.6, shade: 0.35, tex: 'tweed', texScale: 2 });
  for (const s of [-1, 1]) sp(ctx, rect(s * (w / 2 - 14) - 3, -20, 6, 20), '#3a2a1a', { ink: 0.4 });
};
PROPS.mantelcards = (ctx, o = {}) => {
  const n = o.n ?? 8, w = o.w ?? 150, R = RNG('mcards', o.seed || 0);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n + R.r(-3, 3), cw = R.r(11, 15), chh = cw * R.r(1.2, 1.5), c = R.pick(['#f4ead2', '#c42a22', '#2f6a3a', '#1e3a6a', '#f2e0b0']);
    ctx.save(); ctx.translate(x, 0); ctx.rotate(R.r(-0.08, 0.08));
    sp(ctx, poly([[-cw / 2, 0], [cw / 2, 0], [cw / 2 - 1, -chh], [-cw / 2 + 1, -chh]]), c, { ink: 0.45, shade: 0.2 });
    const m = R.i(0, 3), dark = c === '#f4ead2' || c === '#f2e0b0';
    if (m === 0) { sp(ctx, ellipse(0, -chh * 0.5, cw * 0.2, cw * 0.18), '#8a5a3a', { ink: 0.3 }); ctx.fillStyle = '#d83a2a'; ctx.beginPath(); ctx.ellipse(cw * 0.05, -chh * 0.46, cw * 0.1, cw * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (m === 1) { ctx.fillStyle = dark ? '#2f6a3a' : '#f4ead2'; ctx.beginPath(); ctx.moveTo(0, -chh * 0.85); ctx.lineTo(cw * 0.3, -chh * 0.25); ctx.lineTo(-cw * 0.3, -chh * 0.25); ctx.fill(); }
    else if (m === 2) { ctx.fillStyle = dark ? '#c42a22' : '#f4ead2'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc((k - 1) * cw * 0.15, -chh * 0.5, cw * 0.07, 0, 7); ctx.fill(); } }
    else { ctx.fillStyle = dark ? '#e8b838' : '#f4ead2'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? cw * 0.1 : cw * 0.25; ctx.lineTo(Math.cos(a) * rr, -chh * 0.5 + Math.sin(a) * rr); } ctx.fill(); }
    ctx.restore();
  }
};
PROPS.wineglass = (ctx, o = {}) => {
  sp(ctx, ellipse(0, -0.4, 3.2, 0.8), '#e8f0fa', { ink: 0.35, shade: 0 });
  line(ctx, [[0, -0.6], [0, -7]], { k: 0.5, color: '#cfe0f0' });
  const bowl = custom((p) => { p.moveTo(-3, -14); p.quadraticCurveTo(-3.2, -7, 0, -7); p.quadraticCurveTo(3.2, -7, 3, -14); p.closePath(); }, [-3.2, -14, 3.2, -7]);
  ctx.save(); ctx.clip(bowl.p); ctx.fillStyle = '#8a1a2a'; ctx.fillRect(-4, -12 + (1 - (o.fill ?? 0.6)) * 4, 8, 8); ctx.restore();
  ctx.save(); ctx.fillStyle = rgba('#e6f0ff', 0.22); ctx.fill(bowl.p); ctx.strokeStyle = LIGHT.ink; ctx.lineWidth = inkW(ctx, 0.45); ctx.stroke(bowl.p); ctx.fillStyle = rgba('#ffffff', 0.6); ctx.beginPath(); ctx.ellipse(-1.6, -11.5, 0.5, 1.8, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
};
PROPS.brush = (ctx, o = {}) => {
  sp(ctx, poly([[0, 0], [0.5, -1.6], [0.5, -2.6], [-0.5, -2.6], [-0.5, -1.6]]), o.color || '#b4322a', { ink: 0.35 });
  sp(ctx, rect(-0.55, -4.4, 1.1, 1.9), '#c9a050', { ink: 0.35, gloss: 0.5 });
  sp(ctx, capsule(0, -4.2, 0, -18, 0.45, 0.6), '#3a2418', { ink: 0.4, gloss: 0.4 });
};