// "The Northwest Angle": the piece of Minnesota you can only drive to through Canada (1783 Treaty of Paris + Mitchell's wrong map).
// English, Gemini TTS Fenrir, ~60 s, TikTok 1080x1920.
import { cam, pin, ping, path, end, start, add, X, W, H, clamp, lerp, EASE, P, WORDS, cue, dim, flash, icon } from './map.js';
import { stage, drawActor, mapActor, sky, cloud } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, car, drawBus, drawShed, oldMap } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];
const D = Math.PI / 180;

// ---------------------------------------------------------------- places
const NWP = [-95.153, 49.384], S49 = [-95.153, 49.0];
const ANGLE = [NWP, [-95.03, 49.372], [-94.92, 49.358], [-94.83, 49.32], [-94.818, 49.0], S49];   // US territory north of the 49th (land + water)
const ROAD = [[-95.315, 48.905], [-95.37, 48.999], [-95.5, 49.06], [-95.56, 49.15], [-95.48, 49.25], [-95.33, 49.31], [-95.153, 49.335], [-95.07, 49.345]];
const BORDER83 = [[-84.35, 46.5], [-84.8, 46.9], [-86.5, 47.6], [-88.4, 48.3], [-89.6, 48.0], [-90.8, 48.1], [-91.6, 48.2], [-92.6, 48.5], [-93.8, 48.6], [-94.6, 48.7], [-94.9, 49.2], NWP];

brandCaptions({ y: 1235, size: 92 });
bug({ until: we('map', 3) + .3 });

// ---------------------------------------------------------------- helpers: the Angle zone, the YES / NO buttons
function zone(o) {
  return add({ kind: 'zone', t0: w(...o.at), t1: o.until, z: 3, sfx: o.sfx,
    draw(t) { const a = clamp((t - this.t0) / .5), b = clamp((t - this.t1) / .35); if (a <= 0 || b >= 1) return;
      const fl = o.flash ? Math.max(0, 1 - (t - this.t0) / .6) : 0, pu = .5 + .5 * Math.sin(t * 5);
      X.save(); X.globalAlpha = a * (1 - b); X.beginPath(); ANGLE.forEach((p, i) => { const [x, y] = P(...p); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath();
      X.fillStyle = fl > 0 ? `rgba(255,255,255,${.55 * fl + .25})` : (o.fill || 'rgba(31,95,214,.38)'); X.fill();
      X.lineJoin = 'round'; X.lineWidth = 12; X.strokeStyle = BR.ink; X.stroke();
      X.setLineDash([22, 14]); X.lineDashOffset = -t * 40; X.lineWidth = 6 + pu * 2; X.strokeStyle = o.line || BR.yellow; X.stroke(); X.restore(); } });
}
function buttons(t0, t1) {
  return add({ kind: 'yesno', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [['YES', 300, '#2fbf4f', w('Yes')], ['NO', 780, BR.red, w('no')]].forEach(([s, x, c, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .05 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 800 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-170, -88, 340, 190, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = BR.ink; X.lineWidth = 12; X.beginPath(); X.roundRect(-170, -100, 340, 190, 40); X.fill(); X.stroke();
        X.font = '130px Brand'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#fff'; X.lineWidth = 16; X.lineJoin = 'round'; X.strokeText(s, 0, 2); X.fillText(s, 0, 2); X.restore(); }); } });
}

// ---------------------------------------------------------------- camera
const A0 = { lon: -95.0, lat: 49.18 }, RD = { lon: -95.22, lat: 49.13 };
cam(0, { ...A0, span: 1.5 });
cam(w('And', 1) - .3, { ...A0, span: 1.3, ease: 'sine' });
cam(w('And', 1), { lon: -95.0, lat: 49.1, span: 3.2, ease: 'io' });
cam(w('This') - .2, { lon: -95.0, lat: 49.1, span: 3.0, ease: 'sine' });
cam(w('This'), { ...A0, span: 1.2, ease: 'io' });
cam(w('The', 1) - .3, { ...A0, span: 1.05, ease: 'sine' });
cam(w('The', 1), { ...RD, span: 1.75, ease: 'io' });
cam(w('No') + .3, { ...RD, span: 1.6, ease: 'sine' });
cam(w('So') + .05, { lon: -95.1, lat: 49.15, span: 1.8, ease: 'sine' });
cam(w('happen') + .6, { lon: -89.5, lat: 47.5, span: 17, ease: 'io' });
cam(w('ran'), { lon: -89.8, lat: 47.6, span: 16, ease: 'sine' });
cam(w('point', 1), { lon: -94.9, lat: 48.95, span: 6, ease: 'io' });
cam(w('real') - .3, { lon: -94.9, lat: 48.95, span: 5.4, ease: 'sine' });
cam(w('real'), { lon: -94.95, lat: 49.2, span: 1.5, ease: 'io' });
cam(w('Surveyors') - .2, { lon: -94.95, lat: 49.2, span: 1.35, ease: 'sine' });
cam(w('Surveyors'), { lon: -95.12, lat: 49.33, span: .7, ease: 'io' });
cam(w('From') - .1, { lon: -95.12, lat: 49.33, span: .62, ease: 'sine' });
cam(w('From'), { lon: -95.2, lat: 49.17, span: 1.5, ease: 'io' });
cam(w('And', 2) - .1, { lon: -95.2, lat: 49.17, span: 1.4, ease: 'sine' });
cam(w('And', 2), { ...A0, span: 1.15, ease: 'io' });
cam(w('And', 3) - .1, { ...A0, span: 1.05, ease: 'sine' });
cam(w('And', 3), { ...RD, span: 1.75, ease: 'io' });
cam(w('All'), { ...RD, span: 1.6, ease: 'sine' });
cam(we('map', 3) + 2.5, { ...RD, span: 1.5, ease: 'sine' });

// ---------------------------------------------------------------- 1. HOOK: the Angle lights up; no way across the water; the only road loops through Canada
zone({ at: ['You'], until: w('And', 1) + .2, fill: 'rgba(226,38,59,.42)' });
ping([-94.99, 49.2], { at: 0, until: w('And', 1), color: 'yellow' });
hook([{ text: "YOU CAN'T", size: 150, at: 0 }, { text: 'DRIVE HERE', size: 150, mark: true, at: .3 }], { at: 0, until: w('And', 1) - .05, y: 290 });
icon([-95.0, 48.97], 'x', { at: w('cant') + .1, until: w('And', 1), size: 1.5, sfx: 'hit' });
path(ROAD, { at: w('leaving') - .3, dur: 1.0, color: 'yellow', width: 8, dash: [20, 12], flow: 50, until: w('And', 1) });
car(ROAD, { at: .1, dur: 3.6, until: w('And', 1), size: .26 });
tag([-95.55, 49.35], 'CANADA', { at: w('leaving'), until: w('And', 1), size: 64, bg: BR.red });

// ---------------------------------------------------------------- 2. one bad map from 1783
dim(w('And', 1), .5, w('This') - .1, .3);
oldMap({ at: w('reason') - .1, until: w('This') - .15, y: 860, s: 1.05, egg: t => clamp((t - w('reason') - .1) / .9) });
bstamp({ x: 560, y: 880 }, 'WRONG', { at: w('bad'), until: w('This') - .15, size: 150, z: 58 });
yearTab('1783', { at: w('1783'), until: w('This') - .1, size: 130 });

// ---------------------------------------------------------------- 3. this is the Northwest Angle: US land on Canada's side of the lake
zone({ at: ['This'], until: w('Would') - .1, flash: true, sfx: 'pop' });
tag([-94.99, 49.45], 'NORTHWEST ANGLE', { at: w('Northwest'), until: w('Would') - .1, size: 72, bg: BR.ink });
tag([-94.99, 49.2], 'USA', { at: w('American'), until: w('Would') - .1, size: 80, bg: BR.blue });
tag([-95.55, 49.25], 'CANADA', { at: w('Canadas'), until: w('Would') - .1, size: 64, bg: BR.red });
tag([-94.45, 49.3], 'CANADA', { at: w('Canadas') + .15, until: w('Would') - .1, size: 64, bg: BR.red, sfx: false });
tag([-94.8, 49.02], 'LAKE OF THE WOODS', { at: w('lake', 1) - .1, until: w('Would') - .1, size: 50, bg: BR.yellow, color: BR.ink });

// ---------------------------------------------------------------- 4. comment trigger: would you live here?
dim(w('Would'), .5, w('The', 1) - .05, .25);
zone({ at: ['Would'], until: w('The', 1) - .1, fill: 'rgba(255,210,63,.35)', line: '#fff' });
hook([{ text: 'WOULD YOU', size: 140, at: w('Would') }, { text: 'LIVE HERE?', size: 140, mark: true, at: w('live') }], { at: w('Would'), until: w('The', 1) - .1, y: 300 });
buttons(w('Yes') - .1, w('The', 1) - .1); cue(w('Yes'), 'pop'); cue(w('no'), 'pop');

// ---------------------------------------------------------------- 5. the only road: about 60 miles through Canada
zone({ at: ['The', 2], until: w('No') + .05 });
path(ROAD, { at: w('The', 1), dur: 2.6, color: 'yellow', width: 9, dash: [22, 12], flow: 50, until: w('No') + .05, arrow: true });
car(ROAD, { at: w('only'), dur: 2.9, until: w('No') + .05, size: .3 });
tag({ x: 540, y: 320 }, 'ABOUT 60 MILES', { at: w('60'), until: w('No') + .05, size: 92, bg: BR.yellow, color: BR.ink, sfx: 'hit' });
tag({ x: 540, y: 450 }, 'THROUGH CANADA', { at: w('through'), until: w('No') + .05, size: 80, bg: BR.red });
tag([-95.3, 48.83], 'MINNESOTA', { at: w('road'), until: w('No') + .05, size: 52, bg: BR.blue, sfx: false });

// ---------------------------------------------------------------- 6. scene: no guard, just a shed with a video phone
const S0 = w('No') - .05, S1 = w('Even') - .1, S2 = w('So') - .05;
const local = { spec: { skin: '#f2c29b', hair: { c: '#6b4a2e', style: 'short' }, beard: { c: '#6b4a2e', style: 'full' }, tunic: '#b8322a', trim: '#2b2b33', belt: '#101418', seed: 21 }, x: 400, y: 1150, size: 450,
  mood: [[0, 'neutral'], [w('Just'), 'smug'], [w('call'), 'happy'], [w('back'), 'laugh']], look: [[0, [1, 0]], [w('video'), [1, .3]]],
  armL: [[0, [10, 6]]], armR: [[0, [10, 6]], [w('video') - .2, [95, 10]], [w('call'), [100, 30]], [w('back'), [150, 20]]] };
const pines = t => { for (const [x, y, s] of [[-120, 1150, 1.2], [80, 1130, .9], [1000, 1150, 1.15], [1180, 1120, .9], [250, 1080, .6], [900, 1060, .55]]) { X.save(); X.translate(x, y); X.scale(s, s); X.rotate(Math.sin(t * 1.2 + x) * .012);
  X.fillStyle = '#5b3a29'; X.fillRect(-18, -80, 36, 80); X.fillStyle = '#1f6b3a'; X.strokeStyle = '#101418'; X.lineWidth = 9; X.lineJoin = 'round';
  for (let k = 0; k < 3; k++) { X.beginPath(); X.moveTo(-150 + k * 30, -60 - k * 150); X.lineTo(0, -300 - k * 150); X.lineTo(150 - k * 30, -60 - k * 150); X.closePath(); X.fill(); X.stroke(); } X.restore(); } };
const woods = t => { sky('#8fd0f5', '#e9f6ff', -300, 1100); cloud(240, 260, .8, t); cloud(820, 360, .65, t); pines(t);
  X.fillStyle = '#6fae4f'; X.fillRect(-400, 1150, 1900, 900); X.fillStyle = '#c9b48a'; X.fillRect(-400, 1180, 1900, 140); X.fillStyle = 'rgba(0,0,0,.12)'; for (let x = -400; x < 1500; x += 46) X.fillRect(x, 1200 + (x % 3) * 30, 18, 8); };
stage({ at: S0, until: S1, enter: 'zoom', exit: 'whip', whipDir: 1,
  cam: [[S0, [540, 960, 1.05]], [w('Just'), [560, 980, 1.12]], [w('video'), [560, 1000, 1.5]], [w('back') + .3, [560, 990, 1.45]], [S1, [540, 960, 1.15]]],
  bg: woods,
  draw: t => { X.save(); X.translate(700, 1150); drawShed(t, { sign: 'CHECK-IN', call: clamp((t - w('call')) / .3) }); X.restore();
    drawActor(local, t);
  } });
bstamp({ x: 540, y: 420 }, 'NO GUARD', { at: w('No') + .15, until: w('Just') + .1, size: 120, z: 60 });
tag({ x: 540, y: 430 }, 'VIDEO PHONE', { at: w('video'), until: w('You', 2) - .05, size: 90, bg: BR.yellow, color: BR.ink, z: 60, sfx: 'pop' });
bstamp({ x: 540, y: 430 }, 'CLEARED', { at: w('back'), until: S1 - .05, size: 130, color: '#1e9e45', z: 60 });

// ---------------------------------------------------------------- 7. scene: even the school bus checks in the kids
const STOP = w('stops') + .1;
stage({ at: S1, until: S2, enter: 'whip', exit: 'zoom', whipDir: 1,
  cam: [[S1, [540, 980, 1.0]], [STOP, [520, 990, 1.04]], [S2, [500, 1000, 1.12]]],
  bg: woods,
  draw: t => { X.save(); X.translate(830, 1150); drawShed(t, { sign: 'CHECK-IN', call: clamp((t - STOP) / .3) }); X.restore();
    const u = clamp((t - S1) / (STOP - S1)), bx = lerp(-700, 330, EASE.out(u)), jol = t > STOP ? Math.exp(-(t - STOP) * 6) * Math.sin((t - STOP) * 30) * 6 : 0;
    X.save(); X.translate(bx, 1160); X.rotate(jol * D); X.scale(.8, .8); drawBus(t, { run: u < 1 ? 1 : 0, kids: 5, check: i => clamp((t - w('check') - i * .2) / .2) }); X.restore();
    const k = clamp((t - w('check')) / .25); if (k > 0) { X.save(); X.translate(330, 700); X.scale(EASE.back(k), EASE.back(k)); X.rotate(-3 * D); X.fillStyle = BR.yellow; X.strokeStyle = BR.ink; X.lineWidth = 10; X.beginPath(); X.roundRect(-200, -60, 400, 110, 20); X.fill(); X.stroke();
      X.font = '70px Brand'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = BR.ink; X.fillText('ROLL CALL', 0, -2); X.restore(); } } });
for (let i = 0; i < 5; i++) cue(w('check') + i * .2, 'tick');

// ---------------------------------------------------------------- 8. so how did this happen? zoom out to the whole northern border
hook([{ text: 'HOW?!', size: 200, mark: true }], { at: w('So'), until: w('In') - .05, y: 360, sfx: 'hit' });
burst({ x: 540, y: 380 }, { at: w('So'), until: w('In') - .05, r: 520, alpha: .35, z: 40 });

// ---------------------------------------------------------------- 9. 1783: Treaty of Paris draws the line to the lake's "northwesternmost point"
yearTab('1783', { at: w('1783', 2), until: w('diplomats') - .15, size: 130 });
tag({ x: 540, y: 470 }, 'TREATY OF PARIS', { at: w('Treaty'), until: w('diplomats') - .15, size: 80, bg: BR.ink });
path(BORDER83, { at: w('ran'), dur: 2.2, color: 'yellow', width: 9, arrow: true, until: w('diplomats') - .1 });
ping(NWP, { at: w('northwesternmost'), until: w('diplomats') - .1, color: 'red' });
tag(NWP, 'NORTHWESTERNMOST POINT', { at: w('northwesternmost') + .1, until: w('diplomats') - .1, size: 52, bg: BR.red, dy: -80 });

// ---------------------------------------------------------------- 10. Mitchell's map: a neat egg-shaped lake
dim(w('diplomats') - .1, .55, w('real') - .1, .3);
oldMap({ at: w('diplomats') - .05, until: w('real') - .2, y: 820, s: 1.1, title: "JOHN MITCHELL'S MAP", egg: t => clamp((t - w('egg-shaped') + .3) / 1.0) });
tag({ x: 540, y: 400 }, 'THE MAP THEY TRUSTED', { at: w('trusted'), until: w('real') - .2, size: 70, bg: BR.ink, z: 60 });

// ---------------------------------------------------------------- 11. the real lake: a jagged maze of bays
tag({ x: 540, y: 320 }, 'THE REAL LAKE', { at: w('real'), until: w('Surveyors') - .1, size: 90, bg: BR.yellow, color: BR.ink });
[[-95.07, 49.35], [-94.9, 49.27], [-94.72, 49.33], [-95.25, 49.22], [-94.8, 49.1], [-95.0, 49.42]].forEach((p, i) =>
  ping(p, { at: w('maze') - .3 + i * .18, until: w('Surveyors') - .1, color: 'yellow', sfx: i ? undefined : 'pop' }));
bstamp({ x: 540, y: 470 }, 'NO NEAT POINT', { at: w('bays'), until: w('Surveyors') - .1, size: 90 });

// ---------------------------------------------------------------- 12. surveyors pin the point inside Angle Inlet
mapActor({ x: 250, y: 1130 }, { spec: { skin: '#f2c29b', hair: { c: '#7a7a7a', style: 'short' }, beard: { c: '#7a7a7a', style: 'stubble' }, tunic: '#2b2b33', trim: '#e8d6a8', tophat: '#1b1b20', seed: 15 },
  at: w('Surveyors') - .05, until: w('From') - .1, size: 440, mood: [[0, 'worried'], [w('pinned'), 'proud']], look: [[0, [1, -1]]],
  itemL: [[0, 'scroll']], armL: [[0, [30, 40]]], armR: [[0, [20, 20]], [w('pinned') - .1, [120, 10]]] }, { anchor: false, sfx: 'pop', z: 20 });
ping(NWP, { at: w('pinned'), until: w('From') + .1, color: 'red' });
pin(NWP, { at: w('pinned'), until: we('south') + .3, label: 'ANGLE INLET', size: 1.3, labelSize: 50, sfx: 'pop' });

// ---------------------------------------------------------------- 13. the line drops straight south to the 49th parallel
path([NWP, S49], { at: w('dropped'), dur: .7, color: BR.red, width: 11, smooth: false, until: we('map', 3) + .3, sfx: 'swish' });
path([S49, [-96.6, 49.0]], { at: w('south') + .1, dur: .7, color: BR.red, width: 9, dash: [22, 12], smooth: false, until: w('And', 2) + .3 });
tag({ x: 540, y: 330 }, 'STRAIGHT SOUTH', { at: w('straight'), until: w('And', 2) - .05, size: 90, bg: BR.red });
tag([-95.75, 49.0], '49TH PARALLEL', { at: w('south') + .3, until: w('And', 2) + .3, size: 46, bg: BR.ink, dy: -48 });

// ---------------------------------------------------------------- 14. this chunk is cut off, on the American side
zone({ at: ['chunk'], until: w('And', 3) + .2, flash: true, sfx: 'pop' });
flash(w('cut'), .5); cue(w('cut'), 'hit');
bstamp({ x: 540, y: 400 }, 'CUT OFF', { at: w('cut'), until: w('And', 3) - .05, size: 140, z: 60 });
tag([-94.99, 49.2], 'USA', { at: w('American', 2), until: w('And', 3) - .05, size: 84, bg: BR.blue, sfx: 'hit' });
tag([-95.55, 49.25], 'CANADA', { at: w('chunk') + .1, until: w('And', 3) - .05, size: 60, bg: BR.red, sfx: false });

// ---------------------------------------------------------------- 15. callback: you still can't drive there without leaving America
zone({ at: ['And', 3], until: w('All') + .1 });
path(ROAD, { at: w('And', 3), dur: 1.6, color: 'yellow', width: 9, dash: [22, 12], flow: 50, until: w('All') + .1, arrow: true });
car(ROAD, { at: w('you', 2), dur: 3.0, until: w('All') + .1, size: .3 });
hook([{ text: 'STILL', size: 170, mark: true }], { at: w('still'), until: w('All') - .05, y: 300 });
tag({ x: 540, y: 470 }, 'VIA CANADA', { at: w('leaving', 2), until: w('All') - .05, size: 80, bg: BR.red });

// ---------------------------------------------------------------- 16. payoff: one bad map
dim(w('All') - .05, .55, 99, .3);
oldMap({ at: w('All') - .05, until: we('map', 3) + .35, y: 860, s: 1.05, egg: 1, title: "JOHN MITCHELL'S MAP" });
bstamp({ x: 540, y: 900 }, 'ONE BAD MAP', { at: w('bad', 2), until: we('map', 3) + .35, size: 120, z: 60 });
endCard({ at: we('map', 3) + .45, text: 'MAP STORIES' });
end(we('map', 3) + 2.4);
start();
