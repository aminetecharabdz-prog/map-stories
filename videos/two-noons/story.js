// "The Day of Two Noons" (1883): railroads invent US time zones. English, Kokoro am_michael, ~56 s, TikTok 1080x1920.
import { cam, pin, ping, path, end, start, add, X, W, H, clamp, lerp, EASE, P, WORDS, cue, dim, flash } from './map.js';
import { stage, drawActor, mapActor, domain, counter, sky, cloud } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { clock, burst, sunSweep, train, drawTrain, phone, dots, drawClockFace } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];

const C = { NYC: [-74.0, 40.71], CHI: [-87.63, 41.88], PIT: [-80.0, 40.44], STL: [-90.2, 38.63], DEN: [-104.99, 39.74], SF: [-122.42, 37.77], BOS: [-71.06, 42.36], NOLA: [-90.07, 29.95], DET: [-83.05, 42.33], DC: [-77.04, 38.9], SLC: [-111.89, 40.76], OMA: [-95.94, 41.26] };
const US48 = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-89.6, 48], [-84.8, 46.5], [-82.4, 43], [-79, 43.3], [-75, 45], [-71.5, 45], [-67.8, 47.1], [-67, 44.8], [-70.7, 43], [-70, 41.6], [-74, 40.5], [-75.5, 38.4], [-76, 35.2], [-81, 31.5], [-80, 26.5], [-80.4, 25.2], [-82.8, 27.8], [-84.4, 30], [-89.5, 30.2], [-94, 29.6], [-97.2, 26], [-99.5, 27.5], [-104.5, 29.6], [-106.5, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-120.6, 34.6], [-122.5, 37.5], [-124.3, 40.3]];
const inUS = (x, y) => { let c = false; for (let i = 0, j = US48.length - 1; i < US48.length; j = i++) { const [xi, yi] = US48[i], [xj, yj] = US48[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const solar = (lon, sunLon) => 720 + (lon - sunLon) * 4;   // local solar time in minutes when the noon meridian is at sunLon

brandCaptions({ y: 1235, size: 92 });
bug({ until: 53.6 });

// ---------------------------------------------------------------- camera: the lower 48
const US = { lon: -96.5, lat: 38.6, span: 47 };
cam(0, { ...US, span: 44 });
cam(w('Before'), { ...US, span: 47, ease: 'io' });
cam(w('So', 1) - .5, { ...US, span: 47, ease: 'sine' });
cam(w('So', 1), { lon: -81.5, lat: 41.4, span: 19, ease: 'io' });
cam(we('1255'), { lon: -81.5, lat: 41.4, span: 18, ease: 'sine' });
cam(w('By') - .5, { lon: -81.5, lat: 41.4, span: 17.5, ease: 'sine' });
cam(w('By'), { ...US, span: 46, ease: 'io' });
cam(w('So', 2), { ...US, span: 47, ease: 'io' });
cam(w('East') - .6, { ...US, span: 46, ease: 'sine' });
cam(w('East'), { lon: -76.5, lat: 40.5, span: 14, ease: 'io' });
cam(w('Some') - .5, { lon: -76.5, lat: 40.5, span: 13, ease: 'sine' });
cam(w('Some'), { lon: -84.5, lat: 42.2, span: 11, ease: 'io' });
cam(w('Congress') - .5, { lon: -84.5, lat: 42.2, span: 10.5, ease: 'sine' });
cam(w('Congress'), { lon: -79, lat: 40.5, span: 16, ease: 'io' });
cam(w('So', 4) - .5, { lon: -79, lat: 40.5, span: 15, ease: 'sine' });
cam(w('So', 4), { ...US, span: 50, ease: 'io' });

// ---------------------------------------------------------------- 1. HOOK: one clock hits noon, rewinds, hits noon again
dim(0, .45, w('Not') + .1, .2);
const H0 = 0, N1 = w('noon', 1), N2 = we('day') - .05;
burst({ x: 540, y: 780 }, { at: N1 - .05, until: w('Not') + .2, r: 900, alpha: .55, z: 40 });
clock({ x: 540, y: 780 }, { at: H0, until: w('Not') + .1, r: 290, z: 45, sfx: 'hit', pulse: [N1, N2],
  time: t => t < N1 ? lerp(420, 720, EASE.in(clamp(t / N1))) : t < w('twice') + .15 ? 720 : t < N2 ? lerp(720, 680, EASE.io(clamp((t - w('twice') - .15) / .25))) + (t > w('twice') + .4 ? lerp(0, 40, EASE.in(clamp((t - w('twice') - .4) / (N2 - w('twice') - .4)))) : 0) : 720 });
hook([{ text: 'NOON', size: 170, at: .05 }, { text: 'TWICE', size: 170, mark: true, at: .35 }], { at: 0, until: w('Not') + .1, y: 300 });
flash(N1, .5); flash(N2, .5); cue(N1, 'hit'); cue(N2, 'hit');
bstamp({ x: 830, y: 1000 }, 'x2', { at: N2, until: w('Not') + .1, size: 150, z: 50 });

// ---------------------------------------------------------------- 2. the railroads did it: a train storms across
train([[w('Not') - .1, { x: 1500, y: 900 }], [we('it', 1) + .2, { x: -520, y: 900 }]], { size: 1.05, flip: true, z: 46, ease: false, sfx: 'whoosh' });
hook([{ text: 'THE RAILROADS', size: 140, mark: true }], { at: w('railroads'), until: w('Before') + .05, y: 520 });
add({ kind: 'speed', t0: w('Not') - .1, t1: w('Before'), z: 44, draw(t) { if (t < this.t0 || t > this.t1) return; X.save(); X.globalAlpha = .45; X.strokeStyle = '#fff'; X.lineCap = 'round'; for (let i = 0; i < 14; i++) { const y = 650 + ((i * 97) % 520), x = W - ((t * 2600 + i * 331) % (W + 600)); X.lineWidth = 4 + (i % 3) * 3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 220, y); X.stroke(); } X.restore(); } });

// ---------------------------------------------------------------- 3. every town by the sun: a noon band sweeps west, each clock hits 12 as it passes
const SW0 = w('every'), SW1 = w('So', 1);
const sunLon = [[SW0, -66], [w('Noon'), -84], [SW1, -112]];
sunSweep({ at: SW0 - .2, until: SW1 + .1, lon: sunLon, lat: 38, y: 330 });
const kvSun = t => { const [a0, l0] = [SW0, -66], [a1, l1] = [w('Noon'), -84], [a2, l2] = [SW1, -112]; return t < a1 ? lerp(l0, l1, clamp((t - a0) / (a1 - a0))) : lerp(l1, l2, clamp((t - a1) / (a2 - a1))); };
[['BOS', 0], ['NYC', .08], ['PIT', .16], ['CHI', .24], ['STL', .32], ['OMA', .4], ['DEN', .48], ['SLC', .56], ['SF', .64]].forEach(([k, d]) =>
  clock(C[k], { at: w('town') + d, until: SW1 + .05, r: 44, time: t => solar(C[k][0], kvSun(t)), sfx: d ? false : 'pop' }));

// ---------------------------------------------------------------- 4. noon in Chicago = 12:55 in New York
clock(C.CHI, { at: w('noon', 2) - .1, until: w('By') - .05, r: 120, time: 720, label: 'CHICAGO', digital: true, pulse: [w('noon', 2)] });
clock(C.NYC, { at: w('New') - .05, until: w('By') - .05, r: 120, time: 775, label: 'NEW YORK', digital: true, digitalC: BR.yellow, pulse: [w('1255')], sfx: 'pop' });
path([C.CHI, [-81, 42.6], C.NYC], { at: w('New'), dur: .6, color: 'yellow', width: 7, dash: [18, 12], flow: 40, until: w('By') - .05 });
tag([-81, 43.3], '+55 MIN', { at: w('1255'), until: w('By') - .05, size: 70, bg: BR.yellow, color: BR.ink, sfx: 'hit' });

// ---------------------------------------------------------------- 5. 300+ local times
dots({ at: w('count'), dur: 2.2, until: w('For') + .1, n: 300, box: [-124, 26, -68, 48.5], test: inUS, r: 14, sfx: 'pop' });
counter('#+', { at: w('300') - .1, until: w('For') + .05, y: 370, size: 220, color: BR.yellow, count: { from: 1, to: 300, at: w('count'), dur: w('300') + .3 - w('count') }, sfx: 'hit' });
for (let i = 0; i < 6; i++) cue(w('count') + i * .35, 'tick');

// ---------------------------------------------------------------- 6. scenes: the station's clocks, then the collision
const S0 = w('For') - .05, S1 = w('and', 1) - .05, S2 = w('So', 2) - .05;
const conductor = { spec: { skin: '#f2c29b', hair: { c: '#5a3420', style: 'short' }, beard: { c: '#5a3420', style: 'stubble' }, tunic: '#1f2a4a', trim: '#e8b23a', belt: '#101418', tophat: '#1f2a4a', trim2: '#e8b23a', seed: 4 }, x: 540, y: 1110, size: 490,
  mood: [[0, 'worried'], [w('chaos'), 'shock'], [w('Big'), 'worried'], [w('Schedules'), 'shock']], look: [[0, [0, -1]], [w('several'), [-1, -1]], [w('One'), [1, -1]], [w('each'), [0, -1]]],
  armL: [[0, [10, 6]], [w('chaos'), [150, 20]], [w('Big'), [20, 40]]], armR: [[0, [10, 6]], [w('chaos'), [150, 20]], [w('Big'), [20, 40]], [w('Schedules'), [120, 30]]], itemR: [[w('Schedules'), 'scroll']] };
const WALLC = [[210, 400, 735, 'NY CENTRAL'], [540, 370, 752, 'PENNSYLVANIA'], [870, 400, 712, 'B&O']];
stage({ at: S0, until: S1, enter: 'zoom', exit: 'whip', whipDir: 1,
  cam: [[S0, [540, 900, 1.12]], [w('Big'), [540, 860, 1]], [S1, [540, 900, 1.1]]],
  bg: t => { X.fillStyle = '#c9b48a'; X.fillRect(-400, -400, 1900, 1600); X.fillStyle = '#b59f74'; for (let x = -400; x < 1500; x += 120) X.fillRect(x, -400, 8, 1600);
    X.fillStyle = '#7a4b33'; X.fillRect(-400, 700, 1900, 40); X.fillStyle = '#4a3a2c'; X.fillRect(-400, 1100, 1900, 1000); X.fillStyle = 'rgba(0,0,0,.15)'; for (let y = 1130; y < 2000; y += 60) X.fillRect(-400, y, 1900, 5);
    X.font = '64px Brand'; X.fillStyle = '#3a2a20'; X.textAlign = 'center'; X.fillText('UNION STATION', 540, 215); },
  draw: t => { WALLC.forEach(([x, y, m, lab], i) => { const k = clamp((t - (w('several') + i * .18)) / .3); if (k <= 0) return; X.save(); X.translate(x, y); X.scale(EASE.back(k), EASE.back(k)); X.rotate(Math.sin(t * 6 + i) * (t > w('chaos') ? .03 : 0)); drawClockFace(112, m + t * 2, t, {}); X.font = '40px Brand'; X.textAlign = 'center'; X.lineWidth = 8; X.strokeStyle = '#101418'; X.strokeText(lab, 0, 158); X.fillStyle = '#fff'; X.fillText(lab, 0, 158); X.restore(); });
    drawActor(conductor, t);
    const qk = clamp((t - w('chaos')) / .25); if (qk > 0 && t < w('Big')) { X.save(); X.translate(540, 360); X.scale(EASE.back(qk), EASE.back(qk)); X.font = '200px Brand'; X.textAlign = 'center'; X.lineWidth = 24; X.strokeStyle = '#101418'; X.strokeText('?!', 0, 0); X.fillStyle = BR.yellow; X.fillText('?!', 0, 0); X.restore(); } } });
cue(w('several'), 'tick'); cue(w('One'), 'tick'); cue(w('each'), 'tick');
const BOOM = w('collided') + .05;
stage({ at: S1, until: S2, enter: 'whip', exit: 'zoom', whipDir: 1,
  cam: [[S1, [540, 900, 1.05]], [BOOM, [540, 920, 1.18]], [S2, [540, 900, 1.12]]],
  bg: t => { sky('#8fd0f5', '#fff1cf', -300, 1000); cloud(260, 240, .9, t); cloud(840, 330, .7, t); X.fillStyle = '#79bb58'; X.fillRect(-400, 980, 1900, 1100);
    X.fillStyle = '#6b4a2e'; for (let x = -400; x < 1500; x += 70) X.fillRect(x, 1035, 26, 40); X.fillStyle = '#9aa3ad'; X.fillRect(-400, 1025, 1900, 14); X.fillRect(-400, 1062, 1900, 14); },
  draw: t => { const u = clamp((t - S1) / (BOOM - S1)), jolt = t > BOOM ? Math.exp(-(t - BOOM) * 5) * Math.sin((t - BOOM) * 40) * 18 : 0, hop = t > BOOM ? Math.max(0, Math.sin(clamp((t - BOOM) / .45) * Math.PI)) * 60 : 0;
    const xl = lerp(-420, 300, EASE.in(u)) - (t > BOOM ? 40 : 0) + jolt, xr = lerp(1500, 780, EASE.in(u)) + (t > BOOM ? 40 : 0) - jolt;
    X.save(); X.translate(xl, 1040 - hop); X.scale(.62, .62); X.rotate(t > BOOM ? -.08 * Math.exp(-(t - BOOM) * 3) : 0); drawTrain(t, { color: '#1f2a37', trim: '#1f5fd6', tender: false }); X.restore();
    X.save(); X.translate(xr, 1040 - hop); X.scale(-.62, .62); X.rotate(t > BOOM ? -.08 * Math.exp(-(t - BOOM) * 3) : 0); drawTrain(t, { color: '#2a2a2a', trim: BR.red, tender: false }); X.restore();
    const k = clamp((t - BOOM) / .2); if (k > 0) { X.save(); X.translate(540, 760); X.rotate(-.1); const s = EASE.back(k); X.scale(s, s); X.fillStyle = BR.yellow; X.strokeStyle = '#101418'; X.lineWidth = 12; X.beginPath(); for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11, r = i % 2 ? 150 : 300; X.lineTo(Math.cos(a) * r, Math.sin(a) * r * .8); } X.closePath(); X.fill(); X.stroke();
      X.font = '150px Brand'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineWidth = 18; X.strokeText('CRASH!', 0, 0); X.fillStyle = BR.red; X.fillText('CRASH!', 0, 0); X.restore(); } } });
cue(BOOM, 'hit'); cue(BOOM + .05, 'punch');

// ---------------------------------------------------------------- 7. William Allen draws four zones
const ZONES = [['EASTERN', -67.5, -82.5, '#1f5fd6'], ['CENTRAL', -82.5, -97.5, '#12a36b'], ['MOUNTAIN', -97.5, -112.5, '#e3901e'], ['PACIFIC', -112.5, -127.5, '#d42a2a']];
const Z0 = w('Four');
ZONES.forEach(([name, e, wl, c], i) => domain(['USA'], [[[e, 24], [e, 50], [wl, 50], [wl, 24]]], { at: Z0 + i * .3, until: w('Some') - .1, color: c, label: name, labelAt: [(e + wl) / 2, 46.2], labelSize: 40, sfx: 'pop' }));
mapActor({ x: 220, y: 1120 }, { spec: { skin: '#f2c29b', hair: { c: '#3a2416', style: 'short' }, beard: { c: '#3a2416', style: 'full' }, tunic: '#2b2b33', trim: '#e8d6a8', tophat: '#1b1b20', seed: 9 }, at: w('William') - .1, until: w('On') - .1, size: 420,
  mood: [[0, 'proud'], [w('Four'), 'smug']], itemR: [[0, 'quill']], armR: [[0, [40, 30]], [w('drew'), [130, 20]], [w('map', 1), [100, 10]], [w('Four'), [140, 20]]] }, { anchor: false, sfx: 'pop', z: 20 });
tag({ x: 540, y: 330 }, 'WILLIAM F. ALLEN', { at: w('William'), until: w('Four') - .05, size: 70, bg: BR.ink });
hook([{ text: '4 TIME ZONES', size: 130, mark: true }], { at: w('Four'), until: w('On') - .05, y: 330 });

// ---------------------------------------------------------------- 8. Nov 18, 1883: every station resets
yearTab('NOV 18, 1883', { at: w('November'), until: w('East') - .1, size: 110 });
ZONES.forEach(([name, e, wl, c], i) => { const lon = (e + wl) / 2, base = 720 - i * 60;
  clock([lon, 41.5], { at: w('every', 2) + i * .12, until: w('East') - .1, r: 70, ring: c, digital: true, sfx: i ? false : 'pop', pulse: [w('reset')],
    time: t => { const k = EASE.io(clamp((t - w('reset')) / .5)); return lerp(solar(lon, -75) - i * 0 + (lon + 75) * 0, base, k); } }); });
cue(w('reset'), 'swish');

// ---------------------------------------------------------------- 9. east of the line: clocks go back, noon strikes twice (callback to the hook)
const B0 = w('went'), B1 = w('twice', 2);
add({ kind: 'meridian', t0: w('East'), t1: w('Some') - .1, z: 5, draw(t) { if (t < this.t0 || t > this.t1 + .3) return; const a = clamp((t - this.t0) / .5) * (1 - clamp((t - this.t1) / .3)); const [x0, y0] = P(-75, 37), [x1, y1] = P(-75, 45);
  X.save(); X.globalAlpha = a; X.strokeStyle = BR.yellow; X.lineWidth = 8; X.setLineDash([24, 14]); X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.restore(); } });
tag([-75, 44.6], '75° W', { at: w('East') + .1, until: w('Some') - .1, size: 50, bg: BR.ink, sfx: false });
clock(C.NYC, { at: w('East') + .05, until: w('Some') - .1, r: 150, label: 'NEW YORK', digital: true, z: 30, pulse: [B0 + .2, B1],
  time: t => t < B0 ? 720 : t < B0 + .45 ? lerp(720, 716, EASE.io((t - B0) / .45)) : t < B1 ? lerp(716, 720, EASE.in(clamp((t - B0 - .45) / (B1 - B0 - .45)))) : 720 });
tag([-71.2, 39.2], 'NOON #1', { at: w('East') + .2, until: B0, size: 56, bg: BR.yellow, color: BR.ink });
tag([-71.2, 39.2], 'NOON #2', { at: B1, until: w('Some') - .1, size: 56, bg: BR.red, sfx: 'hit' });
bstamp({ x: 540, y: 470 }, '-4 MIN', { at: w('back'), until: w('noon', 3) - .05, size: 110, color: BR.red });

// ---------------------------------------------------------------- 10. Detroit refuses
pin(C.DET, { at: w('Detroit'), until: w('Congress') - .1, label: 'DETROIT', size: 1.3, labelSize: 50, sfx: 'pin' });
mapActor([-83.05, 42.0], { spec: { skin: '#e0a77c', hair: { c: '#7a7a7a', style: 'bald' }, beard: { c: '#7a7a7a', style: 'full' }, tunic: '#3a2a20', trim: '#e8d6a8', tophat: '#1b1b20', age: 1, seed: 12 }, at: w('refused') - .1, until: w('Congress') - .1, size: 330,
  mood: [[0, 'angry']], armL: [[0, [100, 120]]], armR: [[0, [100, 120]]] }, { sfx: false, z: 9 });
bstamp({ x: 540, y: 380 }, 'REFUSED', { at: w('refused'), until: w('Congress') - .1, size: 110 });

// ---------------------------------------------------------------- 11. Congress, 1918: 35 years later
pin(C.DC, { at: w('Congress'), until: w('So', 4) - .1, label: 'CONGRESS', size: 1.3, labelSize: 50, sfx: 'pin' });
add({ kind: 'year', t0: w('law') - .1, t1: w('So', 4) - .1, z: 12, sfx: 'hit', draw(t) { const a = clamp((t - this.t0) / .3), o = clamp((t - this.t1) / .25); if (a <= 0 || o >= 1) return; const y = Math.round(lerp(1883, 1918, EASE.out(clamp((t - w('law')) / (w('1918') + .3 - w('law'))))));
  X.save(); X.translate(540, 390); const s = EASE.back(a) * (1 - o); X.scale(s, s); X.rotate(-.04); X.font = '220px Brand'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 34; X.strokeStyle = '#101418'; X.strokeText(String(y), 0, 0); X.fillStyle = BR.yellow; X.fillText(String(y), 0, 0); X.restore(); } });
bstamp({ x: 330, y: 560 }, 'LAW', { at: w('1918'), until: w('So', 4) - .1, size: 150, color: '#1f5fd6' });
tag({ x: 540, y: 1080 }, '35 YEARS LATER', { at: w('Thirty-five'), until: w('So', 4) - .1, size: 72, bg: BR.red });

// ---------------------------------------------------------------- 12. payoff: your phone
dim(w('So', 4), .4, 99, .3);
phone({ at: w('So', 4) + .05, until: we('it', 4) + .55, y: 980, s: .92, time: '12:00', sub: 'Your time zone', note: 'Set by a railroad, 1883' });
train([[w('A', 1) - .1, { x: 1400, y: 1150 }], [we('it', 4) + .4, { x: -400, y: 1150 }]], { size: .55, flip: true, z: 62, ease: false, sfx: 'whoosh' });
hook([{ text: 'A RAILROAD', size: 140, mark: true, at: w('railroad', 2) }, { text: 'PICKED IT', size: 140, at: w('picked') }], { at: w('railroad', 2), until: we('it', 4) + .55, y: 250, z: 63 });
endCard({ at: we('it', 4) + .6, text: 'MAP STORIES' });
end(we('it', 4) + 2.6);
start();
