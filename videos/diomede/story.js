// "Diomede": Little Diomede (USA) and Big Diomede (Russia) are 2.4 miles apart but almost a day apart:
// the Date Line runs between them. Cold War "Ice Curtain"; in 1987 Lynne Cox swam across, into tomorrow,
// and Gorbachev praised her swim at the INF treaty signing.
// English, Gemini TTS Fenrir, ~36 s, TikTok 1080x1920.
import { cam, ping, pin, path, end, start, add, X, W, clamp, lerp, EASE, P, WORDS, cue, dim, flash, label, measure } from './map.js';
import { stage, sky, cloud, counter } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, sprite, drawIOU } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1];
const D = Math.PI / 180, LAST = WORDS[WORDS.length - 1][2];
const INK = BR.ink;

// ---------------------------------------------------------------- places
const LD = [-168.921, 65.728], BD = [-169.06, 65.758];          // island centres
const LDW = [-168.947, 65.736], BDE = [-169.008, 65.738];        // closest shores (measured on the sheet)
const LINE_LON = -168.977;                                       // US-Russia line / Date Line between them
const DL = [[LINE_LON, 65.665], [LINE_LON, 65.875]];                    // stays inside the graphics zone
const DL2 = [[LINE_LON, 65.70], [LINE_LON, 65.82]], DL3 = [[LINE_LON, 65.66], [LINE_LON, 65.80]];
const SWIM = [[-168.95, 65.734], [-168.965, 65.737], [-168.985, 65.742], [-169.003, 65.746]];
const MID = [(LD[0] + BD[0]) / 2, 65.745];

brandCaptions({ y: 1235, size: 92 });
bug({ until: w('The', 1), y: 1040 });

// ---------------------------------------------------------------- helpers
function buttons(t0, t1, A, B) {
  return add({ kind: 'ab', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [[A.text, 290, BR.yellow, INK, A.at], [B.text, 790, BR.red, '#fff', B.at]].forEach(([s, x, c, fc, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .04 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 800 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-190, -78, 380, 180, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = INK; X.lineWidth = 12; X.beginPath(); X.roundRect(-190, -90, 380, 180, 40); X.fill(); X.stroke();
        let px = 110; X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > 300) px = Math.floor(px * 300 / tw); X.font = px + 'px Brand';
        X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = fc; X.fillText(s, 0, 4); X.restore(); }); } });
}
function along(pts, u) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = clamp(u) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
}
function fitText(s, px, maxW) { X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > maxW) px = Math.floor(px * maxW / tw); X.font = px + 'px Brand'; return px; }


// the Date Line: a dashed red line at the real border longitude, clipped to the graphics zone
function dline(t0, t1, top, bot) {
  return add({ kind: 'dline', t0, t1, z: 3,
    draw(t) { const a = clamp((t - t0) / .7), b = clamp((t - t1) / .3); if (a <= 0 || b >= 1) return;
      const [x] = P(LINE_LON, MID[1]), y1 = lerp(top, bot, EASE.io(a)); X.save(); X.globalAlpha = 1 - b; X.lineCap = 'round';
      X.strokeStyle = 'rgba(0,0,0,.45)'; X.lineWidth = 16; X.beginPath(); X.moveTo(x, top); X.lineTo(x, y1); X.stroke();
      X.strokeStyle = BR.red; X.lineWidth = 9; X.setLineDash([26, 16]); X.lineDashOffset = -t * 40; X.beginPath(); X.moveTo(x, top); X.lineTo(x, y1); X.stroke(); X.restore(); } });
}

// tear-off calendar page (ink outline): top band with the weekday, big date-ish label
function drawCal(t, o) {
  const Wd = 380, Hd = 400, flip = o.flip ?? 1;
  X.save(); X.scale(1, Math.max(.02, flip));
  X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-Wd / 2 + 12, -Hd / 2 + 16, Wd, Hd, 28); X.fill();
  X.fillStyle = '#fffaf0'; X.strokeStyle = INK; X.lineWidth = 12; X.beginPath(); X.roundRect(-Wd / 2, -Hd / 2, Wd, Hd, 28); X.fill(); X.stroke();
  X.fillStyle = o.color; X.beginPath(); X.roundRect(-Wd / 2, -Hd / 2, Wd, 130, [28, 28, 0, 0]); X.fill(); X.stroke();
  for (const rx of [-110, 110]) { X.fillStyle = INK; X.beginPath(); X.arc(rx, -Hd / 2, 16, 0, 7); X.fill(); }
  X.textAlign = 'center'; X.textBaseline = 'middle';
  X.fillStyle = o.fc || '#fff'; fitText(o.top, 74, Wd - 60); X.fillText(o.top, 0, -Hd / 2 + 68);
  X.fillStyle = INK; fitText(o.day, 150, Wd - 50); X.fillText(o.day, 0, 50);
  X.fillStyle = o.color; fitText(o.sub, 52, Wd - 60); X.fillText(o.sub, 0, 150);
  X.restore();
}

// swimmer (head in a white cap + goggles, one arm stroking), faces left = toward Russia
function drawSwimmer(t, o = {}) {
  const ph = t * 5.2;
  X.lineJoin = 'round'; X.lineCap = 'round';
  // far arm (behind)
  const a2 = ph + Math.PI, ax2 = Math.cos(a2) * 150, ay2 = -Math.max(0, Math.sin(a2)) * 170 + 30;
  X.strokeStyle = INK; X.lineWidth = 58; X.beginPath(); X.moveTo(40, 40); X.quadraticCurveTo(ax2 * .5 + 20, ay2 - 40, ax2 - 20, ay2); X.stroke();
  X.strokeStyle = '#e8b48e'; X.lineWidth = 40; X.stroke();
  // shoulders
  X.fillStyle = '#e8b48e'; X.strokeStyle = INK; X.lineWidth = 12; X.beginPath(); X.ellipse(40, 70, 150, 60, 0, Math.PI, 0); X.fill(); X.stroke();
  // head
  X.fillStyle = '#f0c29e'; X.beginPath(); X.ellipse(-40, -20, 95, 100, 0, 0, 7); X.fill(); X.stroke();
  // cap
  X.fillStyle = '#ffffff'; X.beginPath(); X.ellipse(-30, -55, 102, 80, -.15, Math.PI * .98, Math.PI * 2.08); X.closePath(); X.fill(); X.stroke();
  X.strokeStyle = 'rgba(16,20,24,.25)'; X.lineWidth = 6; X.beginPath(); X.arc(-20, -40, 60, Math.PI * 1.15, Math.PI * 1.6); X.stroke();
  // goggles (looking left)
  X.strokeStyle = INK; X.lineWidth = 10; X.beginPath(); X.moveTo(40, -20); X.lineTo(-60, -22); X.stroke();
  X.fillStyle = '#2fa3ff'; X.lineWidth = 9; X.beginPath(); X.roundRect(-128, -44, 62, 42, 16); X.fill(); X.stroke(); X.beginPath(); X.roundRect(-64, -44, 50, 42, 16); X.fill(); X.stroke();
  X.fillStyle = 'rgba(255,255,255,.8)'; X.beginPath(); X.arc(-108, -32, 7, 0, 7); X.fill();
  // mouth: a breath every stroke
  const m = .5 + .5 * Math.sin(ph); X.fillStyle = INK; X.beginPath(); X.ellipse(-92, 40, 16, 6 + 12 * m, 0, 0, 7); X.fill();
  // near arm (front)
  const ax = Math.cos(ph) * 170 - 30, ay = -Math.max(0, Math.sin(ph)) * 190 + 40;
  X.strokeStyle = INK; X.lineWidth = 62; X.beginPath(); X.moveTo(110, 60); X.quadraticCurveTo((ax + 110) / 2, ay - 60, ax, ay); X.stroke();
  X.strokeStyle = '#f0c29e'; X.lineWidth = 44; X.stroke();
  X.fillStyle = '#f0c29e'; X.strokeStyle = INK; X.lineWidth = 10; X.beginPath(); X.arc(ax, ay, 30, 0, 7); X.fill(); X.stroke();
}

// ---------------------------------------------------------------- camera (always moving)
cam(0, { lon: MID[0] - .08, lat: MID[1] + .05, span: 1.1 });
cam(1.2, { lon: MID[0], lat: MID[1], span: .30, ease: 'io' });
cam(w('The', 1) - .1, { lon: MID[0], lat: MID[1], span: .26, ease: 'sine' });
cam(w('Little') - .1, { lon: MID[0], lat: MID[1], span: .24, ease: 'sine' });
cam(w('The', 2) - .1, { lon: LINE_LON, lat: MID[1] + .005, span: .30, ease: 'io' });
cam(w('Monday') - .1, { lon: LINE_LON, lat: MID[1], span: .27, ease: 'sine' });
cam(w('In', 1) - .1, { lon: LINE_LON, lat: MID[1] + .01, span: .36, ease: 'io' });
cam(w('Would') - .1, { lon: LINE_LON, lat: MID[1], span: .32, ease: 'sine' });
cam(w('Two', 1) - .2, { lon: (LDW[0] + BDE[0]) / 2, lat: MID[1] - .005, span: .2, ease: 'io' });
cam(w('At') - .1, { lon: (LDW[0] + BDE[0]) / 2, lat: MID[1] - .005, span: .17, ease: 'sine' });
cam(w('24', 2) - .25, { lon: MID[0], lat: MID[1] + .006, span: .30, ease: 'io' });
cam(LAST + 2.6, { lon: MID[0], lat: MID[1] + .006, span: .26, ease: 'sine' });
cue(.05, 'whoosh', { gain: -4 });

// ---------------------------------------------------------------- 1. HOOK: 2.4 miles apart, a whole day apart
hook([{ text: '2.4 MILES APART', size: 128, at: 0 }], { at: 0, until: w('The', 1) - .05, y: 330 });
hook([{ text: '1 DAY APART', size: 128, mark: true }], { at: w('almost') - .05, until: w('The', 1) - .05, y: 470, sfx: 'pop' });
measure(LDW, BDE, { at: 1.0, until: w('The', 1) - .05, color: 'yellow', text: '2.4 MI' });
ping(LD, { at: 1.1, until: w('The', 1), color: 'yellow' });
ping(BD, { at: 1.3, until: w('The', 1), color: 'red', sfx: false });

// ---------------------------------------------------------------- 2. one invisible line
dim(w('The', 1), .6, w('Little') - .1, .3);
tag({ x: 540, y: 330 }, 'ONE INVISIBLE LINE', { at: w('reason') - .1, until: w('Little') - .3, size: 96, bg: BR.ink });
dline(w('invisible') - .1, w('In', 1) - .1, 420, 1070);

// ---------------------------------------------------------------- 3. Alaska / Russia
tag({ x: 800, y: 1010 }, 'ALASKA', { at: w('Little') - .05, until: w('Monday') - .2, size: 64, bg: BR.blue });
tag({ x: 280, y: 1010 }, 'RUSSIA', { at: w('Big') - .05, until: w('Monday') - .2, size: 64, bg: BR.red });
tag({ x: 540, y: 330 }, 'LITTLE vs BIG DIOMEDE', { at: w('Little') - .05, until: w('The', 2) - .3, size: 84, bg: BR.ink });

// ---------------------------------------------------------------- 4. the Date Line runs between them
tag({ x: 540, y: 330 }, 'INTERNATIONAL DATE LINE', { at: w('The', 2) - .02, until: w('Monday') - .1, size: 80, bg: BR.red });
burst([LINE_LON, MID[1]], { at: w('right') - .1, until: w('Monday') - .1, r: 420, alpha: .3, z: 1.8 });

// ---------------------------------------------------------------- 5. Monday here, Tuesday there (Russia, to the west, is ahead)
dim(w('Monday') - .1, .5, w('In', 1) - .1, .3);
const C0 = w('Monday') - .1, C1 = w('In', 1) - .05;
sprite({ x: 790, y: 760 }, t => drawCal(t, { top: 'ALASKA', day: 'MON', sub: 'MONDAY', color: BR.blue || '#2f7fc4' }), { at: C0, until: C1, s: .95, rot: 3, sfx: 'swish' });
sprite({ x: 290, y: 760 }, t => drawCal(t, { top: 'RUSSIA', day: 'TUE', sub: 'TUESDAY', color: BR.red, flip: clamp((t - w('Tuesday') + .1) / .3) }), { at: w('already') - .05, until: C1, s: .95, rot: -3, sfx: 'pop' });
hook([{ text: '21 HOURS AHEAD', size: 112, mark: true }], { at: w('Tuesday'), until: C1, y: 330 });

// ---------------------------------------------------------------- 6. Cold War: the Ice Curtain, border shut
dim(w('In', 1) - .05, .5, w('Would') - .1, .3);
tag({ x: 540, y: 330 }, 'COLD WAR', { at: w('Cold') - .1, until: w('Ice') - .3, size: 100, bg: BR.ink });
hook([{ text: 'THE ICE CURTAIN', size: 120 }], { at: w('Ice') - .05, until: w('Would') - .1, y: 330 });
add({ kind: 'icewall', t0: w('this') - .1, t1: w('Would') - .1, z: 8,
  draw(t) { const a = clamp((t - this.t0) / .9), b = clamp((t - this.t1) / .3); if (a <= 0 || b >= 1) return;
    const [x] = P(LINE_LON, MID[1]); X.save(); X.globalAlpha = 1 - b;
    const top = 600, bot = 1070, n = 7, bh = (bot - top) / n;
    for (let i = 0; i < n; i++) { const k = clamp(a * n - (n - 1 - i)); if (k <= 0) continue; const y = bot - (i + 1) * bh, off = (i % 2) * 22 - 11;
      X.save(); X.translate(x + off, y + bh / 2 + (1 - EASE.back(k)) * 40); X.globalAlpha = (1 - b) * k;
      X.fillStyle = i % 2 ? '#dff3ff' : '#bfe6ff'; X.strokeStyle = INK; X.lineWidth = 8; X.beginPath(); X.roundRect(-110, -bh / 2 + 3, 220, bh - 6, 10); X.fill(); X.stroke();
      X.fillStyle = 'rgba(255,255,255,.8)'; X.fillRect(-88, -bh / 2 + 12, 60, 9); X.restore(); }
    X.restore(); } });
for (let i = 0; i < 3; i++) cue(lerp(w('this'), w('became'), i / 2), 'tick', { gain: -6 });
bstamp({ x: 540, y: 490 }, 'BORDER SHUT', { at: w('slammed'), until: w('Would') - .1, size: 100, rot: -4 });

// ---------------------------------------------------------------- 7. comment trigger
dim(w('Would') - .1, .55, w('Lynne') - .2, .3);
hook([{ text: 'WOULD YOU SWIM IT?', size: 116, mark: true }], { at: w('Would') - .05, until: w('In', 2) + .35, y: 330 });
buttons(w('you') - .2, w('Lynne') - .25, { text: 'YES', at: w('you') - .15 }, { text: 'NO WAY', at: w('swim') });
cue(w('you') - .1, 'pop'); cue(w('swim'), 'pop');
yearTab('1987', { at: w('1987') - .1, until: w('Lynne') - .15, y: 330, size: 120 });

// ---------------------------------------------------------------- 8. scene: Lynne Cox, no wetsuit, near-freezing water
const S0 = w('Lynne') - .2, S1 = w('Two', 1) - .2;
const sea = t => { sky('#9fb7c9', '#e9f1f6', -200, 1100); cloud(230, 330, .7, t); cloud(840, 280, .55, t);
  // Big Diomede cliffs on the horizon (left = Russia, where she is heading)
  X.fillStyle = '#6f7b84'; X.strokeStyle = INK; X.lineWidth = 9; X.beginPath(); X.moveTo(-60, 700); X.lineTo(60, 560); X.lineTo(220, 520); X.lineTo(360, 580); X.lineTo(430, 700); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#e9f1f6'; X.beginPath(); X.moveTo(150, 540); X.lineTo(220, 520); X.lineTo(290, 548); X.lineTo(230, 560); X.closePath(); X.fill();
  X.fillStyle = '#2b5f86'; X.fillRect(-400, 690, 1900, 1300); X.strokeStyle = INK; X.lineWidth = 9; X.beginPath(); X.moveTo(-400, 690); X.lineTo(1500, 690); X.stroke();
  X.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 10; i++) X.fillRect(((i * 160 - t * 60) % 1300 + 1300) % 1300 - 150, 730 + (i % 4) * 70, 100, 7);
  // floating ice
  for (const [x0, y0, s] of [[160, 860, 1], [930, 770, .7], [120, 1020, .6]]) { const x = x0 + Math.sin(t + x0) * 8; X.fillStyle = '#eef8ff'; X.beginPath(); X.moveTo(x - 70 * s, y0); X.lineTo(x - 40 * s, y0 - 22 * s); X.lineTo(x + 60 * s, y0 - 18 * s); X.lineTo(x + 80 * s, y0); X.closePath(); X.fill(); X.stroke(); } };
stage({ at: S0, until: S1, enter: 'zoom', exit: 'zoom',
  cam: [[S0, [540, 960, 1.0]], [w('No'), [560, 970, 1.05]], [w('Near-freezing'), [560, 960, 1.1]], [S1, [540, 960, 1.14]]],
  bg: sea,
  draw: t => { X.save(); X.translate(600, 880 + Math.sin(t * 2.6) * 10); X.scale(1.05, 1.05); drawSwimmer(t); X.restore();
    // water in front of the body
    X.fillStyle = '#2b5f86'; X.strokeStyle = INK; X.lineWidth = 9; X.beginPath(); X.moveTo(-400, 960);
    for (let x = -400; x <= 1500; x += 40) X.lineTo(x, 955 + Math.sin(x * .03 + t * 4) * 10); X.lineTo(1500, 2000); X.lineTo(-400, 2000); X.closePath(); X.fill();
    X.beginPath(); for (let x = -400; x <= 1500; x += 40) X[x === -400 ? 'moveTo' : 'lineTo'](x, 955 + Math.sin(x * .03 + t * 4) * 10); X.stroke();
    X.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { const u = (t * 1.4 + i / 6) % 1; X.globalAlpha = 1 - u; X.beginPath(); X.arc(780 + u * 160, 950 - u * 40 + (i % 2) * 20, 10 + u * 10, 0, 7); X.fill(); } X.globalAlpha = 1; } });
tag({ x: 540, y: 330 }, 'LYNNE COX', { at: w('Lynne') - .05, until: w('No') - .22, size: 110, bg: BR.red, z: 60 });
tag({ x: 540, y: 330 }, 'NO WETSUIT', { at: w('No'), until: w('Near-freezing') - .22, size: 110, bg: BR.ink, z: 60 });
tag({ x: 540, y: 330 }, 'NEAR-FREEZING WATER', { at: w('Near-freezing'), until: S1 - .05, size: 92, bg: BR.blue || '#2f7fc4', z: 60 });

// ---------------------------------------------------------------- 9. on the map: she swims across the line, into tomorrow
const SW0 = w('Two', 1) - .05, SW1 = w('tomorrow') - .05;
dline(SW0 - .2, w('At') - .1, 420, 1070);
path(SWIM, { at: SW0, dur: SW1 - SW0, color: 'yellow', width: 9, dash: [18, 12], until: w('At') - .1 });
add({ kind: 'swimdot', t0: SW0, t1: w('At') - .1, z: 20,
  draw(t) { const a = clamp((t - this.t0) / .3), b = clamp((t - this.t1) / .25); if (a <= 0 || b >= 1) return;
    const [x, y] = P(...along(SWIM, EASE.io(clamp((t - SW0) / (SW1 - SW0))))); X.save(); X.translate(x, y); const s = .32 * EASE.back(a) * (1 - EASE.in(b)); X.scale(-s, s); drawSwimmer(t); X.restore(); } });
counter('# HOURS', { at: SW0, until: w('in', 1) - .3, y: 330, size: 120, count: { from: 0, to: 2, at: w('hours'), dur: 1.0 } });
hook([{ text: 'INTO TOMORROW', size: 128, mark: true }], { at: w('in', 1) - .05, until: w('At') - .1, y: 330, sfx: 'pop' });
flash(w('tomorrow'), .35);
burst(SWIM[SWIM.length - 1], { at: w('tomorrow') - .05, until: w('At') - .1, r: 380, alpha: .35, z: 18 });

// ---------------------------------------------------------------- 10. nuclear treaty signing: Gorbachev praises her swim
dim(w('At') - .1, .45, w('24', 2) - .25, .3);
tag({ x: 540, y: 330 }, 'NUCLEAR TREATY', { at: w('nuclear') - .1, until: w('Gorbachev') - .3, size: 104, bg: BR.ink });
tag({ x: 540, y: 330 }, 'GORBACHEV PRAISED HER', { at: w('Gorbachev') - .05, until: w('24', 2) - .25, size: 88, bg: BR.red });
sprite({ x: 540, y: 790 }, t => drawIOU(t, { lines: [{ text: 'INF TREATY', size: 96, y: -80 }, { text: 'SIGNED', size: 120, y: 70, color: BR.red }] }), { at: w('treaty') - .1, until: w('24', 2) - .25, s: 1.55, rot: -3, sfx: 'swish' });

// ---------------------------------------------------------------- 11. callback: 2.4 miles, one day, one swimmer
path(SWIM, { at: w('24', 2) - .2, dur: .8, color: 'yellow', width: 9, dash: [18, 12], until: LAST + .45 });
dline(w('24', 2) - .2, LAST + .45, 640, 1070);
hook([{ text: '2.4 MILES', size: 116, at: w('24', 2) - .05 }], { at: w('24', 2) - .05, until: LAST + .4, y: 300 });
hook([{ text: '1 DAY', size: 116, mark: true }], { at: w('One', 1) - .05, until: LAST + .4, y: 425, sfx: 'pop' });
hook([{ text: '1 SWIMMER', size: 116 }], { at: w('One', 2) - .05, until: LAST + .4, y: 550, sfx: 'pop' });
endCard({ at: LAST + .5, text: 'MAP STORIES' });
end(LAST + 2.3);
start();
