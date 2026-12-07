// "Kentucky Bend": a piece of Kentucky you can only drive to through Tennessee (surveyors guessed where the line hit the Mississippi;
// the river loops back across it; 332 people in 1880, 9 today; mail via Tiptonville, TN). English, Gemini TTS Fenrir, ~35 s, 1080x1920.
import { cam, ping, path, icon, end, start, add, X, W, H, clamp, lerp, EASE, P, WORDS, cue, dim, flash, swarm } from './map.js';
import { stage, drawActor, sky, cloud, counter, bubble } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, car, envelope, drawSurveyCompass } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-']/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];
const D = Math.PI / 180, LAST = WORDS[WORDS.length - 1][2];

// ---------------------------------------------------------------- places (Mississippi from Natural Earth 1:10m, north -> south)
const LL = 36.4977;                                             // the Kentucky-Tennessee line
const RIV = [[-89.3844, 36.5941], [-89.3946, 36.5614], [-89.4048, 36.5308], [-89.4175, 36.5042], [-89.4352, 36.4838], [-89.4581, 36.4736], [-89.481, 36.4726], [-89.4924, 36.4818], [-89.4886, 36.5022], [-89.4759, 36.5247], [-89.4645, 36.5451], [-89.4657, 36.5635], [-89.4772, 36.5798], [-89.4987, 36.588], [-89.5267, 36.59], [-89.5495, 36.5849], [-89.5622, 36.5737], [-89.5635, 36.5573], [-89.5572, 36.541], [-89.547, 36.5247], [-89.5368, 36.5083], [-89.528, 36.4899], [-89.5254, 36.4695], [-89.5292, 36.4471], [-89.5267, 36.4226], [-89.5127, 36.398], [-89.5165, 36.3735], [-89.5394, 36.3572]];
const BEND = [[-89.4949, 36.4977], [-89.4805, 36.5281], [-89.4705, 36.5464], [-89.4718, 36.5627], [-89.4823, 36.577], [-89.5016, 36.5836], [-89.5255, 36.5851], [-89.5454, 36.5811], [-89.5566, 36.5715], [-89.5573, 36.5572], [-89.5517, 36.5433], [-89.5434, 36.5288], [-89.535, 36.5131], [-89.5255, 36.4977]];
const XS = [-89.4263, -89.4899, -89.5305];                      // where the line crosses the river
const HICKMAN = [-89.186, 36.571], TIPTON = [-89.478, 36.378];
const DRIVE = [HICKMAN, [-89.2, 36.5], [-89.3, 36.45], [-89.37, 36.448], [-89.44, 36.44], [-89.48, 36.43], [-89.505, 36.45], [-89.515, 36.48], [-89.515, 36.51], [-89.52, 36.54]];
const BC = { lon: -89.522, lat: 36.54 };                       // bend centre

brandCaptions({ y: 1235, size: 92 });
bug({ until: w('And', 1) });

// ---------------------------------------------------------------- map helpers
// zone(poly, {at, until, color: c | t => c, alpha, flash}) : a filled area with an ink edge, fades in (white flash optional)
function zone(poly, o) {
  return add({ kind: 'zone', t0: o.at, t1: o.until, z: o.z ?? 3, sfx: o.sfx,
    draw(t) { const a = clamp((t - this.t0) / .4), b = this.t1 == null ? 0 : clamp((t - this.t1) / .3); if (a <= 0 || b >= 1) return;
      const c = typeof o.color === 'function' ? o.color(t) : o.color; X.save(); X.globalAlpha = a * (1 - b); X.beginPath();
      poly.forEach((p, i) => { const [x, y] = P(...p); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath();
      const fl = o.flash ? Math.max(0, 1 - (t - this.t0) / .5) : 0, pu = o.pulse ? .08 * Math.sin(t * 5) : 0;
      X.fillStyle = c; X.globalAlpha = a * (1 - b) * ((o.alpha ?? .55) + pu); X.fill();
      if (fl > 0) { X.fillStyle = `rgba(255,255,255,${.7 * fl})`; X.fill(); }
      X.globalAlpha = a * (1 - b); X.lineJoin = 'round'; X.strokeStyle = BR.ink; X.lineWidth = o.lw ?? 7; X.stroke(); X.restore(); } });
}
// two answer buttons (comment trigger)
function buttons(t0, t1, A, B) {
  return add({ kind: 'ab', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [[A.text, 290, BR.yellow, BR.ink, A.at], [B.text, 790, BR.red, '#fff', B.at]].forEach(([s, x, c, fc, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .04 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 780 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-200, -78, 400, 180, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = BR.ink; X.lineWidth = 12; X.beginPath(); X.roundRect(-200, -90, 400, 180, 40); X.fill(); X.stroke();
        let px = 100; X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > 320) px = Math.floor(px * 320 / tw); X.font = px + 'px Brand';
        X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = fc; X.fillText(s, 0, 4); X.restore(); }); } });
}

// ---------------------------------------------------------------- camera
const S0 = w('And', 1) - .05, S1 = w('Mississippi') - .1;              // the surveyors' scene
cam(0, { ...BC, span: .62 });
cam(1.5, { ...BC, span: .22, ease: 'out' });
cam(w('To') - .25, { ...BC, span: .21, ease: 'sine' });
cam(w('home') + .05, { lon: -89.36, lat: 36.49, span: .55, ease: 'io' });
cam(S0, { lon: -89.37, lat: 36.49, span: .52, ease: 'sine' });
cam(S1, { lon: -89.47, lat: 36.55, span: .34, ease: 'sine' });
cam(w('Mississippi') + .2, { lon: -89.47, lat: 36.55, span: .33, ease: 'sine' });
cam(w('river') - .2, { lon: -89.475, lat: 36.54, span: .33, ease: 'io' });
cam(w('doubles') - .1, { lon: -89.48, lat: 36.52, span: .33, ease: 'io' });
cam(w('traps') - .1, { ...BC, span: .22, ease: 'io' });
cam(w('So') - .1, { ...BC, span: .21, ease: 'sine' });
cam(w('Tennessee', 3) - .2, { ...BC, span: .22, ease: 'sine' });
cam(w('In') - .2, { ...BC, span: .2, ease: 'io' });
cam(w('Today') - .1, { ...BC, span: .22, ease: 'sine' });
cam(w('And', 2) - .2, { ...BC, span: .27, ease: 'io' });
cam(LAST + 2.6, { ...BC, span: .3, ease: 'sine' });

// ---------------------------------------------------------------- 1. HOOK: the bubble of Kentucky, 9 people, cut off (frame 0)
const kyFill = t => t >= w('Tennessee', 3) - .1 && t < w('Kentucky', 5) - .05 ? BR.red : BR.yellow;
zone(BEND, { at: 0, until: w('And', 1) + .05, color: BR.yellow, alpha: .6, pulse: true });
hook([{ text: '9 PEOPLE', size: 170, mark: true, at: 0 }, { text: 'CUT OFF', size: 150, at: w("can't") - .1 }], { at: 0, until: w('To') - .1, y: 330 });
tag({ x: 850, y: 700 }, 'KENTUCKY', { at: w('Kentucky', 1) - .1, until: w('To') - .1, size: 56, bg: BR.ink, rot: -2 });

// ---------------------------------------------------------------- 2. the drive home goes through Tennessee
zone(BEND, { at: w('To') - .1, until: S0 + .1, color: BR.yellow, alpha: .6, lw: 5 });
tag({ x: 540, y: 330 }, 'TO GET HOME...', { at: w('To') - .05, until: w('Tennessee', 1) - .12, size: 90, bg: BR.ink });
tag({ x: 540, y: 330 }, 'THROUGH TENNESSEE', { at: w('Tennessee', 1) - .1, until: S0 - .05, size: 90, bg: BR.red });
tag(HICKMAN, 'KENTUCKY', { at: w('To'), until: w('Tennessee', 1) - .1, size: 56, bg: BR.ink, dy: -80 });
path(DRIVE, { at: w('get'), dur: 1.6, color: 'yellow', width: 8, dash: [20, 12], flow: 45, arrow: true, until: S0 });
car(DRIVE, { at: w('get'), dur: 1.6, size: .3, until: S0, sfx: false });
cue(w('get'), 'whoosh');

add({ kind: 'shade', t0: -1, t1: LAST + 99, z: 1, draw(t) { const a = clamp((t - this.t0) / .5) * (1 - clamp((t - this.t1) / .3)); if (a <= 0) return; X.save(); const g = X.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, 'rgba(10,14,18,0)'); g.addColorStop(1, `rgba(10,14,18,${.85 * a})`); X.fillStyle = g; X.fillRect(0, 1380, W, H - 1380); X.restore(); } });

// ---------------------------------------------------------------- 3. scene: the surveyors and their guess
const surv = { spec: { skin: '#f2c29b', hair: { c: '#5a3420', style: 'short' }, beard: { c: '#5a3420', style: 'stubble' }, tunic: '#2f4f7f', trim: '#f1c14b', belt: '#3b2414', seed: 41 },
  size: 540, flip: [[0, true]],
  mood: [[0, 'neutral'], [w('guess', 1), 'worried'], [w('ran'), 'neutral'], [w('guessed'), 'smug']], look: [[0, [1, 0]], [w('guess', 1) - .2, [.6, -.6]], [w('ran'), [1, 0]]],
  armL: [[0, [12, 8]], [w('guess', 1) - .2, [150, 120]], [w('ran'), [60, 10]], [w('guessed'), [95, 0]]], armR: [[0, [12, 8]], [w('ran'), [20, 10]]],
  talk: [[w('guessed') - .05, w('Mississippi') + .3]] };
const chain = { spec: { skin: '#c98a5e', hair: { c: '#1a120c', style: 'curly' }, tunic: '#8a6a45', belt: '#3b2414', seed: 42 }, size: 500, flip: [[0, true]],
  mood: [[0, 'neutral'], [w('west'), 'happy']], look: [[0, [1, 0]]], armL: [[0, [70, 30]]], armR: [[0, [40, 30]]], walk: [[w('ran') - .1, S1]] };
const field = (t, pan) => { sky('#7cc4ff', '#dff2ff', -300, 1100);
  X.fillStyle = '#fff4b8'; X.beginPath(); X.arc(860 + pan * .1, 380, 90, 0, 7); X.fill(); cloud(250 + pan * .15, 300, .8, t);
  X.fillStyle = '#3f8a3a'; X.strokeStyle = BR.ink; X.lineWidth = 9;   // tree line
  for (let i = -2; i < 10; i++) { const x = ((i * 190 + pan * .35) % 2280 + 2280) % 2280 - 400; X.beginPath(); X.arc(x, 880, 95, Math.PI, 0); X.closePath(); X.fill(); X.stroke(); }
  X.fillStyle = '#7fbf4d'; X.fillRect(-400, 880, 1900, 1100); X.fillStyle = '#6aa83f'; X.fillRect(-400, 880, 1900, 22); };
stage({ at: S0, until: S1, enter: 'zoom', exit: 'zoom',
  cam: [[S0, [540, 960, 1.0]], [w('guess', 1), [520, 930, 1.1]], [w('ran'), [540, 960, 1.0]], [w('guessed') - .2, [500, 950, 1.08]], [S1, [480, 960, 1.14]]],
  bg: t => field(t, t > w('ran') ? (t - w('ran')) * 260 : 0),
  draw: t => { const pan = t > w('ran') ? (t - w('ran')) * 260 : 0;
    // the survey line: red stakes running off to the west (left), appearing as the chain moves
    const k = clamp((t - w('ran')) / 1.6);
    X.save(); X.strokeStyle = BR.red; X.lineWidth = 8; X.setLineDash([24, 14]); X.lineDashOffset = -pan; X.beginPath(); X.moveTo(1200, 1040); X.lineTo(lerp(1200, -300, k), 1040); X.stroke(); X.restore();
    for (let i = 0; i < 6; i++) { const x = ((1100 - i * 300 + pan) % 1800 + 1800) % 1800 - 300; if (x < lerp(1200, -300, k)) continue;
      X.save(); X.translate(x, 1040); X.fillStyle = '#c98a5e'; X.strokeStyle = BR.ink; X.lineWidth = 7; X.fillRect(-7, -70, 14, 76); X.strokeRect(-7, -70, 14, 76); X.fillStyle = BR.red; X.fillRect(-11, -70, 22, 18); X.restore(); }
    X.save(); X.translate(820, 1075); X.scale(1.25, 1.25); drawSurveyCompass(t, { swing: t < w('ran') ? 1 : .3 }); X.restore();
    drawActor({ ...surv, x: 620, y: 1075 }, t);
    if (t > w('ran') - .1) drawActor({ ...chain, x: lerp(340, 150, clamp((t - w('ran')) / 2.2)), y: 1075 }, t);
    bubble(t, { at: w('guessed'), until: S1 - .1, x: 370, y: 420, text: 'ABOUT...\nTHERE?', size: 64, tail: 'right' }); } });
hook([{ text: 'A GUESS', size: 160, mark: true }], { at: w('guess', 1) - .05, until: w('Surveyors') - .1, y: 330, sfx: 'hit' });
tag({ x: 540, y: 330 }, 'STRAIGHT WEST', { at: w('straight') - .05, until: w('guessed') - .1, size: 96, bg: BR.ink, z: 62 });

// ---------------------------------------------------------------- 4. on the map: the line runs west and stops at a guessed spot on the river
path([[-89.24, LL], [XS[0], LL]], { at: S1 + .05, dur: .6, color: BR.red, width: 11, until: w('So') - .1 });
ping([XS[0], LL], { at: S1 + .6, until: w('Bad') + .3, color: 'yellow' });
tag([XS[0], LL], '?', { at: S1 + .55, until: w('Bad') - .05, size: 110, bg: BR.red, dy: -95, rot: 6 });
tag({ x: 540, y: 330 }, 'THE MISSISSIPPI', { at: w('Mississippi') - .05, until: w('Bad') - .05, size: 96, bg: BR.blue });

// ---------------------------------------------------------------- 5. bad guess: the river loops back across the line, three times
bstamp({ x: 540, y: 340 }, 'BAD GUESS', { at: w('Bad') - .02, until: w('river') + .3, size: 130 });
path(RIV, { at: w('river') - .1, dur: 1.6, color: '#2f8fd8', width: 13, flow: -40, until: w('So') - .1 });
cue(w('loops'), 'swish');
tag({ x: 540, y: 330 }, 'LIKE A SNAKE', { at: w('snake') - .1, until: w('doubles') - .05, size: 96, bg: BR.blue });
path([[XS[0], LL], [-89.62, LL]], { at: w('doubles'), dur: 1.3, color: BR.red, width: 11, until: w('So') - .1 });
XS.forEach((x, i) => ping([x, LL], { at: w('doubles') + 1.3 * (XS[0] - x) / (XS[0] + 89.62), until: w('So') - .1, color: 'red', sfx: 'pop' }));
counter('#X ACROSS', { at: w('across') - .05, until: w('traps') - .05, y: 360, size: 140, count: { from: 1, to: 3, at: w('across'), dur: .9 } });
zone(BEND, { at: w('traps'), until: w('So') - .05, color: BR.yellow, alpha: .65, flash: true, sfx: 'hit' });
hook([{ text: 'TRAPPED', size: 160, mark: true }], { at: w('traps'), until: w('So') - .1, y: 340 });
tag({ x: 850, y: 700 }, 'KENTUCKY', { at: w('Kentucky', 3) - .1, until: w('So') - .1, size: 56, bg: BR.ink });

// ---------------------------------------------------------------- 6. comment trigger: whose is it?
dim(w('So') - .05, .55, w('Tennessee', 3) - .15, .25);
hook([{ text: 'WHOSE IS IT?', size: 140, mark: true }], { at: w('So'), until: w('Tennessee', 3) - .15, y: 380 });
buttons(w('Kentucky', 4) - .2, w('Tennessee', 3) - .15, { text: 'KENTUCKY', at: w('Kentucky', 4) - .1 }, { text: 'TENNESSEE', at: w('Tennessee', 2) - .1 });
cue(w('Kentucky', 4), 'pop'); cue(w('Tennessee', 2), 'pop');

// ---------------------------------------------------------------- 7. Tennessee claimed it, Kentucky kept it
zone(BEND, { at: w('Tennessee', 3) - .1, until: w('Today') + .5, color: kyFill, alpha: .6 });
tag({ x: 540, y: 360 }, 'TENNESSEE CLAIMED IT', { at: w('Tennessee', 3) - .05, until: w('Kentucky', 5) - .08, size: 80, bg: BR.red });
bstamp({ x: 540, y: 360 }, 'KENTUCKY KEPT IT', { at: w('kept'), until: w('In') - .1, size: 100, color: '#1e9e45' });

// ---------------------------------------------------------------- 8. 1880: over 300 people. Today: nine.
yearTab('1880', { at: w('1880') - .1, until: w('Today') - .1, y: 300, size: 110 });
counter('# PEOPLE', { at: w('over') - .1, until: w('Today') - .1, y: 470, size: 130, count: { from: 0, to: 332, at: w('over'), dur: 1.4 } });
swarm([[-89.54, 36.52], [-89.525, 36.55], [-89.5, 36.565]], { at: w('over'), dur: 1.4, count: 34, spread: 2.2, size: 1.6, until: w('Today') + .2, seed: 5 });
counter('# PEOPLE', { at: w('Today') - .05, until: w('And', 2) - .1, y: 360, size: 170, color: BR.red, count: { from: 332, to: 9, at: w('Today'), dur: 1.0 } });
swarm([[-89.54, 36.525], [-89.525, 36.55], [-89.505, 36.56]], { at: w('Nine', 2) - .1, dur: .5, count: 9, spread: 1.8, size: 1.9, until: w('And', 2) + .1, seed: 11 });
zone(BEND, { at: w('Today') + .3, until: w('And', 2) + .1, color: BR.yellow, alpha: .45 });
cue(w('Nine', 2), 'hit');

// ---------------------------------------------------------------- 9. callback: their mail says Tennessee
dim(w('And', 2) - .05, .6, LAST + 9, .3);
hook([{ text: 'KENTUCKY HOME', size: 120 }, { text: 'TENNESSEE MAIL', size: 120, mark: true, at: w('Tennessee', 4) - .1 }], { at: w('And', 2), until: LAST + .45, y: 300 });
envelope({ at: w('mailing') - .2, until: LAST + .45, y: 800, s: .95, markAt: w('says'), postAt: w('Tennessee', 4), postText: 'TENNESSEE',
  lines: [{ text: 'RESIDENT, KENTUCKY BEND', size: 54 }, { text: 'TIPTONVILLE, TN 38079', size: 74 }] });
cue(w('Tennessee', 4), 'stamp');
endCard({ at: LAST + .5, text: 'MAP STORIES' });
end(LAST + 2.4);
start();
