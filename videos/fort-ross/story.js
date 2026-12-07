// "Fort Ross": in 1812 Russia planted its flag in California; sold it in 1841 to John Sutter for $30,000 (unpaid);
// gold was found at Sutter's sawmill in 1848 and his son's Sacramento land sales paid the Russian debt.
// English, Gemini TTS Fenrir, ~36 s, TikTok 1080x1920.
import { cam, ping, pin, path, end, start, add, X, W, clamp, lerp, EASE, P, WORDS, cue, dim, flash } from './map.js';
import { stage, drawActor, sky, cloud, counter } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, sprite, drawFlagRU, drawSailShip, drawOtter, drawFort, drawNugget, drawPriceTag, drawIOU, drawCoinPile } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1];
const D = Math.PI / 180, LAST = WORDS[WORDS.length - 1][2];
const INK = BR.ink;

// ---------------------------------------------------------------- places
const ROSS = [-123.243, 38.514], SITKA = [-135.33, 57.05], COLOMA = [-120.89, 38.80], SAC = [-121.49, 38.58];
const ROUTE = [SITKA, [-134.6, 55.2], [-132.2, 52.8], [-129.4, 50.3], [-126.9, 47.8], [-125.4, 45.2], [-124.9, 42.6], [-124.4, 40.4], ROSS];

brandCaptions({ y: 1235, size: 92 });
bug({ until: w('And', 1) });

// two answer buttons (comment trigger)
function buttons(t0, t1, A, B) {
  return add({ kind: 'ab', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [[A.text, 290, BR.yellow, INK, A.at], [B.text, 790, BR.red, '#fff', B.at]].forEach(([s, x, c, fc, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .04 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 780 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-190, -78, 380, 180, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = INK; X.lineWidth = 12; X.beginPath(); X.roundRect(-190, -90, 380, 180, 40); X.fill(); X.stroke();
        let px = 110; X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > 300) px = Math.floor(px * 300 / tw); X.font = px + 'px Brand';
        X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = fc; X.fillText(s, 0, 4); X.restore(); }); } });
}
// position along a lon/lat polyline (u 0..1, by segment length in degrees)
function along(pts, u) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = clamp(u) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
}

// ---------------------------------------------------------------- camera (always moving)
cam(0, { lon: -121.5, lat: 40.5, span: 38 });
cam(1.3, { lon: ROSS[0], lat: ROSS[1], span: 5.2, ease: 'io' });
cam(w('And', 1) - .1, { lon: ROSS[0] + .3, lat: ROSS[1], span: 4.4, ease: 'sine' });
cam(w('Fur') - .25, { lon: -129.0, lat: 47.2, span: 36, ease: 'io' });
cam(w('They') - .3, { lon: -128.8, lat: 47.0, span: 34, ease: 'sine' });
cam(w('They') + .5, { lon: ROSS[0], lat: ROSS[1], span: 3.2, ease: 'io' });
cam(w('So', 1) - .1, { lon: ROSS[0] + .1, lat: ROSS[1], span: 2.6, ease: 'sine' });
cam(w('The', 1) - .1, { lon: ROSS[0] + .15, lat: ROSS[1], span: 2.2, ease: 'sine' });
cam(w('Would') - .1, { lon: -122.3, lat: 38.65, span: 4.6, ease: 'io' });
cam(w('Then') - .1, { lon: -121.9, lat: 38.7, span: 4.0, ease: 'sine' });
cam(w('1848') - .2, { lon: COLOMA[0], lat: COLOMA[1], span: 2.4, ease: 'io' });
cam(w('gold') + .1, { lon: COLOMA[0], lat: COLOMA[1], span: 1.7, ease: 'io' });
cam(w('His') - .1, { lon: SAC[0], lat: SAC[1], span: 1.4, ease: 'io' });
cam(w('So', 2) - .25, { lon: -122.4, lat: 38.6, span: 4.4, ease: 'io' });
cam(LAST + 2.6, { lon: -122.4, lat: 38.6, span: 3.9, ease: 'sine' });
cue(w('Fur') - .2, 'whoosh', { gain: -4 });

// ---------------------------------------------------------------- 1. HOOK: the Russian flag drops onto the California coast
hook([{ text: 'RUSSIA', size: 150, at: 0 }], { at: 0, until: w('And', 1) - .05, y: 330 });
hook([{ text: 'IN CALIFORNIA?!', size: 112, mark: true }], { at: .3, until: w('And', 1) - .05, y: 480 });
ping(ROSS, { at: .9, until: w('And', 1) + .2, color: 'red' });
sprite(ROSS, t => drawFlagRU(t, { pole: 250, w: 290, raise: clamp((t - w('planted')) / .9) * .75 + .25 }), { at: .25, until: w('And', 1) - .05, enter: 'drop', bob: 0, sway: 0, sfx: 'hit' });

// ---------------------------------------------------------------- 2. open loop: how they lost it, one wild deal
dim(w('And', 1), .5, w('Fur') - .2, .3);
hook([{ text: 'HOW THEY LOST IT', size: 112 }], { at: w('how'), until: w('one') - .05, y: 340 });
hook([{ text: 'ONE WILD DEAL', size: 130, mark: true }], { at: w('one'), until: w('Fur') - .2, y: 340, sfx: 'pop' });
sprite({ x: 540, y: 850 }, t => drawPriceTag(t, { text: '$ ???' }), { at: w('And', 1), until: w('Fur') - .2, s: 1.15, sfx: 'swish' });

// ---------------------------------------------------------------- 3. fur hunters sail down from Alaska and build Fort Ross
const S3 = w('sailed') - .15, S3d = 2.3;
path(ROUTE, { at: S3, dur: S3d, color: 'yellow', width: 8, dash: [20, 12], flow: 45, until: w('They') + .3 });
add({ kind: 'ship', t0: S3, t1: w('They') + .2, z: 20,
  draw(t) { const a = clamp((t - this.t0) / .3), b = clamp((t - this.t1) / .25); if (a <= 0 || b >= 1) return;
    const [x, y] = P(...along(ROUTE, lerp(.1, 1, EASE.io(clamp((t - S3) / S3d))))); X.save(); X.translate(x, y + 6); const s = .52 * EASE.back(a) * (1 - EASE.in(b)); X.scale(s, s); drawSailShip(t); X.restore(); } });
ping(SITKA, { at: w('Alaska') - .2, until: w('They') + .2, color: 'yellow' });
tag({ x: 540, y: 330 }, 'RUSSIAN FUR HUNTERS', { at: w('Fur') - .1, until: w('Alaska') - .2, size: 76, bg: BR.ink });
ping(SITKA, { at: w('Fur'), until: w('Alaska') - .2, color: 'yellow', sfx: false });
tag({ x: 540, y: 330 }, 'FROM ALASKA', { at: w('Alaska') - .15, until: w('Fort') - .1, size: 80, bg: BR.blue });
tag({ x: 540, y: 330 }, 'FORT ROSS', { at: w('Fort') - .05, until: w('They') - .05, size: 96, bg: BR.red, rot: 2 });
pin(ROSS, { at: w('Fort') - .05, until: w('They') + .3, color: 'red', sfx: 'pop' });

// ---------------------------------------------------------------- 4. sea otters, hunted until almost none were left
dim(w('They') + .2, .45, w('The', 1) - .1, .3);
tag({ x: 540, y: 330 }, 'SEA OTTERS', { at: w('sea') - .15, until: w('So', 1) - .1, size: 92, bg: BR.ink });
const OT = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) OT.push([540 + (c - 1.5) * 225, 640 + r * 230]);
const goneAt = i => i === 1 ? w('So', 1) - .1 : lerp(w('until'), w('left') - .1, [0, 99, 2, 4, 1, 6, 3, 5][i] / 6);
OT.forEach(([x, y], i) => sprite({ x, y }, t => drawOtter(t, { seed: i }), { at: w('They') + .25 + i * .09, until: goneAt(i), s: 1.05, seed: i, sfx: i ? false : 'pop' }));
for (let i = 0; i < 4; i++) cue(lerp(w('until'), w('left'), i / 3), 'tick', { gain: -6 });
bstamp({ x: 540, y: 495 }, 'ALMOST NONE', { at: w('none'), until: w('So', 1) - .1, size: 84, rot: -4 });

// ---------------------------------------------------------------- 5. 1841: Russia sells the fort (the flag comes down)
yearTab('1841', { at: w('1841') - .1, until: w('The', 1) - .1, y: 330, size: 120 });
sprite({ x: 540, y: 1010 }, t => drawFort(t, { flag: 1 - clamp((t - w('sold', 1)) / .8) }), { at: w('So', 1) + .05, until: w('The', 1) - .1, enter: 'up', bob: 0, sway: 0, sfx: 'whoosh' });
bstamp({ x: 540, y: 515 }, 'SOLD', { at: w('sold', 1), until: w('The', 1) - .1, size: 120 });

// ---------------------------------------------------------------- 6. scene: the buyer, John Sutter, $30,000
const S0 = w('The', 1) - .1, S1 = w('Would') - .1;
const sutter = { spec: { skin: '#f2c29b', hair: { c: '#6b4a2e', style: 'short' }, beard: { c: '#6b4a2e', style: 'short' }, tunic: '#2c3e63', trim: '#e8d6a8', belt: '#2a1c15', tophat: '#1b1b20', seed: 21 },
  x: 560, y: 1075, size: 560,
  mood: [[0, 'neutral'], [w('Price'), 'smug'], [w('dollars'), 'happy']], look: [[0, [0, 0]], [w('Price'), [-1, 0]]],
  armL: [[0, [10, 8]]], armR: [[0, [10, 8]], [w('Price'), [70, 40]]], itemR: [[w('Price'), 'scroll']] };
const coast = t => { sky('#7cc4ff', '#e6f4ff', -200, 1100); cloud(230, 360, .7, t); cloud(820, 300, .55, t);
  X.fillStyle = '#2f7fc4'; X.fillRect(-400, 860, 1900, 400); X.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) X.fillRect(((i * 170 + t * 40) % 1300) - 150, 890 + (i % 3) * 40, 90, 6);
  X.save(); X.translate(250, 900); X.scale(.62, .62); drawFort(t, { flag: 1 }); X.restore();
  X.fillStyle = '#6aa84f'; X.beginPath(); X.moveTo(-400, 1080); X.quadraticCurveTo(540, 1000, 1500, 1080); X.lineTo(1500, 1900); X.lineTo(-400, 1900); X.fill(); X.strokeStyle = INK; X.lineWidth = 9; X.beginPath(); X.moveTo(-400, 1080); X.quadraticCurveTo(540, 1000, 1500, 1080); X.stroke();
  X.fillStyle = '#5b9645'; X.fillRect(-400, 1120, 1900, 800); };
stage({ at: S0, until: S1, enter: 'zoom', exit: 'zoom',
  cam: [[S0, [540, 960, 1.0]], [w('John'), [560, 980, 1.06]], [w('Price'), [560, 960, 1.1]], [S1, [540, 960, 1.14]]],
  bg: coast, draw: t => drawActor(sutter, t) });
tag({ x: 540, y: 330 }, 'SWISS SETTLER', { at: w('Swiss') - .1, until: w('John') - .1, size: 84, bg: BR.ink, z: 60 });
tag({ x: 540, y: 330 }, 'JOHN SUTTER', { at: w('John') - .05, until: w('Price') - .1, size: 96, bg: BR.red, z: 60 });
counter('$#', { at: w('Price') - .05, until: S1 - .05, y: 330, size: 150, count: { from: 0, to: 30000, at: w('thirty'), dur: 1.1 }, sfx: 'pop' });

// ---------------------------------------------------------------- 7. comment trigger
dim(w('Would') - .1, .55, w('Then') - .1, .3);
hook([{ text: 'WOULD YOU', size: 120, at: w('Would') - .05 }], { at: w('Would') - .05, until: w('Sutter', 2) - .2, y: 330 });
hook([{ text: 'HAVE SOLD?', size: 120, mark: true }], { at: w('have') - .1, until: w('Sutter', 2) - .2, y: 480 });
buttons(w('you') - .2, w('Sutter', 2) - .2, { text: 'YES', at: w('you') - .15 }, { text: 'NO WAY', at: w('have') - .05 });
cue(w('you') - .1, 'pop'); cue(w('have'), 'pop');

// ---------------------------------------------------------------- 8. Sutter couldn't even pay
sprite({ x: 540, y: 800 }, t => drawIOU(t, { lines: [{ text: 'I.O.U.', size: 110, y: -80 }, { text: '$30,000', size: 130, y: 70, color: BR.red }] }), { at: w('Sutter', 2) + .1, until: w('Then') - .05, rot: -3, sfx: 'swish' });
bstamp({ x: 540, y: 420 }, 'NOT PAID', { at: w('pay'), until: w('Then') - .05, size: 110 });

// ---------------------------------------------------------------- 9. 1848: gold at his sawmill
yearTab('1848', { at: w('1848') - .1, until: w('sawmill') - .1, y: 330, size: 120 });
ping(COLOMA, { at: w('1848'), until: w('His') + .2, color: 'yellow' });
burst({ x: 540, y: 640 }, { at: w('gold'), until: w('His') - .05, r: 460, alpha: .4, z: 18 });
sprite({ x: 540, y: 640 }, t => drawNugget(t, { r: 150 }), { at: w('gold') - .02, until: w('His') - .05, s: 1, sfx: 'hit' });
flash(w('gold'), .4);
tag({ x: 540, y: 330 }, "SUTTER'S MILL", { at: w('sawmill') - .05, until: w('His') - .1, size: 92, bg: BR.ink });

// ---------------------------------------------------------------- 10. his son sells land in Sacramento, the debt clears
const LOTS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) LOTS.push([540 + (c - 1.5) * 134, 760 + (r - 1) * 134]);
add({ kind: 'lots', t0: w('His') - .05, t1: w('So', 2) - .15, z: 20,
  draw(t) { const a = clamp((t - this.t0) / .35), b = clamp((t - this.t1) / .25); if (a <= 0 || b >= 1) return;
    LOTS.forEach(([x, y], i) => { const ai = clamp((t - this.t0 - i * .03) / .3), sold = clamp((t - lerp(w('sold', 3), w('debt'), [0, 5, 9, 2, 7, 11, 1, 4, 10, 6, 3, 8][i] / 11)) / .2);
      if (ai <= 0) return; const s = EASE.back(ai) * (1 - EASE.in(b)) * (1 + .12 * Math.sin(sold * Math.PI));
      X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = sold > .5 ? BR.yellow : 'rgba(243,230,196,.92)'; X.strokeStyle = INK; X.lineWidth = 8; X.beginPath(); X.roundRect(-58, -58, 116, 116, 12); X.fill(); X.stroke();
      if (sold > .5) { X.fillStyle = INK; X.beginPath(); X.moveTo(-30, 6); X.lineTo(0, -26); X.lineTo(30, 6); X.closePath(); X.fill(); X.fillRect(-22, 4, 44, 32); X.fillStyle = BR.yellow; X.fillRect(-7, 16, 14, 20); }
      X.restore(); }); } });
for (let i = 0; i < 3; i++) cue(lerp(w('sold', 3), w('debt'), i / 2), 'pop', { gain: -6 });
tag({ x: 540, y: 330 }, 'SACRAMENTO', { at: w('Sacramento') - .15, until: w('clear') - .1, size: 96, bg: BR.blue });
counter('DEBT: $#', { at: w('clear') - .05, until: w('So', 2) - .15, y: 330, size: 120, count: { from: 30000, to: 0, at: w('clear'), dur: .9 } });

// ---------------------------------------------------------------- 11. callback: the flag again, now on a pile of Gold Rush money
hook([{ text: 'RUSSIA GOT PAID', size: 116 }], { at: w('did') - .1, until: LAST + .4, y: 330 });
hook([{ text: 'IN GOLD RUSH CASH', size: 100, mark: true }], { at: w('Gold') - .1, until: LAST + .4, y: 470 });
sprite({ x: 540, y: 1010 }, t => drawCoinPile(t, { n: 27, grow: clamp((t - w('paid')) / 1.2) }), { at: w('paid') - .1, until: LAST + .45, enter: 'up', bob: 0, sway: 0, sfx: 'swish' });
burst({ x: 540, y: 880 }, { at: w('Gold') - .05, until: LAST + .45, r: 480, alpha: .35, z: 18 });
sprite({ x: 540, y: 830 }, t => drawFlagRU(t, { pole: 260, w: 260 }), { at: w('Gold') - .05, until: LAST + .45, enter: 'drop', bob: 0, sway: 0, sfx: 'hit', z: 21 });
endCard({ at: LAST + .5, text: 'MAP STORIES' });
end(LAST + 2.3);
start();
