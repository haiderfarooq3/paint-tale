// paint-tale 'anime' preset example: a second-person story with expressive faces, weathered rooms and karaoke captions.
// Facts: examples/first-card/sources.md (the V&A: unanswered Christmas mail piling up; Cole asked his friend Horsley).
const { scenes, core, PROPS } = TALE;
const YOU = { outfit: 'gent1840', hair: 'messy', hairColor: '#3a2014', skin: '#f2c49a', eyes: 'brown', seed: 'you-cole' };
const FRIEND = { outfit: 'painter', hair: 'sidepart', hairColor: '#8a5a30', skin: '#f5caa0', eyes: 'hazel', seed: 'friend' };

scenes.you = (S) => {
  S.look('indoor');
  const A = S.set('room', { seed: 'office', wall: { kind: 'plaster', color: '#c8b494', weathered: true }, dado: -100, panel: '#5a3a24', window: { x: -150, w: 120, h: 170, top: -270, curtains: false }, bookcases: [{ x: 60, w: 150, h: 230, rows: 5 }], desk: { x: 0, y: 36, w: 200 }, lamp: { x: 70, lit: false } });
  const y = S.char({ ...YOU, x: 0, y: 4, stance: 'sit', pose: 'table', poseOpts: { top: A.desk.top }, armsDepth: 1.004, expr: 'tired', turn: -0.2 });
  y.expr('worried', 'December', 0.3);
  S.cam.frame(y, { shot: 'mcu', move: 'in', amt: 0.1 });
};
scenes.desk = (S) => {
  S.look('indoor');
  S.draw((c) => { c.fillStyle = '#6a4a32'; c.fillRect(-300, -300, 600, 600); core.TEXTURES.wood(c, core.rect(-300, -300, 600, 600), { amt: 0.7, scale: 0.6 }); }, { depth: 0.99 });
  const pile = S.prop('letterpile', { x: 0, y: 8, n: 40, w: 80, seed: 'yd', depth: 1 });
  S.every((t) => { pile.grow = 0.7 + 0.3 * core.span(t, 0.2, S.dur * 0.9); });
  S.subject([-40, -30, 40, 10], { name: 'letters' });
  S.cam.push({ x: 0, y: -12, from: 80, to: 64 });
};
scenes.friend = (S) => {
  S.look('indoor');
  S.set('room', { seed: 'atelier', wall: { kind: 'plaster', color: '#b8a080', weathered: true }, dado: false, window: { x: -170, w: 150, h: 200, top: -290, cols: 4, rows: 5, curtains: false }, frames: [{ x: 40, y: -230, w: 70, h: 52 }, { x: 150, y: -215, w: 48, h: 62, portrait: true }], shelves: [{ x: 150, w: 120, y: -125, kind: 'jars' }] });
  const f = S.char({ ...FRIEND, x: 28, y: 20, turn: -0.4, expr: 'surprised', pose: 'hips' });
  const y = S.char({ ...YOU, x: -28, y: 26, turn: 0.45, pose: 'shrug', expr: 'hope' });
  f.expr('smile', 'send', 0.3); f.look(-1, 0, 0.2);
  S.cam.frame([y, f], { shot: 'cu', move: 'in', amt: 0.07 });
};