// "The Toledo War": Michigan vs Ohio over a wrong map (English, Kokoro am_michael, ~58 s, TikTok 1080x1920). Brand layer: brand.js
import { cam, pin, ping, path, end, start, add, X, W, H, clamp, lerp, EASE, P, WORDS, cue, dim, atlasName, icon } from './map.js';
import { area, loadArea } from './v2.js';
import { stage, drawActor, mapActor, sky, hill, cloud, bubble, snow, PROPS } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';

// word time helper: w('Michigan', 3) = start of the 3rd "Michigan" (case-sensitive, punctuation ignored); we('x') = its end
const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];

const ST = await loadArea('kit/states.geojson', p => p.name === 'Michigan');
const OH = await loadArea('kit/states.geojson', p => p.name === 'Ohio');
const cen = r => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);
const UP = ST.filter(r => { const [lo, la] = cen(r); return la > 45.6 && lo < -84.2; }), LP = ST.filter(r => !UP.includes(r));
const MI_BLUE = '#1f5fd6', OH_RED = '#d42a2a', GOLD = '#ffb000';
const TIP = [-87.2, 41.62], TOLEDO = [-83.555, 41.654], DC = [-77.04, 38.9], KEW = [-88.35, 47.15], IRON = [-87.6, 46.48];
const FULTON = 41.62, WRONG = 41.98;
const STRIP = [[[-84.806, FULTON], [-83.43, FULTON], [-83.45, 41.735], [-84.806, 41.696]]];

brandCaptions({ y: 1235, size: 92 });
bug({ until: 56.9 });

// ---------------------------------------------------------------- camera
cam(0, { lon: -84.3, lat: 43.0, span: 9.6 });
cam(w('map', 1), { lon: -84.4, lat: 43.2, span: 8.6, ease: 'sine' });
cam(we('history'), { lon: -84.2, lat: 43.0, span: 7.9, ease: 'sine' });
cam(w('Congress') - .3, { lon: -85.3, lat: 42.4, span: 6.4, ease: 'io' });          // hidden behind the scene
cam(w('due'), { lon: -85.3, lat: 42.2, span: 6.0, ease: 'sine' });
cam(w('wrong', 2), { lon: -85.3, lat: 42.1, span: 5.6, ease: 'sine' });
cam(w('So', 1), { lon: -85.0, lat: 41.95, span: 5.0, ease: 'sine' });
cam(w('Lake', 2) + .1, { lon: -83.95, lat: 41.75, span: 2.5, ease: 'io' });
cam(w('Toledo'), { lon: -83.9, lat: 41.72, span: 2.15, ease: 'sine' });
cam(w('militias'), { lon: -83.85, lat: 41.72, span: 1.85, ease: 'sine' });
cam(w('Then', 1) - .1, { lon: -80.9, lat: 40.6, span: 11.5, ease: 'io' });
cam(w('Ohio', 1), { lon: -81.4, lat: 40.9, span: 10.5, ease: 'sine' });
cam(w('got'), { lon: -86.6, lat: 45.7, span: 8.6, ease: 'io' });
cam(w('frozen'), { lon: -86.8, lat: 46.2, span: 7.6, ease: 'sine' });
cam(w('miners') - .1, { lon: -87.9, lat: 46.7, span: 4.4, ease: 'io' });
cam(we('iron'), { lon: -87.9, lat: 46.7, span: 4.0, ease: 'sine' });
cam(w('Worth'), { lon: -86.9, lat: 46.2, span: 7.8, ease: 'io' });
cam(w('So', 2), { lon: -84.6, lat: 43.6, span: 9.2, ease: 'io' });
cam(w('But', 2), { lon: -84.6, lat: 43.6, span: 8.6, ease: 'sine' });

// ---------------------------------------------------------------- 1. hook: Michigan vs Ohio lit up, swords on the border
area(LP, { at: 0, until: w('got') - .1, color: MI_BLUE, sfx: false, fade: [w('In', 1), .55] });
area(UP, { at: 0, until: w('Congress'), color: MI_BLUE, sfx: false });
area(OH, { at: .15, until: w('got') - .1, color: OH_RED, sfx: false, fade: [w('In', 1), .55] });
hook([{ text: 'MICHIGAN', size: 150, at: 0 }, { text: 'VS', size: 120, mark: true, at: .25 }, { text: 'OHIO', size: 150, at: .45 }], { at: 0, until: we('map', 1) + .1, y: 330 });
cue(0, 'hit');
add({ kind: 'swords', t0: w('war', 1) - .1, t1: we('map', 1) + .2, z: 8, sfx: 'stamp', draw(t) { const a = clamp((t - this.t0) / .3), o = clamp((t - this.t1) / .25); if (a <= 0 || o >= 1) return;
  const [x, y] = P(-83.9, 41.75); X.save(); X.translate(x, y); const s = .42 * EASE.back(a) * (1 - EASE.in(o)); X.scale(s, s); X.rotate(Math.sin(t * 8) * .05); PROPS.swords(t); X.restore(); } });
bstamp({ x: 560, y: 760 }, 'LOST', { at: w('lost', 1), until: w('best') - .05, size: 150 });
add({ kind: 'glow', t0: w('best') - .05, t1: w('In', 1), z: 2, draw(t) { const a = clamp((t - this.t0) / .4), o = clamp((t - this.t1) / .3); if (a <= 0 || o >= 1) return;   // tease the Upper Peninsula
  X.save(); X.globalAlpha = (a - o) * (.55 + .25 * Math.sin(t * 9)); X.shadowColor = GOLD; X.shadowBlur = 40; X.fillStyle = 'rgba(255,190,40,.55)';
  const p = new Path2D(); for (const r of UP) { r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); } X.fill(p); X.restore(); } });
icon([-86.8, 46.75], 'question', { at: w('loss') - .05, until: w('In', 1), badge: 'hex', size: 1.3, color: GOLD, sfx: 'pop' });

// ---------------------------------------------------------------- 2. 1787: the founders draw a straight line on their (wrong) map
const S1a = w('Congress') - .35, S1b = w('due') - .02;
const founderA = { spec: { skin: '#f2c29b', hair: { c: '#eeeeee', style: 'wavy' }, tunic: '#24365f', trim: '#e8d6a8', tricorn: '#1d1f26', seed: 3 }, x: 300, y: 1110, size: 560, at: S1a,
  mood: [[0, 'proud'], [w('straight'), 'smug']], armR: [[0, [40, 30]], [w('drew'), [120, 30]], [w('straight'), [95, 10]], [w('line', 1), [80, 5]]], itemR: [[0, 'quill']], look: [[0, [1, -.5]]] };
const founderB = { spec: { skin: '#e0a77c', hair: { c: '#e6e6e6', style: 'curly' }, tunic: '#5a3a24', trim: '#e8d6a8', tricorn: '#2a2018', seed: 5, age: 1 }, x: 820, y: 1110, size: 540, at: S1a + .15,
  mood: [[0, 'happy']], armL: [[0, [60, 70]]], itemL: [[0, 'scroll']], look: [[0, [-1, -.4]]], talk: [[w('border'), w('line', 1) + .3]] };
stage({ at: S1a, until: S1b, enter: 'zoom', exit: 'zoom',
  cam: [[S1a, [540, 860, 1]], [S1b, [540, 820, 1.08]]],
  bg: t => {
    X.fillStyle = '#7a4b33'; X.fillRect(-400, -400, 1900, 1600); X.fillStyle = 'rgba(0,0,0,.12)'; for (let x = -400; x < 1500; x += 150) X.fillRect(x, -400, 10, 1600);
    X.fillStyle = '#5a3524'; X.fillRect(-400, 1100, 1900, 1000); X.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 1130; y < 2000; y += 70) X.fillRect(-400, y, 1900, 6);
    // the 1787 wall map
    X.save(); X.translate(540, 560); X.rotate(-.015); X.fillStyle = 'rgba(0,0,0,.3)'; X.fillRect(-385, -255, 790, 530); X.fillStyle = '#f0dfb5'; X.fillRect(-395, -265, 790, 530); X.lineWidth = 10; X.strokeStyle = '#2a1c15'; X.strokeRect(-395, -265, 790, 530);
    X.fillStyle = '#9cc3c9'; X.strokeStyle = '#4b3b2a'; X.lineWidth = 6;
    const lm = new Path2D(); lm.moveTo(-250, -240); lm.bezierCurveTo(-170, -200, -150, -40, -200, 60); lm.bezierCurveTo(-230, 110, -280, 90, -290, 20); lm.bezierCurveTo(-300, -80, -320, -200, -250, -240); X.fill(lm); X.stroke(lm);
    const le = new Path2D(); le.moveTo(110, 160); le.bezierCurveTo(200, 70, 330, 20, 380, 0); le.lineTo(380, 60); le.bezierCurveTo(300, 110, 200, 180, 130, 200); le.closePath(); X.fill(le); X.stroke(le);
    X.font = '34px MapSerif'; X.fillStyle = '#4b3b2a'; X.textAlign = 'center'; X.fillText('Lake Michigan', -235, 140); X.fillText('Lake Erie', 270, 140);
    const k = EASE.io(clamp((t - w('straight')) / (w('due') - w('straight') - .1)));
    if (k > 0) { X.strokeStyle = '#c8202c'; X.lineWidth = 9; X.setLineDash([26, 14]); X.beginPath(); X.moveTo(-215, 70); X.lineTo(-215 + 600 * k, 70); X.stroke(); X.setLineDash([]); }
    X.restore();
  },
  draw: t => { drawActor(founderA, t); drawActor(founderB, t); } });
yearTab('1787', { at: w('1787'), until: S1b + .1 });

// ---------------------------------------------------------------- 3. the line on the real map: drawn from the wrong tip, then it drops south
const LINE_E = -83.25;
add({ kind: 'line', t0: S1b, t1: w('Both') + .1, z: 6, sfx: 'swish', draw(t) {
  const a = EASE.io(clamp((t - this.t0) / 1.6)), drop = EASE.io(clamp((t - w('lake', 1)) / .9)), o = clamp((t - this.t1) / .3); if (a <= 0 || o >= 1) return;
  const lat = lerp(WRONG, FULTON, drop), lonE = lerp(TIP[0], LINE_E, a);
  const [x0, y0] = P(TIP[0] + .02, lat), [x1, y1] = P(lonE, lat);
  X.save(); X.globalAlpha = 1 - o; X.lineCap = 'round'; X.strokeStyle = 'rgba(0,0,0,.45)'; X.lineWidth = 16; X.beginPath(); X.moveTo(x0, y0 + 4); X.lineTo(x1, y1 + 4); X.stroke();
  X.strokeStyle = drop > .5 ? BR.yellow : '#f3e6c4'; X.lineWidth = 10; X.setLineDash([30, 16]); X.lineDashOffset = -t * 60; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.setLineDash([]);
  if (drop > 0 && drop < 1) { const [ax, ay] = P(-85.4, lerp(WRONG, FULTON, drop) + .25); X.fillStyle = BR.yellow; X.strokeStyle = BR.ink; X.lineWidth = 6; X.beginPath(); X.moveTo(ax - 34, ay - 40); X.lineTo(ax + 34, ay - 40); X.lineTo(ax + 34, ay); X.lineTo(ax + 60, ay); X.lineTo(ax, ay + 60); X.lineTo(ax - 60, ay); X.lineTo(ax - 34, ay); X.closePath(); X.fill(); X.stroke(); }
  X.restore(); } });
tag([TIP[0], WRONG], '1787 MAP', { at: w('due') + .3, until: w('lake', 1), dy: -70, dx: 40, size: 56, bg: '#f3e6c4', color: BR.ink, sfx: 'pop' });
bstamp({ x: 540, y: 560 }, 'WRONG', { at: w('wrong', 2), until: w('lake', 1) + .2, size: 140 });
pin(TIP, { at: w('lake', 1) + .2, until: w('Both'), label: 'REAL TIP', size: 1.2, labelSize: 46, sfx: 'pin' });
ping([-83.43, FULTON], { at: w('Erie'), until: w('Both') + .3 });

// ---------------------------------------------------------------- 4. the Toledo Strip
add({ kind: 'strip', t0: w('strip') - .1, t1: w('Then', 1) + 1.2, z: 3, sfx: 'pop', draw(t) {
  const a = clamp((t - this.t0) / .5), o = clamp((t - this.t1) / .4); if (a <= 0 || o >= 1) return; const red = EASE.io(clamp((t - w('Ohio', 1)) / .5));
  const p = new Path2D(); STRIP[0].forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath();
  X.save(); X.globalAlpha = a * (1 - o); X.fillStyle = red > 0 ? `rgba(212,42,42,${.35 + .4 * red})` : 'rgba(255,210,63,.35)'; X.fill(p); X.clip(p);
  if (red < 1) { X.globalAlpha *= 1 - red; X.strokeStyle = 'rgba(255,210,63,.95)'; X.lineWidth = 10; for (let i = -60; i < 60; i++) { const x = i * 40 + (t * 40) % 40; X.beginPath(); X.moveTo(x, -10); X.lineTo(x + 1900, 1910); X.stroke(); } }
  X.restore(); X.save(); X.globalAlpha = a * (1 - o); X.strokeStyle = red > .5 ? '#fff' : BR.yellow; X.lineWidth = 6; X.stroke(p); X.restore(); } });
tag([-84.3, 42.05], 'MICHIGAN', { at: w('Both'), until: w('Then', 1), size: 62, bg: MI_BLUE });
tag([-84.3, 41.35], 'OHIO', { at: w('sides') - .05, until: w('Then', 1), size: 62, bg: OH_RED });
pin(TOLEDO, { at: w('Toledo'), until: w('Then', 1) + .2, label: 'TOLEDO', size: 1.3, labelSize: 52, sfx: 'pin' });

// ---------------------------------------------------------------- 5. 1835: militias march on the strip
yearTab('1835', { at: w('1835'), until: w('Michigan', 3) - .1 });
const MIL = (c, hat) => ({ skin: '#f2c29b', hair: { c: '#4a3020', style: 'short' }, tunic: c, trim: '#e8d6a8', belt: '#2a1c15', tophat: hat });
const M0 = w('sent') - .25, M1 = w('Michigan', 3) - .1;
[[-.09, 0], [.09, 1], [0, 2]].forEach(([dx, i]) => {
  mapActor(null, { spec: MIL('#2a4f9e', '#1f2430'), route: [[M0, [-83.9 + dx, 41.93 - Math.abs(dx)]], [M1, [-83.9 + dx, 41.76 - Math.abs(dx)]]], at: M0 + i * .08, until: M1 + .1, size: 230, seed: i,
    walk: [[M0, M1]], mood: [[0, 'angry']], itemR: [[0, 'musket']], armR: [[0, [30, 40]]] }, { sfx: i ? false : 'pop' });
  mapActor(null, { spec: MIL('#a3262b', '#3a2a20'), route: [[M0, [-83.65 + dx, 41.42 - Math.abs(dx)]], [M1, [-83.65 + dx, 41.56 - Math.abs(dx)]]], at: M0 + .2 + i * .08, until: M1 + .1, size: 230, seed: 7 + i,
    walk: [[M0, M1]], mood: [[0, 'angry']], itemR: [[0, 'musket']], armR: [[0, [30, 40]]] }, { sfx: false });
});

// ---------------------------------------------------------------- 6. scenes: the boy governor, the shots, the pocketknife
const G0 = w('Michigan', 3) - .12, G1 = w('Shots') - .05, K0 = w('The', 2) - .05, K1 = w('Then', 1) - .1;
const mason = { spec: { skin: '#f2c29b', hair: { c: '#3a2416', style: 'wavy' }, tunic: '#1d2b4f', trim: '#e8b23a', cape: '#2a4f9e', cheeks: true, seed: 11 }, x: 540, y: 1110, size: 640, at: G0 + .1,
  mood: [[0, 'proud'], [w('governor'), 'smug']], armL: [[0, [40, 120]]], armR: [[0, [40, 120]], [w('23-year-old'), [150, 20]]], jump: [{ at: w('led'), dur: .35, h: 70 }], talk: [] };
stage({ at: G0, until: G1, enter: 'whip', exit: 'whip', whipDir: 1,
  cam: [[G0, [540, 900, 1.05]], [G1, [540, 880, 1.14]]],
  bg: t => { X.fillStyle = '#2a4f9e'; X.fillRect(-400, -400, 1900, 1600); X.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 14; i++) { X.save(); X.translate(540, 700); X.rotate(i * Math.PI / 7 + t * .2); X.fillRect(0, -60, 1600, 120); X.restore(); }
    X.fillStyle = '#16264a'; X.fillRect(-400, 1100, 1900, 1000); },
  draw: t => { drawActor(mason, t); } });
tag({ x: 540, y: 330 }, 'STEVENS T. MASON', { at: w('governor') - .3, until: G1, size: 64, bg: BR.ink });
hook([{ text: 'AGE 23', size: 150, mark: true }], { at: w('23-year-old'), until: G1, y: 500 });

const vol = (side, at) => ({ at, side });
const SH = [w('Shots'), w('fired')];
const soldier = (c, hat, x, flip, seed) => ({ spec: MIL(c, hat), x, y: 1100, size: 470, seed, flip: [[0, flip]],
  mood: [[0, 'angry'], [w('Nobody'), 'shock'], [w('hit') + .2, 'laugh']], itemR: [[0, 'musket']], armR: [[0, [70, 60]], [SH[0] - .15, [150, 10]]], armL: [[0, [10, 6]]] });
const army = [soldier('#2a4f9e', '#1f2430', 170, false, 1), soldier('#2a4f9e', '#1f2430', 360, false, 2), soldier('#a3262b', '#3a2a20', 720, true, 3), soldier('#a3262b', '#3a2a20', 910, true, 4)];
const field = t => { sky('#8fd0f5', '#fff1cf', -300, 1100); cloud(200, 260, .9, t); cloud(820, 180, .7, t); for (let i = 0; i < 6; i++) hill(i * 220, 1100, 360, 160, ['#5ea345', '#6db04f'][i % 2], 1);
  X.fillStyle = '#79bb58'; X.fillRect(-400, 1090, 1900, 1000); for (let i = 0; i < 7; i++) { const x = -60 + i * 190; X.fillStyle = '#6b4a2e'; X.fillRect(x - 12, 860, 24, 240); X.fillStyle = '#3f8f3a'; X.beginPath(); X.arc(x, 820, 90, 0, 7); X.fill(); } };
stage({ at: G1, until: K0, enter: 'whip', exit: 'whip', whipDir: 1,
  cam: [[G1, [540, 900, 1]], [w('Nobody'), [540, 880, 1.1]]],
  bg: field,
  draw: t => { army.forEach(a => drawActor(a, t));
    for (const s of SH) { const u = (t - s) / 1.2; if (u < 0 || u > 1) continue; for (const [x, d] of [[230, 1], [420, 1], [660, -1], [850, -1]]) { X.save(); X.globalAlpha = 1 - u; X.fillStyle = '#f4f4f4'; X.strokeStyle = '#2a1c15'; X.lineWidth = 6; for (let k = 0; k < 4; k++) { X.beginPath(); X.arc(x + d * (30 + k * 30 + u * 60), 420 - k * 26 - u * 80, 34 + k * 8 + u * 30, 0, 7); X.fill(); X.stroke(); } X.restore(); }
      const bx = lerp(300, 780, clamp(u * 2.5)); X.save(); X.globalAlpha = clamp(1 - u * 2.5); X.fillStyle = '#2a1c15'; X.beginPath(); X.arc(bx, 300 - u * 120, 12, 0, 7); X.arc(1080 - bx, 300 - u * 120, 12, 0, 7); X.fill(); X.restore(); }
    const bk = clamp((t - SH[0]) / .2); if (bk > 0 && t < w('Nobody')) { X.save(); X.translate(540, 600); X.rotate(-.08); X.scale(EASE.back(bk), EASE.back(bk)); X.font = '170px Brand'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 22; X.strokeStyle = '#101418'; X.strokeText('BANG!', 0, 0); X.fillStyle = BR.yellow; X.fillText('BANG!', 0, 0); X.restore(); } } });
cue(SH[0], 'shot'); cue(SH[1], 'shot');
hook([{ text: '0 HIT', size: 170, mark: true }], { at: w('Nobody') + .1, until: K0, y: 520 });

const sheriff = { spec: { skin: '#e0a77c', hair: { c: '#5a3420', style: 'short' }, beard: { c: '#5a3420', style: 'short' }, tunic: '#5b4636', trim: '#e8d6a8', tophat: '#2a2018', star: true, seed: 13 }, x: 700, y: 1100, size: 560,
  mood: [[0, 'neutral'], [w('stabbed') + .15, 'shock']], jump: [{ at: w('stabbed') + .12, dur: .5, h: 170 }], look: [[0, [-1, 0]]], armL: [[0, [10, 6]], [w('stabbed') + .15, [160, 10]]], armR: [[0, [10, 6]], [w('stabbed') + .15, [160, 10]]] };
const stickney = { spec: { skin: '#f2c29b', hair: { c: '#c08a3e', style: 'messy' }, tunic: '#3f8f4a', belt: '#2a1c15', seed: 14 }, x: 260, y: 1100, size: 500,
  mood: [[0, 'angry'], [w('pocketknife'), 'worried']], itemR: [[0, 'pocketknife']], armR: [[0, [40, 60]], [w('stabbed'), [95, 0]], [w('with') + .1, [40, 60]]],
  jump: [{ at: w('stabbed') - .1, dur: .3, h: 30, dx: 120 }], flash: t => clamp(1 - Math.abs(t - w('pocketknife') - .2) / .25) };
stage({ at: K0, until: K1, enter: 'whip', exit: 'zoom', whipDir: 1,
  cam: [[K0, [540, 900, 1]], [w('stabbed'), [560, 880, 1.12]], [K1, [560, 860, 1.18]]],
  bg: field,
  draw: t => { drawActor(stickney, t); drawActor(sheriff, t);
    bubble(t, { at: w('stabbed') + .2, until: K1, x: 800, y: 400, text: 'OUCH!', size: 84, tail: 'down' }); } });
cue(w('stabbed') + .1, 'swish'); cue(w('stabbed') + .15, 'boing');
tag({ x: 540, y: 330 }, 'THE ONLY CASUALTY', { at: w('only') - .1, until: w('stabbed'), size: 64, bg: BR.red });

// ---------------------------------------------------------------- 7. Washington picks Ohio
pin(DC, { at: w('Washington'), until: w('got') - .2, label: 'WASHINGTON', size: 1.3, labelSize: 50, sfx: 'pin' });
path([DC, [-79.5, 41.2], [-83.5, 41.75]], { at: w('picked'), dur: .8, color: 'yellow', width: 8, arrow: true, until: w('got') - .2 });
bstamp([-83.0, 41.2], 'OHIO', { at: w('Ohio', 1), until: w('got') - .1, size: 130, color: OH_RED });

// ---------------------------------------------------------------- 8. the Upper Peninsula: worthless... then copper and iron, worth more than the Gold Rush
area(UP, { at: w('this'), until: w('Worth') + .1, color: MI_BLUE, sfx: 'pop', fade: [w('frozen'), .35] });
atlasName([-87.1, 46.05], 'Upper Peninsula', { at: w('Upper'), until: w('frozen') + 1.2, size: 82, rotate: -6 });
snow(w('frozen') - .1, w('Until') + .3);
bstamp([-86.6, 46.35], 'WORTHLESS', { at: w('worthless'), until: w('Until') + .1, size: 120, color: '#c9d2dc' });
const miner = { spec: { skin: '#e0a77c', hair: { c: '#2b1d14', style: 'short' }, beard: { c: '#2b1d14', style: 'full' }, tunic: '#8a6a45', belt: '#3b2414', seed: 21 }, at: w('miners') - .05, until: w('Worth') - .1, size: 260,
  mood: [[0, 'happy'], [w('copper'), 'shock'], [w('iron') , 'laugh']], itemR: [[0, 'hammer']], armR: [[0, [150, 30]], [w('found'), [60, 70]], [w('found') + .25, [150, 30]], [w('copper'), [60, 70]]], jump: [{ at: w('copper') + .1, dur: .45, h: 80 }] };
mapActor([-88.1, 46.9], miner, { sfx: 'pop' });
cue(w('found') + .2, 'punch'); cue(w('copper') + .05, 'punch');
tag(KEW, 'COPPER', { at: w('copper'), until: w('Worth') - .1, size: 70, bg: '#c4672e', dy: -40 });
tag(IRON, 'IRON', { at: w('iron'), until: w('Worth') - .1, size: 70, bg: '#5b6470', dy: 20 });
area(UP, { at: w('Worth') - .05, until: w('war', 3), color: GOLD, sfx: 'hit', neon: true });
hook([{ text: 'MORE THAN THE', size: 96 }, { text: 'GOLD RUSH', size: 150, mark: GOLD, at: w('Gold') }], { at: w('more'), until: w('So', 2) - .05, y: 360 });
tag({ x: 540, y: 1100 }, '*BY SOME ESTIMATES', { at: w('some'), until: w('So', 2) - .05, size: 44, bg: 'rgba(16,20,24,.8)', sfx: false });

// ---------------------------------------------------------------- 9. lost the war, won the jackpot
area(OH, { at: w('So', 2), until: w('But', 2) + .3, color: OH_RED, sfx: false });
area(LP, { at: w('So', 2), until: w('But', 2) + .3, color: MI_BLUE, sfx: false });
bstamp([-83.6, 41.5], 'LOST TOLEDO', { at: w('lost', 2), until: w('But', 2), size: 96 });
tag([-86.9, 46.6], 'JACKPOT', { at: w('won'), until: w('But', 2), size: 110, bg: GOLD, color: BR.ink, sfx: 'hit' });

// ---------------------------------------------------------------- 10. the war never ended: The Game, every November
const F0 = w('But', 2) + .05;
const um = { spec: { skin: '#e0a77c', hair: { c: '#2b1d14', style: 'short' }, tunic: '#00274c', trim: '#ffcb05', fbhelmet: { c: '#00274c', stripe: '#ffcb05', mask: '#ffcb05' }, num: 1, numC: '#ffcb05', seed: 31 }, x: 270, y: 1110, size: 580,
  mood: [[0, 'angry']], armR: [[0, [30, 40]], [w('Michigan', 6), [150, 20]]], armL: [[0, [10, 6]]], itemL: [[0, 'football']], jump: [{ at: w('Michigan', 6), dur: .4, h: 90 }] };
const osu = { spec: { skin: '#c98a5e', hair: { c: '#1f1510', style: 'short' }, tunic: '#bb0000', trim: '#ffffff', fbhelmet: { c: '#b0b7bc', stripe: '#bb0000', mask: '#666' }, num: 1, numC: '#ffffff', seed: 32 }, x: 810, y: 1110, size: 580, flip: [[0, true]],
  mood: [[0, 'angry']], armR: [[0, [30, 40]], [w('Ohio', 2), [150, 20]]], armL: [[0, [10, 6]]], jump: [{ at: w('Ohio', 2), dur: .4, h: 90 }] };
stage({ at: F0, until: 99, enter: 'zoom',
  cam: [[F0, [540, 900, 1.12]], [w('November'), [540, 880, 1]], [w('versus'), [540, 860, 1.06]]],
  bg: t => { X.fillStyle = '#1b2433'; X.fillRect(-400, -400, 1900, 1000);
    for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const x = -300 + i * 45 + (r % 2) * 22, y = 120 + r * 70; X.fillStyle = (i + r) % 3 ? (x < 540 ? '#ffcb05' : '#bb0000') : (x < 540 ? '#00274c' : '#d9dde2'); X.beginPath(); X.arc(x, y + Math.sin(t * 8 + i + r) * 4, 16, 0, 7); X.fill(); }
    X.fillStyle = '#3f8f3a'; X.fillRect(-400, 760, 1900, 1400); for (let i = -4; i < 12; i++) { X.fillStyle = i % 2 ? '#47993f' : '#3f8f3a'; X.fillRect(i * 140, 760, 140, 1400); }
    X.fillStyle = 'rgba(255,255,255,.85)'; X.fillRect(535, 760, 10, 1400); for (let i = 0; i < 6; i++) X.fillRect(-200 + i * 280, 760, 6, 1400); },
  draw: t => { drawActor(um, t); drawActor(osu, t); } });
cue(w('November'), 'cheer');
tag({ x: 540, y: 330 }, 'EVERY NOVEMBER', { at: w('Every'), until: 99, size: 76, bg: BR.ink });
hook([{ text: 'VS', size: 220, mark: true }], { at: w('versus'), until: we('State') + .5, y: 640 });
endCard({ at: we('State') + .45, text: 'MAP STORIES' });

end(we('State') + 2.0);
start();
