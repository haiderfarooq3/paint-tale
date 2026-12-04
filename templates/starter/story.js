// A starter paint-tale piece: three shots, one per voice line. Replace the script, run voice, then build your scenes.
// Each scenes.<line id> paints a fresh 2D set for that line. S.at('word') gives the local time of a spoken word.
// Units are cm, y points down, the floor line is y = 0 (a standing person's feet). See SKILL.md for the full API and
// examples/first-card/story.js for a full 22-shot story.
const { scenes, core, PROPS } = TALE;

const CLERK = { outfit: 'tweedsuit', hair: 'mop', hairColor: '#5a3020', skin: '#f2b27c', seed: 'clerk' };

scenes.place = (S) => { // a rich room, the clerk behind the counter, the yellow place title at the top
  S.look('sunlit');
  const A = S.set('room', { wall: { kind: 'panel', color: '#7a4422' }, dado: false, window: { x: -170 }, bookcases: [{ x: 10, w: 180, h: 250, rows: 6 }], counter: { x: 0, y: 46, w: 300 }, lamp: { x: 90 } });
  const c = S.char({ ...CLERK, x: 0, y: 12, pose: 'table', poseOpts: { top: A.counter.top }, armsDepth: 1.004, expr: 'neutral' });
  c.expr('surprised', 'idea', 0.3);
  S.title('SOMEWHERE, 1849');
  S.cam.frame(c, { shot: 'mcu', move: 'in', amt: 0.1 }); // eye line above the captions at 0.715
};

scenes.idea = (S) => { // a big prop close-up: a letter on a desk, the camera pushes in
  S.look('candle');
  S.draw((c) => { c.fillStyle = '#6e3c1e'; c.fillRect(-300, -300, 600, 600); core.TEXTURES.wood(c, core.rect(-300, -300, 600, 600), { amt: 0.7, scale: 0.6 }); }, { depth: 0.99 });
  S.prop('letterOpen', { x: 0, y: 12, w: 18, lines: ['Closing time,'], seed: 'idea' });
  S.prop('quill', { x: 6, y: 9, rot: 40, len: 18, depth: 1.01 });
  S.subject([-10, -12, 10, 12], { name: 'letter' });
  S.cam.push({ x: 0, y: -1, from: 46, to: 38 });
};

scenes.today = (S) => { // the same idea today: a cosy modern room
  S.look('cozy');
  S.set('room', { wall: { kind: 'plaster', color: '#c89a70' }, dado: false, window: { x: -190, shafts: false, curtains: '#3a4a6a' }, fireplace: { x: 60 } });
  const m = S.char({ outfit: 'sweater', fem: true, hair: 'long', hairColor: '#3a2014', seed: 'today', x: 0, y: 30, expr: 'smile', pose: 'wave' });
  S.title('TODAY');
  S.cam.frame(m, { shot: 'mcu', move: 'in', amt: 0.08 });
};