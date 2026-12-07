// "The Honey War" (1839): Missouri vs the Iowa Territory over a 9.5-mile strip; a tax man jailed, three bee trees cut ($1.50 fine),
// 1,200 Iowa men with old swords and a sausage stuffer; a Missouri company "shot" a venison haunch named after the two governors and held a
// funeral; the Supreme Court sided with Iowa (1849). English, Gemini TTS Fenrir, ~37 s, 1080x1920.
import { cam, path, end, start, add, X, W, H, clamp, lerp, EASE, P, WORDS, cue, dim, swarm, measure, riverLine } from './map.js';
import { stage, drawActor, sky, cloud, counter, bubble, PROPS } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, sprite, drawHorse, drawBeeTree, drawHoneyJar, drawSausageStuffer, drawOldSword, drawDeer, drawHaunch, drawGrave, drawBars, drawIOU } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-']/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];
const D = Math.PI / 180, LAST = WORDS[WORDS.length - 1][2];

// ---------------------------------------------------------------- places
const BW = [-95.77, 40.585], BE = [-91.73, 40.61];                 // today's border = the Sullivan Line (west end at the Missouri, east end at the Des Moines)
const MW = [-95.77, 40.72], ME = [-91.73, 40.75];                 // Missouri's 1837 line, ~9.5 miles north
const STRIP = [BW, BE, ME, MW];
const slice = (line, f) => { const out = []; let on = false; for (const p of line) { if (f(p)) { out.push(p); on = true; } else if (on) break; } return out; };
const MISS = riverLine('Mississippi'), MO = riverLine('Missouri'), DM = riverLine('Des Moines');
const missIA = slice(MISS, p => p[1] <= 43.5 && p[1] >= 40.39 && p[0] > -92);            // north -> south
const missMO = slice(MISS, p => p[1] < 40.39 && p[1] >= 36.0 && p[0] > -92);
const dmLow = slice(DM, p => p[1] <= 40.62 && p[0] > -91.76);                          // border -> mouth
const moKC = slice(MO, p => p[1] >= 39.1 && p[1] <= 40.585 && p[0] < -94.5);            // Kansas City -> border (upstream order reversed below)
const moIA = slice(MO, p => p[1] >= 40.585 && p[1] <= 42.49 && p[0] < -95.5);
const up = l => l.length && l[0][1] > l[l.length - 1][1] ? [...l].reverse() : l;        // south -> north
const down = l => [...up(l)].reverse();
const IOWA = [[-96.45, 43.5], [-91.22, 43.5], ...down(missIA), ...[...dmLow].sort((a, b) => b[0] - a[0]), BE, BW, ...up(moIA), [-96.45, 42.49]];
const MISSOURI = [BW, BE, ...[...dmLow].sort((a, b) => a[0] - b[0]), ...down(missMO), [-90.37, 36.0], [-90.15, 36.5], [-94.62, 36.5], [-94.62, 39.1], ...up(moKC)];
const C0 = { lon: -93.3, lat: 41.2 }, CB = { lon: -93.75, lat: 40.72 }, CZ = { lon: -92.6, lat: 40.68 };

brandCaptions({ y: 1235, size: 92 });
bug({ until: w('Wait') - .05 });

// ---------------------------------------------------------------- map helpers
function zone(poly, o) {
  return add({ kind: 'zone', t0: o.at, t1: o.until, z: o.z ?? 3, sfx: o.sfx,
    draw(t) { const a = clamp((t - this.t0) / .4), b = this.t1 == null ? 0 : clamp((t - this.t1) / .3); if (a <= 0 || b >= 1) return;
      const c = typeof o.color === 'function' ? o.color(t) : o.color; X.save(); X.beginPath();
      poly.forEach((p, i) => { const [x, y] = P(...p); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath();
      const fl = o.flash ? Math.max(0, 1 - (t - this.t0) / .5) : 0, pu = o.pulse ? .1 * Math.sin(t * 6) : 0;
      X.fillStyle = c; X.globalAlpha = a * (1 - b) * ((o.alpha ?? .5) + pu); X.fill();
      if (fl > 0) { X.fillStyle = `rgba(255,255,255,${.7 * fl})`; X.fill(); }
      X.globalAlpha = a * (1 - b); X.lineJoin = 'round'; X.strokeStyle = BR.ink; X.lineWidth = o.lw ?? 6; X.stroke(); X.restore(); } });
}
function buttons(t0, t1, A, B) {
  return add({ kind: 'ab', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [[A.text, 290, BR.red, '#fff', A.at], [B.text, 790, BR.blue, '#fff', B.at]].forEach(([s, x, c, fc, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .04 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 760 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-200, -78, 400, 180, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = BR.ink; X.lineWidth = 12; X.beginPath(); X.roundRect(-200, -90, 400, 180, 40); X.fill(); X.stroke();
        let px = 100; X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > 320) px = Math.floor(px * 320 / tw); X.font = px + 'px Brand';
        X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = fc; X.fillText(s, 0, 4); X.restore(); }); } });
}
const scr = (x, y, fn, o) => sprite({ x, y }, fn, { bob: 0, sway: 0, ...o });
add({ kind: 'shade', t0: -1, t1: LAST + 99, z: 1, draw(t) { X.save(); const g = X.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, 'rgba(10,14,18,0)'); g.addColorStop(1, 'rgba(10,14,18,.85)'); X.fillStyle = g; X.fillRect(0, 1380, W, H - 1380); X.restore(); } });

// ---------------------------------------------------------------- camera
const S1a = w('A', 1) - .1, S1b = w('Then', 1) - .12;          // scene 1: tax man
const S2b = w('Iowa', 3) - .1;                                  // scene 2: bee trees (until "Iowa fined")
const S3a = w('Then', 2) - .1, S3b = w('Years') - .12;          // scene 3: deer funeral
cam(0, { ...C0, span: 9.4 });
cam(1.6, { ...C0, span: 8.6, ease: 'out' });
cam(w('honey', 1), { ...C0, span: 8.0, ease: 'sine' });
cam(w('Wait'), { ...C0, lat: 41.0, span: 7.2, ease: 'sine' });
cam(w('Both') - .1, { ...CB, span: 5.2, ease: 'io' });
cam(w('ten') - .2, { ...CZ, span: .95, ease: 'io' });
cam(S1a, { ...CZ, span: .85, ease: 'sine' });
cam(S2b - .05, { lon: -91.95, lat: 40.72, span: 1.4, ease: 'sine' });
cam(w('sent') - .3, { lon: -93.4, lat: 41.15, span: 6.2, ease: 'io' });
cam(w('armed'), { lon: -93.4, lat: 41.0, span: 5.6, ease: 'sine' });
cam(w('So'), { ...C0, span: 8.2, ease: 'io' });
cam(S3a, { ...C0, span: 7.6, ease: 'sine' });
cam(S3b, { ...CB, span: 5.4, ease: 'io' });
cam(w('court'), { ...CB, span: 5.0, ease: 'sine' });
cam(w('The', 1), { ...CB, span: 5.6, ease: 'sine' });
cam(LAST + 2.6, { ...CB, span: 6.0, ease: 'sine' });

// ---------------------------------------------------------------- 1. HOOK: Missouri vs Iowa, swords on the border -> over HONEY
const IA_BLUE = BR.blue, MO_RED = BR.red;
zone(IOWA, { at: 0, until: w('ten') - .1, color: IA_BLUE, alpha: .45 });
zone(MISSOURI, { at: 0, until: w('ten') - .1, color: MO_RED, alpha: .45 });
hook([{ text: 'MISSOURI VS IOWA', size: 118, at: 0 }], { at: 0, until: w('over') - .08, y: 300 });
yearTab('1839', { at: .14, until: w('over') - .08, y: 440, size: 96, sfx: false });
tag([-93.6, 42.1], 'IOWA', { at: .1, until: w('over') - .08, size: 66, bg: IA_BLUE });
tag([-92.4, 39.75], 'MISSOURI', { at: .1, until: w('over') - .08, size: 66, bg: MO_RED });
cue(0, 'hit');
add({ kind: 'swords', t0: w('war') - .1, t1: w('over') - .08, z: 8, sfx: 'stamp', draw(t) { const a = clamp((t - this.t0) / .3), o = clamp((t - this.t1) / .2); if (a <= 0 || o >= 1) return;
  const [x, y] = P(-93.75, 40.6); X.save(); X.translate(x, y + 90); const s = .46 * EASE.back(a) * (1 - EASE.in(o)); X.scale(s, s); X.rotate(Math.sin(t * 8) * .05); PROPS.swords(t); X.restore(); } });
hook([{ text: 'OVER HONEY?!', size: 150, mark: true }], { at: w('over') - .05, until: w('Wait') - .08, y: 330, sfx: 'hit' });
burst({ x: 540, y: 800 }, { at: w('honey', 1) - .1, until: w('Wait') - .08, r: 520, alpha: .45 });
scr(540, 1010, (t) => { X.scale(1.15, 1.15); drawHoneyJar(t, { label: 'HONEY' }); }, { at: w('honey', 1) - .12, until: w('Wait') - .08, enter: 'drop', sfx: 'boing' });

// ---------------------------------------------------------------- 2. open loop: wait for the ending (a grave with a question mark)
dim(w('Wait') - .1, .5, w('Both') - .05, .3);
hook([{ text: 'WAIT FOR', size: 130 }, { text: 'THE ENDING', size: 130, mark: true, at: w('the', 1) - .05 }], { at: w('Wait') - .05, until: w('Both') - .3, y: 320 });
scr(540, 1040, (t) => { X.scale(1.05, 1.05); drawGrave(t, { text: '???' }); }, { at: w('Wait') + .05, until: w('Both') - .1, enter: 'up', sfx: 'swish' });

// ---------------------------------------------------------------- 3. both claimed the same strip, ~10 miles wide
zone(STRIP, { at: w('Both') - .05, until: S1a + .1, color: BR.yellow, alpha: .8, flash: true, pulse: true, lw: 5, z: 4, sfx: 'hit' });
path([BW, BE], { at: w('claimed'), dur: .8, color: IA_BLUE, width: 8, until: S1a + .1, z: 5, smooth: false });
path([MW, ME], { at: w('claimed') + .15, dur: .8, color: MO_RED, width: 8, until: S1a + .1, z: 5, smooth: false });
hook([{ text: 'BOTH CLAIMED IT', size: 120, mark: true }], { at: w('Both') - .05, until: w('ten') - .15, y: 330 });
tag([-94.9, 41.35], 'IOWA', { at: w('Both'), until: w('ten') - .15, size: 62, bg: IA_BLUE });
tag([-94.9, 40.0], 'MISSOURI', { at: w('Both') + .1, until: w('ten') - .15, size: 62, bg: MO_RED });
hook([{ text: '9.5 MILES WIDE', size: 120, mark: true }], { at: w('ten') + .1, until: S1a - .05, y: 330 });
measure([-92.75, 40.598], [-92.75, 40.738], { at: w('miles') - .1, dur: .6, until: S1a - .05, text: '9.5 MI', size: 70, color: '#ffffff', z: 7 });
tag([-92.35, 40.83], "MISSOURI'S LINE", { at: w('ten') + .15, until: S1a - .05, size: 54, bg: MO_RED, z: 8 });
tag([-92.35, 40.53], "IOWA'S LINE", { at: w('ten') + .3, until: S1a - .05, size: 54, bg: IA_BLUE, z: 8 });

// ---------------------------------------------------------------- 4. scene: the Missouri tax man rides in, Iowa jails him
const prairie = (t, pan) => { sky('#8fd0ff', '#e6f6ff', -300, 1100); X.fillStyle = '#fff4b8'; X.beginPath(); X.arc(880, 330, 80, 0, 7); X.fill(); cloud(240 + pan * .1, 380, .8, t);
  X.fillStyle = '#9ccf5a'; X.fillRect(-400, 1000, 1900, 1100); X.fillStyle = '#86bb48'; X.fillRect(-400, 1000, 1900, 22);
  X.strokeStyle = '#6f8f35'; X.lineWidth = 6; for (let i = 0; i < 14; i++) { const x = ((i * 120 - pan * .6) % 1680 + 1680) % 1680 - 300; X.beginPath(); X.moveTo(x, 1060); X.lineTo(x + 10, 1030); X.moveTo(x + 18, 1060); X.lineTo(x + 26, 1036); X.stroke(); } };
const taxman = { spec: { skin: '#f2c29b', hair: { c: '#3b2414', style: 'short' }, beard: { c: '#3b2414', style: 'short' }, tunic: '#2f3a4a', trim: '#c9a23a', belt: '#1b1b1b', seed: 51 },
  mood: [[0, 'smug'], [w('jailed') - .05, 'shock']], look: [[0, [1, 0]], [w('jailed'), [0, -.3]]],
  armL: [[0, [12, 8]]], armR: [[0, [40, 30]], [w('jailed') - .05, [150, 100]]], talk: [[w('tax') - .05, w('in', 1) + .2]] };
const HX = t => lerp(-360, 470, EASE.out(clamp((t - S1a) / 1.0))), HY = 1020, HS = .9;
stage({ at: S1a, until: S1b, enter: 'zoom', exit: 'zoom',
  cam: [[S1a, [540, 960, 1.0]], [w('rode'), [540, 960, 1.04]], [w('jailed') - .1, [520, 900, 1.08]], [S1b, [520, 900, 1.12]]],
  bg: t => prairie(t, (t - S1a) * 200),
  draw: t => { const hx = HX(t), run = 1 - clamp((t - S1a - .9) / .4);
    X.save(); X.translate(hx, HY); X.scale(HS, HS); drawHorse(t, { run, coat: '#8a5a33' }); X.restore();
    const sy = HY - 385 * HS - Math.abs(Math.sin(t * 11)) * 14 * run * HS, k = .5;   // saddle top; rider hips sit on it
    X.save(); X.beginPath(); X.rect(-400, -400, 2000, sy + 30 + 400); X.clip(); drawActor({ ...taxman, x: hx - 5 * HS, y: sy + 190 * k + 10, size: 1000 * k }, t); X.restore();
    X.save(); X.translate(hx - 5 * HS, sy + 10); X.fillStyle = '#2f3a4a'; X.strokeStyle = BR.ink; X.lineWidth = 7; X.beginPath(); X.roundRect(-18, 0, 36, 120, 12); X.fill(); X.stroke();
    X.fillStyle = '#1b1b1b'; X.beginPath(); X.roundRect(-22, 108, 56, 30, 10); X.fill(); X.stroke(); X.restore();
    bubble(t, { at: w('rode') - .05, until: w('Iowa', 2) - .1, x: 760, y: 470, text: 'TAX TIME!', size: 62, tail: 'left' });
    if (t > w('jailed') - .08) { X.save(); X.translate(hx + 10, 640); drawBars(t, { drop: (t - w('jailed') + .08) / .25, w: 640, h: 780 }); X.restore(); } } });
tag({ x: 540, y: 330 }, 'MISSOURI TAX MAN', { at: S1a + .05, until: w('Iowa', 2) - .1, size: 96, bg: MO_RED, z: 62 });
bstamp({ x: 540, y: 340 }, 'JAILED BY IOWA', { at: w('jailed') - .02, until: S1b - .05, size: 110, z: 62 });
cue(w('jailed'), 'hit');

// ---------------------------------------------------------------- 5. scene: three bee trees cut down for the honey
const woods = (t) => { sky('#8fd0ff', '#e6f6ff', -300, 1100); cloud(700, 330, .8, t);
  X.fillStyle = '#5c9a3e'; for (let i = 0; i < 8; i++) { X.beginPath(); X.arc(i * 160 - 40, 1000, 120, Math.PI, 0); X.fill(); } X.fillStyle = '#8cc152'; X.fillRect(-400, 1000, 1900, 1100); };
const TX = [220, 540, 860], TF = [w('three', 1), w('bee'), w('trees', 1)];
stage({ at: S1b, until: S2b, enter: 'whip', exit: 'zoom',
  cam: [[S1b, [540, 960, 1.0]], [w('honey', 2), [540, 960, 1.05]], [S2b, [540, 960, 1.08]]],
  bg: t => woods(t),
  draw: t => { TX.forEach((x, i) => { X.save(); X.translate(x, 1010); X.scale(.62, .62); drawBeeTree(t, { fall: (t - TF[i]) / .45, dir: i === 2 ? 1 : -1 }); X.restore();
      const c = clamp((t - TF[i] + .15) / .2) * (1 - clamp((t - TF[i] - .1) / .2)); if (c > 0) { X.save(); X.translate(x + 80, 870); X.rotate(-c * 1.2); X.fillStyle = '#8a5a33'; X.strokeStyle = BR.ink; X.lineWidth = 6; X.beginPath(); X.roundRect(-8, -120, 16, 140, 6); X.fill(); X.stroke(); X.fillStyle = '#c3c8cc'; X.beginPath(); X.moveTo(-8, -120); X.lineTo(-60, -140); X.lineTo(-60, -80); X.lineTo(-8, -95); X.closePath(); X.fill(); X.stroke(); X.restore(); } });
    if (t > w('honey', 2) - .1) { X.save(); X.translate(540, 1050); const a = EASE.back(clamp((t - w('honey', 2) + .1) / .3)); X.scale(.75 * a, .75 * a); drawHoneyJar(t, { label: 'HONEY' }); X.restore(); } } });
counter('# BEE TREES', { at: w('three', 1) - .05, until: S2b - .05, y: 350, size: 130, count: { from: 1, to: 3, at: w('three', 1), dur: .75 } });
TF.forEach((f, i) => cue(f + .1, i === 2 ? 'hit' : 'punch'));

// ---------------------------------------------------------------- 6. Iowa's fine: $1.50
dim(S2b - .05, .62, w('Iowa', 4) - .1, .3);
hook([{ text: "IOWA'S FINE", size: 120 }], { at: S2b, until: w('Iowa', 4) - .15, y: 320 });
scr(540, 760, (t, it) => { X.rotate(-3 * D); drawIOU(t, { lines: [{ text: 'TREE CUTTER: GUILTY', size: 56, y: -110 }, { text: 'FINE', size: 70, y: -20 }, { text: t > w('dollar') - .05 ? '$1.50' : '...', size: 150, y: 95, color: BR.red }] }); }, { at: S2b + .05, until: w('Iowa', 4) - .15, enter: 'up', sfx: 'swish' });
bstamp({ x: 790, y: 960 }, 'PAID?', { at: w('fifty') + .25, until: w('Iowa', 4) - .15, size: 70, rot: -12 });
cue(w('dollar'), 'pop');

// ---------------------------------------------------------------- 7. Iowa sends 1,200 men: old swords... and a sausage stuffer
const MARCH = [[-94.6, 41.55], [-93.6, 41.6], [-92.6, 41.5]];
zone(IOWA, { at: w('Iowa', 4) - .1, until: S3a + .1, color: IA_BLUE, alpha: .42 });
zone(MISSOURI, { at: w('Iowa', 4) - .1, until: S3a + .1, color: MO_RED, alpha: .42 });
zone(STRIP, { at: w('Iowa', 4) - .1, until: S3a + .1, color: BR.yellow, alpha: .8, lw: 4, z: 4 });
swarm(MARCH, { at: w('sent'), dur: 1.0, count: 40, spread: 40, size: 1.7, until: w('armed') - .05, seed: 3 });
[[-94.4, 41.35], [-93.6, 41.35], [-92.8, 41.3]].forEach((p, i) => path([p, [p[0], 40.78]], { at: w('sent') + .3 + i * .1, dur: .7, color: 'white', width: 9, arrow: true, until: w('armed') - .05, z: 5, smooth: false, sfx: i ? undefined : 'whoosh' }));
counter('# MEN', { at: w('twelve') - .1, until: w('armed') - .1, y: 340, size: 150, count: { from: 0, to: 1200, at: w('twelve'), dur: .9 } });
dim(w('armed') - .1, .62, S3a, .3);
hook([{ text: 'THEIR WEAPONS:', size: 110 }], { at: w('armed') - .05, until: w('and', 1) - .1, y: 320 });
scr(540, 900, (t) => { X.rotate(-24 * D); X.scale(1.1, 1.1); drawOldSword(t); }, { at: w('old') - .1, until: w('and', 1) - .1, sfx: 'swish' });
tag({ x: 540, y: 1035 }, 'OLD SWORDS', { at: w('swords') - .1, until: w('and', 1) - .1, size: 90, bg: BR.ink });
hook([{ text: 'A SAUSAGE STUFFER', size: 112, mark: true }], { at: w('a', 3) - .05, until: w('So') - .1, y: 320 });
burst({ x: 520, y: 820 }, { at: w('sausage') - .1, until: w('So') - .1, r: 560, alpha: .4 });
scr(470, 1080, (t) => { X.scale(.9, .9); drawSausageStuffer(t); }, { at: w('sausage') - .15, until: w('So') - .1, enter: 'drop', sfx: 'boing' });

// ---------------------------------------------------------------- 8. comment trigger: who was right?
dim(w('So') - .05, .6, S3a, .25);
hook([{ text: 'WHO WAS RIGHT?', size: 140, mark: true }], { at: w('So'), until: S3a - .05, y: 380 });
buttons(w('Missouri', 3) - .2, S3a - .05, { text: 'MISSOURI', at: w('Missouri', 3) - .1 }, { text: 'IOWA', at: w('Iowa', 5) - .1 });
cue(w('Missouri', 3), 'pop'); cue(w('Iowa', 5), 'pop');

// ---------------------------------------------------------------- 9. scene: Missouri troops "shoot a deer", name its halves after the governors, hold a funeral
const camp = (t) => { sky('#ffb36b', '#ffe3b0', -300, 1100); X.fillStyle = '#fff1c4'; X.beginPath(); X.arc(840, 420, 90, 0, 7); X.fill();
  X.fillStyle = '#4f7f39'; for (let i = 0; i < 9; i++) { X.beginPath(); X.moveTo(i * 140 - 60, 1000); X.lineTo(i * 140 + 10, 720 + (i % 3) * 40); X.lineTo(i * 140 + 80, 1000); X.closePath(); X.fill(); }
  X.fillStyle = '#7fb24a'; X.fillRect(-400, 1000, 1900, 1100); };
const T_SHOT = w('shot'), T_HALF = w('named') - .1, T_FUN = w('and', 2) - .05;
const soldier = { spec: { skin: '#e8b48c', hair: { c: '#6b4226', style: 'messy' }, beard: { c: '#6b4226', style: 'stubble' }, tunic: '#6f7f45', trim: '#c9a23a', belt: '#3b2414', seed: 61 },
  mood: [[0, 'angry'], [T_HALF, 'smug'], [T_FUN, 'worried']], look: [[0, [1, 0]]], itemR: [[0, 'musket'], [T_HALF, null]],
  armR: [[0, [70, 60]], [T_SHOT - .3, [100, 10]], [T_HALF, [10, 8]]], armL: [[0, [10, 6]], [T_FUN, [150, 120]]] };
stage({ at: S3a, until: S3b, enter: 'whip', exit: 'zoom', whipDir: -1,
  cam: [[S3a, [540, 960, 1.0]], [T_SHOT, [560, 940, 1.06]], [T_HALF, [540, 960, 1.0]], [T_FUN, [560, 960, 1.04]], [S3b, [560, 960, 1.1]]],
  bg: t => camp(t),
  draw: t => {
    if (t < T_HALF) { X.save(); X.translate(760, 1020); X.scale(-.85, .85); drawDeer(t, { flinch: (t - T_SHOT - .05) / .4 }); X.restore(); }
    else if (t < T_FUN) { const a = EASE.back(clamp((t - T_HALF) / .3)), sp = EASE.out(clamp((t - T_HALF) / .5)) * 60;
      X.save(); X.translate(500 - sp * .3, 820); X.scale(.85 * a, .85 * a); drawHaunch(t, { label: t > w('two') - .1 ? 'GOV. BOGGS' : '?' }); X.restore();
      X.save(); X.translate(900 + sp * .1, 820); X.scale(.85 * a, .85 * a); drawHaunch(t, { flip: true, label: t > w('governors') - .1 ? 'GOV. LUCAS' : '?' }); X.restore(); }
    else { X.save(); X.translate(680, 1030); const a = EASE.back(clamp((t - T_FUN) / .35)); X.scale(1.15 * a, 1.15 * a); drawGrave(t, { text: 'R.I.P. DEER' }); X.restore(); }
    drawActor({ ...soldier, x: 190, y: 1060, size: 560 }, t);
    if (t > T_SHOT && t < T_SHOT + .4) { const k = (t - T_SHOT) / .4; X.save(); X.translate(470, 640); X.globalAlpha = 1 - k; X.fillStyle = '#ffd23f'; X.strokeStyle = BR.ink; X.lineWidth = 8; X.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 50 : 120) * (.6 + k); X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill(); X.stroke(); X.restore(); } } });
tag({ x: 540, y: 330 }, 'MISSOURI TROOPS', { at: S3a + .05, until: T_SHOT - .05, size: 96, bg: MO_RED, z: 62 });
bstamp({ x: 540, y: 340 }, 'BANG!', { at: T_SHOT - .02, until: T_HALF - .05, size: 130, z: 62 });
hook([{ text: 'NAMED AFTER...', size: 120 }], { at: T_HALF + .05, until: w('governors') - .35, y: 330 });
hook([{ text: 'THE TWO GOVERNORS', size: 104, mark: true }], { at: w('governors') - .3, until: T_FUN - .08, y: 330 });
hook([{ text: 'A FUNERAL', size: 150, mark: true }], { at: w('funeral') - .1, until: S3b - .05, y: 330, sfx: 'hit' });
cue(T_SHOT, 'punch');

// ---------------------------------------------------------------- 10. 1849: the Supreme Court gives the strip to Iowa
zone(IOWA, { at: S3b - .05, until: w('The', 1) + .1, color: IA_BLUE, alpha: .42 });
zone(MISSOURI, { at: S3b - .05, until: w('The', 1) + .1, color: MO_RED, alpha: .42 });
zone(STRIP, { at: S3b - .05, until: w('The', 1) + .1, color: t => t < w('won') ? BR.yellow : IA_BLUE, alpha: .85, lw: 5, z: 4, flash: true });
yearTab('1849', { at: w('Years') - .05, until: w('The', 1) - .1, y: 300, size: 110 });
bstamp({ x: 540, y: 560 }, 'IOWA WINS', { at: w('won') - .05, until: w('The', 1) - .1, size: 130, color: BR.yellow });
tag({ x: 540, y: 1000 }, 'U.S. SUPREME COURT', { at: w('court') - .2, until: w('The', 1) - .1, size: 62, bg: BR.ink });

// ---------------------------------------------------------------- 11. callback: the only casualties
dim(w('The', 1) - .05, .66, LAST + 9, .3);
hook([{ text: 'CASUALTIES:', size: 140, mark: true }], { at: w('The', 1), until: LAST + .45, y: 330 });
[180, 360, 540].forEach((x, i) => scr(x, 900, (t) => { X.scale(.62, .62); drawBeeTree(t, { fall: .22, dir: -1, bees: false }); }, { at: w('Three') - .05 + i * .1, until: LAST + .45, sfx: i ? false : 'pop' }));
tag({ x: 360, y: 1000 }, '3 TREES', { at: w('trees', 2) - .05, until: LAST + .45, size: 70, bg: BR.ink });
scr(840, 900, (t) => { X.scale(-.62, .62); drawDeer(t); }, { at: w('deer', 2) - .1, until: LAST + .45, sfx: 'boing' });
tag({ x: 840, y: 1000 }, '1 DEER', { at: w('deer', 2) - .02, until: LAST + .45, size: 70, bg: BR.red });
endCard({ at: LAST + .5, text: 'MAP STORIES' });
end(LAST + 2.4);
start();
