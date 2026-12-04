// The first Christmas card (paint-tale example). London, 1843: Henry Cole, too busy to answer his Christmas mail, has
// the painter John Callcott Horsley design one card he can send to everyone. 22 shots from 13 voice lines.
// Facts and sources: sources.md in this folder.
const { scenes, split, core, PROPS } = TALE;
const { paint, ellipse, circle, rect, rrect, poly, custom, line, glow, vgrad, text, RNG, noise1, lerp, span, mix, rgba, darken, lighten, clamp } = core;

split('hook', 'London', 1, 'hookPile');
split('post', 'letter', 1, 'stamp');
split('ask', 'for', 1, 'sketch');
split('design', 'Horsley', 1, 'handover');
split('toast', 'feeding', 1, 'panels');
split('print', 'each', 1, 'colour');
split('price', 'Pricey', 1, 'pricey');
split('wine', 'child', 1, 'child');
split('today', 'billion', 1, 'postbox');

// ---------- people (seeds keep them the same across shots) ----------
const HENRY = { outfit: 'gent1840', hair: 'mop', hairColor: '#4a2616', skin: '#f2b27c', seed: 'henry' };
const HORSLEY = { outfit: 'painter', hair: 'mop', hairColor: '#9a6032', skin: '#f5c292', seed: 'horsley', height: 172 };
const PRINTER = { outfit: 'printer1840', hair: 'mop', hairColor: '#6a5040', skin: '#e9a872', seed: 'printer', hat: 'cap', hatColor: '#4a4038', body: 'heavy' };
const BUYER = { outfit: 'tweedsuit', hair: 'mop', hairColor: '#a2522a', skin: '#f3b882', seed: 'buyer', hat: 'top', hatColor: '#2a2226' };
const CRITIC = { outfit: 'merchant1840', hair: 'short', hairColor: 'gray', beard: 'full', beardColor: '#b8b2aa', skin: '#eeb48a', seed: 'critic', colors: { coat: '#3a3036', vest: '#8a2a22' } };
const MODERN = { outfit: 'sweater', fem: true, hair: 'long', hairColor: '#3a2014', skin: '#e8a878', seed: 'modern' };

// ---------- shared painted helpers ----------
// a wooden desk top filling a close-up (seen from above), with a soft warm glow from a lamp off frame
function deskSurface(S, o = {}) {
  S.draw((c) => {
    const col = o.color || '#7a4422';
    c.fillStyle = col; c.fillRect(-400, -300, 800, 600);
    const R = RNG('desk', o.seed || 0);
    for (let y = -300; y < 300; y += 14) { c.fillStyle = mix(col, R.f() < 0.5 ? '#3a1a0a' : '#b07040', R.r(0, 0.22)); c.fillRect(-400, y, 800, 13.4); c.fillStyle = rgba('#1a0a04', 0.5); c.fillRect(-400, y + 13.4, 800, 0.6); }
    core.TEXTURES.wood(c, rect(-400, -300, 800, 600), { amt: 0.75, scale: 0.6 });
    if (o.glow !== false) glow(c, o.gx ?? 30, o.gy ?? -40, 90, '#ffc070', 0.35);
  }, { depth: 0.99 });
}
// a hand holding a fine brush, the brush tip at (x, y), arm coming from the lower right (card-scale close-ups)
function brushHand(c, x, y) {
  c.save(); c.translate(x, y); c.scale(0.7, 0.7); c.rotate(-0.35);
  paint(c, core.capsule(1.2, -15, 1.2, -1.5, 0.35, 0.28), { fill: '#3a2418', ink: 0.4, gloss: 0.4 });
  paint(c, rect(0.75, -2.2, 0.9, 1.2), { fill: '#c9a050', ink: 0.3, gloss: 0.5 }); paint(c, poly([[1.2, 0], [1.6, -1.1], [0.8, -1.1]]), { fill: '#a8282a', ink: 0.3 });
  c.restore();
  c.save(); c.translate(x, y); c.scale(0.7, 0.7); c.rotate(-0.35);
  paint(c, core.capsule(4, -6.5, 14, 6, 3.2, 3.6), { fill: '#f1e8d8', ink: 0.6, shade: 0.35, tex: 'paper' }); // shirt sleeve
  paint(c, core.blob(2.6, -7.2, 3.4, 2.6, 'hand', 10, 0.08), { fill: '#f0b07c', ink: 0.6, shade: 0.35 }); // hand
  paint(c, core.capsule(0.6, -8.6, 1.4, -5.8, 0.75, 0.6), { fill: '#f0b07c', ink: 0.5, shade: 0.3 }); // thumb over the brush
  for (let i = 0; i < 3; i++) paint(c, core.capsule(1.6 + i * 0.4, -6.0 + i * 0.9, 0.4 + i * 0.5, -4.8 + i * 0.9, 0.62, 0.55), { fill: '#f0b07c', ink: 0.45, shade: 0.3 });
  c.restore();
}
// letters that fall onto the pile during a shot
function fallingLetters(S, n, x, yTop, yBot, t0, t1, seed) {
  const R = RNG('fall', seed);
  for (let i = 0; i < n; i++) {
    const h = S.prop('letter', { x: x + R.r(-14, 14), y: yTop, rot: R.r(-30, 30), w: R.r(13, 17), seed: 'fl' + i, depth: 1.01 });
    const a = t0 + ((t1 - t0) * i) / n, dur = 0.55, rx = R.r(-25, 25), y1 = yBot - R.r(0, 3);
    S.every((t) => { const k = clamp((t - a) / dur); h.hidden = t < a; h.y = lerp(yTop, y1, core.EASE.in(k)); h.rot = lerp(h.rot0 ?? (h.rot0 = h.rot), rx, k); });
  }
}
// the study: wallpaper, a big window with snow outside, a bookcase, pictures, a clock, the desk in front
function study(S, o = {}) {
  return S.set('room', { seed: 'study', wall: { kind: 'paper', color: '#c58a4c', accent: '#7a3a1c' }, window: { x: -175, w: 120, h: 172, top: -272 }, bookcases: [{ x: 10, w: 180, h: 250, rows: 6 }, { x: 250, w: 140, h: 245 }], frames: [{ x: -100, y: -262, w: 46, h: 34 }, { x: 140, y: -215, w: 44, h: 58, portrait: true }], clock: { x: 140, y: -128 }, desk: { x: 0, y: 36, w: 210 }, lamp: { x: 72 }, ...o });
}
// the card on the desk for close-ups (origin = card centre)
function cardOnDesk(S, o = {}) {
  deskSurface(S, { seed: o.seed || 'cd', gx: 20, gy: -30 });
  S.prop('letter', { x: -11, y: 7.5, rot: -18, w: 15, seed: 'cd1', depth: 0.995 });
  S.prop('quill', { x: 9.5, y: 6.5, rot: 62, len: 22, depth: 0.996 });
  const card = S.prop('card1843', { x: 0, y: 0, w: 13, colour: o.colour ?? 1, toName: o.toName, depth: 1 });
  return card;
}

// 1. hook: the busy man at his desk, buried in letters
scenes.hook = (S) => {
  S.look('sunlit');
  const A = study(S, { onDesk: (c, t, top) => { PROPS.letterpile(c, { n: 34, w: 80, seed: 'hookpile' }, t, S); } });
  const h = S.char({ ...HENRY, x: 4, y: 4, stance: 'sit', pose: 'hold-both', poseOpts: { w: 17, y: 34 }, armsDepth: 1.004, expr: 'worried', turn: -0.1, gaze: [0, 0.5] });
  h.hold((c) => PROPS.letterOpen(c, { w: 20, seed: 'hk', lines: ['My dear Cole,'] }), { hand: 'both', grip: 'pinch', anchors: [[-9.6, -18], [9.6, -18]], name: 'letter' });
  h.head({ nod: 0.5, tilt: -4 }, 0); h.look(0.1, 0.6, 0.4);
  S.title('WHY SEND CARDS?', { icon: 'holly' });
  S.cam.frame(h, { shot: 'mcu', move: 'in', amt: 0.1 });
};
// 2. letters keep landing on the pile
scenes.hookPile = (S) => {
  S.look('sunlit');
  deskSurface(S, { seed: 'hp' });
  const pile = S.prop('letterpile', { x: 0, y: 6, n: 34, w: 70, seed: 'hookpile', depth: 1 });
  fallingLetters(S, 5, 0, -60, -18, 0.05, S.dur * 0.8, 'hp');
  S.subject([-35, -30, 35, 8], { name: 'letter pile' });
  S.title('WHY SEND CARDS?', { icon: 'holly' });
  S.cam.push({ x: 0, y: -14, from: 78, to: 62 });
};
// 3. the Penny Post: London street, 1843
scenes.post = (S) => {
  S.look('wintergold');
  S.set('street', { seed: 'lon', shops: ['STATIONER', 'PRINT SELLER', 'POST OFFICE', 'BOOKS'], crowd: 10 });
  const h = S.char({ ...HENRY, x: -40, y: 26, hat: 'top', hatColor: '#221c20', turn: 0.45, pose: 'hold-one', poseOpts: { dx: 22, y: 44 } });
  h.move({ to: [40, 26], t0: 0, t1: S.dur + 0.6, ease: 'linear' });
  h.hold((c) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 0.4, -i * 1.1); PROPS.letter(c, { w: 15, seed: 'cl' + i, addr: false, stamp: i === 3 }); c.restore(); } }, { hand: 'R', grip: 'pinch', anchor: [-7.2, -6], angle: 0, name: 'letters' });
  S.title('LONDON, 1843');
  S.cam.frame(h, { shot: 'ms', move: 'right', amt: 0.06 });
};
// 4. a letter, a penny stamp and a penny
scenes.stamp = (S) => {
  S.look('sunlit');
  deskSurface(S, { seed: 'st', color: '#6e3c1e' });
  S.prop('letter', { x: -1, y: 4, rot: -6, w: 20, addr: 'Mr. H. Cole, Kensington', seed: 'big', depth: 1 });
  const coin = S.prop('coin', { x: 5.5, y: -40, r: 1.6, kind: 'penny', depth: 1.01 });
  S.every((t) => { const k = span(t, 0.25, 0.75, 'out3'); coin.y = lerp(-40, 5.5, k); coin.rot = lerp(-90, 12, k); });
  S.subject([-12, -10, 12, 9], { name: 'letter' });
  S.cam.push({ x: 0.5, y: -1.5, from: 36, to: 29 });
};
// 5. the pile grows; he slumps
scenes.pile = (S) => {
  S.look('sunlit');
  const A = study(S, { onDesk: (c, t, top) => { PROPS.letterpile(c, { n: 44, w: 96, seed: 'pile2', grow: 0.75 + 0.25 * span(t, 0.2, S.dur * 0.8) }, t, S); } });
  const h = S.char({ ...HENRY, x: 0, y: 4, stance: 'sit', pose: 'table', poseOpts: { top: A.desk.top }, armsDepth: 1.004, expr: 'tired', turn: 0.2 });
  h.pose('facepalm', 'piled', 0.5); h.head({ nod: 0.4, tilt: -6 }, 'piled', 0.5);
  fallingLetters(S, 4, 30, A.desk.top - 120, A.desk.top - 14, 0.1, S.dur * 0.7, 'p2');
  S.cam.frame(h, { shot: 'mcu', move: 'left', amt: 0.06 });
};
// 6. the painter's studio: Henry asks Horsley
function studio(S, o = {}) {
  return S.set('room', { seed: 'studio', wall: { kind: 'plaster', color: '#c49060' }, dado: false, window: { x: -170, w: 150, h: 200, top: -290, cols: 4, rows: 5, curtains: '#6a4a2a' }, frames: [{ x: 40, y: -230, w: 70, h: 52 }, { x: 150, y: -215, w: 48, h: 62, portrait: true }, { x: 230, y: -160, w: 60, h: 44 }], shelves: [{ x: 150, w: 120, y: -125, kind: 'jars' }], rug: { x: 0, y: 80, w: 320 }, ...o });
}
scenes.ask = (S) => {
  S.look('sunlit');
  studio(S);
  S.prop('easel', { x: 95, y: 34, sketch: 0, depth: 0.999 });
  const hor = S.char({ ...HORSLEY, x: 30, y: 20, turn: -0.4, pose: 'hold-one', poseOpts: { dx: 30, y: 10 }, expr: 'neutral', depth: 1.001 });
  hor.hold((c) => PROPS.brush(c, {}), { hand: 'R', anchor: [0, -12], angle: -70, name: 'brush' });
  const hen = S.char({ ...HENRY, x: -32, y: 26, turn: 0.45, pose: 'point', expr: 'hope' });
  hen.pose('hips', 0.9 * S.dur, 0.5);
  hor.look(-1, 0, 0.3);
  // the painter's table in the foreground: pots of colour and brushes
  S.draw((c) => { paint(c, rect(-10, 70, 150, 10), { fill: '#7a4a26', ink: 0.6, shade: 0.3, tex: 'wood' }); paint(c, rect(0, 80, 10, 60), { fill: '#5e3a1e', ink: 0.5 }); paint(c, rect(120, 80, 10, 60), { fill: '#5e3a1e', ink: 0.5 }); [['#b4322a', 10], ['#2f6a3a', 30], ['#2a4a7a', 50], ['#e0b040', 70]].forEach(([col, x]) => { paint(c, rrect(x, 54, 14, 16, 2), { fill: '#d8ccb8', ink: 0.45, shade: 0.25 }); c.fillStyle = col; c.fillRect(x + 1.5, 55.5, 11, 4); }); for (let k = 0; k < 4; k++) { c.save(); c.translate(98 + k * 5, 68); c.rotate(-0.2 + k * 0.12); PROPS.brush(c, { color: ['#b4322a', '#2f6a3a', '#2a4a7a', '#e0b040'][k] }); c.restore(); } }, { depth: 1.004 });
  S.cam.frame([hen, hor], { shot: 'cu', move: 'in', amt: 0.07 });
};
// 7. one picture for everyone: the design appears on the board
scenes.sketch = (S) => {
  S.look('sunlit');
  studio(S, { blur: 4 });
  const e = S.prop('easel', { x: 0, y: 40, sketch: 0, colour: 0.25, depth: 1 });
  S.every((t) => { e.sketch = 0.15 + 0.85 * span(t, 0, S.dur * 0.85, 'inOut'); });
  S.subject([-36, -82, 36, -30], { name: 'board' });
  S.cam.push({ x: 0, y: -56, from: 150, to: 125 });
};
// 8. the diary entry for 17 December 1843 (his own words)
scenes.design = (S) => {
  S.look('candle');
  deskSurface(S, { seed: 'di', color: '#5e341a', gx: 26, gy: -26 });
  S.prop('diary', { x: 0, y: 11, w: 40, date: 'Dec. 17. 1843', lines: ['In the Evg Horsley', 'came & brought his', 'design for', 'Christmas Cards'], depth: 1 });
  S.prop('candle', { x: 26, y: -10, height: 14, lit: true, seed: 'dc', depth: 1.01 });
  S.subject([-21, -17, 21, 12], { name: 'diary' });
  S.cam.push({ x: 7, y: -6, from: 44, to: 34 });
};
// 9. evening: Horsley hands over the design
scenes.handover = (S) => {
  S.look('candle');
  const A = S.set('room', { seed: 'eve', wall: { kind: 'panel', color: '#6a3a1c' }, window: false, fireplace: { x: 120 }, frames: [{ x: -110, y: -210, w: 70, h: 52 }], bookcases: [{ x: -230, w: 120, h: 240 }], lamp: { x: -150, lit: true }, desk: { x: -150, y: 40, w: 120 }, rug: false, dark: 0.3, lightR: 600, shelves: [{ x: 40, w: 140, y: -170, kind: 'books' }, { x: 40, w: 140, y: -225, kind: 'books' }] });
  const hen = S.char({ ...HENRY, x: -24, y: 14, turn: 0.5, pose: 'hold-one', poseOpts: { dx: 26, y: 26 }, expr: 'awe' });
  const hor = S.char({ ...HORSLEY, x: 26, y: 18, turn: -0.5, pose: 'hold-one', poseOpts: { dx: 34, y: 18 }, expr: 'smile' });
  hor.hold((c) => PROPS.card1843(c, { w: 13, to: false }), { hand: 'R', grip: 'pinch', anchor: [-6.2, 0], angle: 0, name: 'card' });
  hen.expr('grin', 'design', 0.4);
  S.cam.frame([hen, hor], { shot: 'mcu', move: 'in', amt: 0.07 });
};
// 10. the card: a family raising a toast
scenes.toast = (S) => {
  S.look('sunlit');
  cardOnDesk(S, { seed: 'c1' });
  S.subject([-3.5, -3, 3.5, 2.5], { name: 'centre panel' });
  S.cam.push({ x: 0, y: -0.6, from: 13, to: 10 });
};
// 11. ... and giving on each side: pan from the left panel to the right one
scenes.panels = (S) => {
  S.look('sunlit');
  cardOnDesk(S, { seed: 'c2' });
  S.subject([-6, -3, 6, 3], { name: 'card', crop: true });
  S.cam.move({ from: { x: -4.2, y: -0.4, h: 9.5 }, to: { x: 4.2, y: -0.4, h: 9.5 }, ease: 'inOut' });
};
// 12. the greeting
scenes.words = (S) => {
  S.look('sunlit');
  cardOnDesk(S, { seed: 'c3', toName: 'my dear Friends' });
  S.subject([-5.6, 1.4, 5.6, 3.4], { name: 'greeting' });
  S.cam.push({ x: 0, y: 1.2, from: 25, to: 22 });
};
// 13. a thousand printed: the press
function printshop(S, o = {}) {
  return S.set('room', { seed: 'press', wall: { kind: 'brick', color: '#9a5232' }, dado: false, beams: true, window: { x: -200, w: 130, h: 170, top: -280, curtains: false }, shelves: [{ x: -95, w: 120, y: -150, kind: 'paper' }, { x: -95, w: 120, y: -205, kind: 'jars' }, { x: 110, w: 120, y: -175, kind: 'paper' }], extra: (c) => { // drying lines with prints
    for (const [y, x0, x1] of [[-236, -220, 260], [-206, -160, 240]]) { c.strokeStyle = '#3a2a1a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + 10, x1, y); c.stroke(); for (let x = x0 + 14; x < x1 - 10; x += 26) { const yy = y + 10 * (1 - ((2 * (x - x0)) / (x1 - x0) - 1) ** 2); c.save(); c.translate(x, yy); PROPS.card1843(c, { w: 18, colour: 0, to: false }); c.restore(); } }
  }, ...o });
}
scenes.print = (S) => {
  S.look('sunlit');
  printshop(S);
  const pr = S.prop('press', { x: 150, y: 30, depth: 0.999 });
  S.every((t) => { pr.turn = t * 1.2; });
  S.prop('cardstack', { x: -62, y: 60, n: 26, w: 16, depth: 1.003 });
  const p = S.char({ ...PRINTER, x: 0, y: 14, turn: -0.1, pose: 'hold-both', poseOpts: { w: 26, y: 16 }, expr: 'determined' });
  // a fresh sheet of six cards, printed but not coloured yet, held up by its top corners
  p.hold((c) => { paint(c, rect(-28, 0, 56, 36), { fill: '#f3ead6', ink: 0.5, shade: 0.12, tex: 'paper' }); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { c.save(); c.translate(-18 + k * 18, 9 + r * 18); PROPS.card1843(c, { w: 16, colour: 0, to: false }); c.restore(); } }, { hand: 'both', grip: 'pinch', anchors: [[-27, 14], [27, 14]], name: 'sheet' });
  p.expr('smile', 'thousand', 0.4);
  S.cam.frame(p, { shot: 'mcu', move: 'in', amt: 0.08 });
};
// 14. each one colored by hand
scenes.colour = (S) => {
  S.look('sunlit');
  deskSurface(S, { seed: 'cl', color: '#80502a' });
  const card = S.prop('card1843', { x: 0, y: 0, w: 13, colour: 0, depth: 1, to: false });
  S.every((t) => { card.colour = span(t, 0.1, S.dur * 0.95, 'inOut'); });
  // the colourist's hand comes in from the right with a fine brush; the tip follows the colouring across the card
  S.draw((c, t) => { const k = span(t, 0.1, S.dur * 0.95, 'inOut'), tx = lerp(-2.6, 2.4, k) + Math.sin(t * 9) * 0.25, ty = -0.6 + Math.cos(t * 7) * 0.3; brushHand(c, tx, ty); }, { depth: 1.01 });
  S.subject([-6.5, -4, 6.5, 4], { name: 'card' });
  S.cam.push({ x: -1, y: 0, from: 16, to: 13 });
};
// 15. a shilling each
function shop(S, o = {}) {
  return S.set('room', { seed: 'shop', wall: { kind: 'panel', color: '#7a4422' }, dado: false, window: { x: 190, w: 130, h: 180, top: -280, curtains: '#2e4a3a' }, shelves: [{ x: -120, w: 160, y: -150, kind: 'books' }, { x: -120, w: 160, y: -205, kind: 'paper' }, { x: 40, w: 120, y: -190, kind: 'jars' }], counter: { x: 0, y: 46, w: 320 }, lamp: { x: -100, lit: false }, ...o });
}
scenes.price = (S) => {
  S.look('sunlit');
  deskSurface(S, { seed: 'pr', color: '#6a3a1a' });
  S.prop('card1843', { x: -2, y: -1, w: 13, rot: -4, depth: 1 });
  S.draw((c) => { c.save(); c.translate(4.4, 4.2); c.rotate(0.12); paint(c, rrect(-2.2, -1.2, 4.4, 2.4, 0.4), { fill: '#f4ead2', ink: 0.5, shade: 0.1 }); text(c, '1s.', 0, 0.05, { size: 1.5, font: 'TaleSerif, serif', weight: 400, color: '#2a1a12' }); c.restore(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(3.4, 3.1); c.lineTo(2.8, 2.2); c.stroke(); }, { depth: 1.002 });
  const coin = S.prop('coin', { x: 2, y: -30, r: 1.3, kind: 'shilling', depth: 1.01 });
  S.every((t) => { const k = span(t, 0.2, 0.7, 'out3'); coin.y = lerp(-30, 5.6, k); coin.rot = lerp(-120, 8, k); });
  S.subject([-8.5, -5, 8.5, 7], { name: 'card and coin' });
  S.cam.push({ x: 0, y: 0.5, from: 21, to: 17 });
};
// 16. pricey for the time
scenes.pricey = (S) => {
  S.look('sunlit');
  const A = shop(S);
  const b = S.char({ ...BUYER, x: 0, y: 12, pose: 'table', poseOpts: { top: A.counter.top }, armsDepth: 1.004, expr: 'shock', turn: 0.15 });
  b.head({ tilt: 4 }, 0.3, 0.3);
  S.cam.frame(b, { shot: 'mcu', move: 'in', amt: 0.1 });
};
// 17. not everyone was pleased
scenes.wine = (S) => {
  S.look('sunlit');
  S.set('room', { seed: 'parlour', wall: { kind: 'paper', color: '#8a3a2a', accent: '#d8a050' }, window: { x: 160, w: 110, h: 170, top: -270, curtains: '#4a2a3a' }, fireplace: { x: -150 }, frames: [{ x: 30, y: -215, w: 64, h: 50 }], rug: { x: 0, y: 70, w: 340 } });
  const c = S.char({ ...CRITIC, x: 0, y: 16, pose: 'hold-both', poseOpts: { w: 16, y: 30 }, expr: 'angry', turn: 0.1 });
  c.hold((cx) => PROPS.card1843(cx, { w: 13, to: false }), { hand: 'both', grip: 'pinch', anchors: [[-6.3, 0], [6.3, 0]], name: 'card' });
  c.head({ nod: 0.5 }, 0); c.look(0, 0.8);
  S.cam.frame(c, { shot: 'cu', move: 'in', amt: 0.09 });
};
// 18. the child with the glass (push in on the card)
scenes.child = (S) => {
  S.look('sunlit');
  cardOnDesk(S, { seed: 'c4' });
  S.subject([-1.4, -0.4, 1.0, 2.4], { name: 'child' });
  S.cam.push({ x: -0.2, y: 0.9, from: 8.5, to: 5.2 });
};
// 19. but the idea stuck: the street at dusk, everyone carrying cards
scenes.stuck = (S) => {
  S.look('wintergold', { sky: ['#b8606a', '#f6c48a'] });
  S.set('street', { seed: 'dusk', shops: ['CARDS', 'STATIONER', 'PRINTS', 'TOYS'], crowd: 22, snow: 1.2 });
  const a = S.char({ ...BUYER, x: -60, y: 30, turn: 0.5, pose: 'hold-one', poseOpts: { dx: 26, y: 12 }, expr: 'smile' });
  a.hold((c) => PROPS.card1843(c, { w: 13, to: false }), { hand: 'R', grip: 'pinch', anchor: [-6.2, 0], angle: 0, name: 'card' });
  a.move({ to: [10, 30], t0: 0, t1: S.dur + 0.8, ease: 'linear' });
  const b = S.char({ outfit: 'lady1840', fem: true, hair: 'bun', hairColor: '#5a3020', skin: '#f2bc90', seed: 'lady', x: 70, y: 34, turn: -0.5, pose: 'carry', expr: 'smile' });
  S.cam.frame([a, b], { shot: 'ms', move: 'right', amt: 0.06 });
};
// 20. today: a mantel full of cards
scenes.today = (S) => {
  S.look('cozy');
  const A = S.set('room', { seed: 'home', wall: { kind: 'plaster', color: '#c89a70' }, dado: false, window: { x: -190, w: 120, h: 160, top: -260, shafts: false, curtains: '#3a4a6a' }, fireplace: { x: 60, color: '#e8dccc' }, mirror: false, frames: [{ x: 60, y: -215, w: 84, h: 56 }, { x: 230, y: -190, w: 50, h: 64 }], rug: { x: 0, y: 70, w: 360 }, extra: (c, t) => { c.save(); c.translate(60, -128); PROPS.mantelcards(c, { n: 9, w: 160, seed: 'mc' }); c.restore(); } });
  S.prop('xmastree', { x: -110, y: 30, h: 200, depth: 1.003 });
  const m = S.char({ ...MODERN, x: 40, y: 30, turn: -0.3, pose: 'hold-one', poseOpts: { dx: 30, y: -20 }, expr: 'smile', depth: 1.002 });
  m.hold((c) => PROPS.mantelcards(c, { n: 1, w: 14, seed: 'one' }), { hand: 'R', grip: 'pinch', anchor: [0, -8], angle: -90, name: 'card' });
  S.title('BRITAIN, TODAY');
  S.cam.frame(m, { shot: 'mcu', move: 'in', amt: 0.08, dx: -0.1 });
};
// 21. around a billion a year
scenes.postbox = (S) => {
  S.look('cozy', { sky: ['#2a3058', '#6a5a80'] });
  S.set('street', { seed: 'now', shops: ['CARDS', 'NEWS', 'CAFE', 'BOOKS'], crowd: 0, lamps: [-120, 200], snow: 1, blur: 5 });
  const pb = S.prop('pillarbox', { x: 30, y: 70, depth: 1.03 });
  for (let i = 0; i < 6; i++) { const L = S.prop('letter', { x: 30 + (i - 2.5) * 6, y: -90, w: 14, rot: (i - 2.5) * 12, seed: 'pb' + i, depth: 1.035, paper: ['#c42a22', '#f4ead2', '#2f6a3a', '#1e3a6a', '#f2e0b0', '#c42a22'][i] }); const a = 0.2 + i * 0.32; S.every((t) => { const k = span(t, a, a + 0.5, 'in'); L.hidden = t > a + 0.5; L.y = lerp(-110, -30, k); L.alpha = 1 - clamp((k - 0.8) / 0.2); }); }
  S.subject(pb, { name: 'post box' });
  S.cam.push({ x: 30, y: -40, from: 260, to: 225 });
};
// 22. all because one busy man couldn't keep up with his mail (loops to the start)
scenes.loop = (S) => {
  S.look('sunlit');
  const A = study(S, { onDesk: (c, t, top) => { PROPS.letterpile(c, { n: 34, w: 80, seed: 'hookpile' }, t, S); c.save(); c.translate(-62, top - 1); PROPS.cardstack(c, { n: 12 }); c.restore(); } });
  const h = S.char({ ...HENRY, x: 4, y: 4, stance: 'sit', pose: 'hold-both', poseOpts: { w: 17, y: 34 }, armsDepth: 1.004, expr: 'smile', turn: -0.1 });
  h.hold((c) => PROPS.card1843(c, { w: 13, to: false }), { hand: 'both', grip: 'pinch', anchors: [[-6.3, 0], [6.3, 0]], name: 'card' });
  h.head({ nod: 0.3 }, 0); h.look(0.1, 0.5);
  S.cam.frame(h, { shot: 'mcu', move: 'in', amt: 0.1 });
};
