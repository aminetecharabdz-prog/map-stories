// "California, the island": for over a century Europe's best maps drew California as an island (Briggs 1622 -> Kino 1701 -> Spanish decree 1747; the name comes from a 1510 novel).
// English, Gemini TTS Fenrir, ~60 s, TikTok 1080x1920.
import { cam, ping, path, ships, end, start, add, X, W, clamp, lerp, EASE, P, WORDS, cue, dim, flash, icon } from './map.js';
import { stage, drawActor, sky, cloud, counter } from './toon.js';
import { BR, brandCaptions, yearTab, hook, tag, bstamp, bug, endCard } from './brand.js';
import { burst, drawHorse, drawCactus, caliMap, decree, book } from './mograph.js';

const clean = s => s.replace(/[^A-Za-z0-9-]/g, '');
const find = (s, n = 1) => { let k = 0; for (const x of WORDS) if (clean(x[0]) === s && ++k === n) return x; throw new Error('word ' + s + '#' + n); };
const w = (s, n) => find(s, n)[1], we = (s, n) => find(s, n)[2];
const D = Math.PI / 180, LAST = WORDS[WORDS.length - 1][2];

// ---------------------------------------------------------------- places
const HEAD = [-114.78, 31.8];                                   // head of the Gulf of California (Colorado River delta)
const STRAIT = [HEAD, [-115.4, 33.1], [-116.6, 34.6], [-118.3, 36.2], [-120.0, 38.1], [-121.6, 40.0], [-123.0, 41.6], [-124.6, 42.6]];
const PACIFIC = [[-124.3, 42.0], [-124.4, 40.4], [-123.8, 39.5], [-122.5, 37.8], [-121.9, 36.6], [-120.6, 34.6], [-118.4, 33.8], [-117.1, 32.5], [-116.0, 30.0], [-115.1, 27.85], [-114.2, 27.0], [-112.2, 25.0], [-109.9, 22.9]];
const GULFW = [[-109.4, 23.2], [-110.3, 24.2], [-111.3, 26.0], [-112.4, 27.8], [-113.5, 29.5], [-114.84, 31.03], HEAD];
const ISLAND = [...PACIFIC, ...GULFW, ...STRAIT.slice(1, -1)];
const ULLOA = [[-106.6, 21.6], [-108.4, 23.6], [-109.6, 25.6], [-111.0, 27.6], [-112.6, 29.4], [-114.0, 30.9], [-114.6, 31.6]];
const KINO = [[-110.55, 30.6], [-111.9, 31.4], [-113.2, 32.15], [-114.55, 32.7], [-114.8, 32.1]];
const MAIN = { lon: -118.0, lat: 32.8 }, GULF = { lon: -110.8, lat: 27.2 };

brandCaptions({ y: 1235, size: 92 });
bug({ until: w('And', 1) });

// ---------------------------------------------------------------- the myth: a sea strait that cuts California off (drawn on the real map)
// myth({at, until, draw: seconds to cut, flash, flicker})
function myth(o) {
  const t0 = o.at, t1 = o.until;
  return add({ kind: 'myth', t0, t1, z: 3, sfx: o.sfx,
    draw(t) { const a = clamp((t - t0) / .4), b = clamp((t - t1) / .45); if (a <= 0 || b >= 1) return;
      let al = a * (1 - b); if (o.flicker) al *= .55 + .45 * Math.abs(Math.sin((t - t0) * 7));
      const cut = o.draw ? EASE.io(clamp((t - t0) / o.draw)) : 1, fl = o.flash ? Math.max(0, 1 - (t - t0) / .6) : 0, pu = .5 + .5 * Math.sin(t * 5);
      X.save(); X.globalAlpha = al; X.lineJoin = 'round'; X.lineCap = 'round';
      if (cut >= .98 || !o.draw) { X.beginPath(); ISLAND.forEach((p, i) => { const [x, y] = P(...p); i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.closePath();
        X.fillStyle = fl > 0 ? `rgba(255,255,255,${.5 * fl + .2})` : `rgba(226,38,59,${.26 + .06 * pu})`; X.fill(); }
      // the strait: ink edge, sea blue, white flow dashes
      const pts = STRAIT.map(p => P(...p)), n = pts.length - 1, L = cut * n;
      const trace = () => { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= n; i++) { if (i <= L) X.lineTo(pts[i][0], pts[i][1]); else { const u = L - (i - 1); if (u > 0) X.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; } } };
      trace(); X.strokeStyle = BR.ink; X.lineWidth = 34; X.stroke(); X.strokeStyle = '#2f8fd8'; X.lineWidth = 24; X.stroke();
      X.setLineDash([18, 16]); X.lineDashOffset = -t * 50; X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 5; trace(); X.stroke(); X.setLineDash([]);
      X.restore(); } });
}
// two answer buttons (comment trigger)
function buttons(t0, t1, A, B) {
  return add({ kind: 'ab', t0, t1, z: 62,
    draw(t) { const b = clamp((t - t1) / .25); if (t < t0 || b >= 1) return;
      [[A.text, 290, BR.yellow, BR.ink, A.at], [B.text, 790, BR.red, '#fff', B.at]].forEach(([s, x, c, fc, ta], i) => { const a = clamp((t - ta + .05) / .3); if (a <= 0) return;
        const bob = Math.sin(t * 6 + i * 2) * 8, sc = EASE.back(a) * (1 - EASE.in(b)) * (1 + .04 * Math.sin(t * 9 + i));
        X.save(); X.translate(x, 760 + bob); X.rotate((i ? 4 : -4) * D); X.scale(sc, sc);
        X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-190, -78, 380, 180, 40); X.fill();
        X.fillStyle = c; X.strokeStyle = BR.ink; X.lineWidth = 12; X.beginPath(); X.roundRect(-190, -90, 380, 180, 40); X.fill(); X.stroke();
        let px = 110; X.font = px + 'px Brand'; const tw = X.measureText(s).width; if (tw > 320) px = Math.floor(px * 320 / tw); X.font = px + 'px Brand';
        X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = fc; X.fillText(s, 0, 4); X.restore(); }); } });
}

// ---------------------------------------------------------------- camera
cam(0, { ...MAIN, span: 17.5 });
cam(w('And', 1) - .2, { ...MAIN, span: 16, ease: 'sine' });
cam(w('In', 1), { ...GULF, span: 11, ease: 'io' });
cam(w('Gulf') - .1, { lon: -113.4, lat: 30.0, span: 7.5, ease: 'io' });
cam(w('The', 1) - .2, { lon: -113.6, lat: 30.4, span: 7, ease: 'sine' });
cam(w('And', 2) - .3, { ...MAIN, span: 18, ease: 'io' });
cam(w('So', 1) - .2, { ...MAIN, span: 16.5, ease: 'sine' });
cam(w('Because') - .1, { ...MAIN, span: 16, ease: 'sine' });
cam(w('In', 2) - .1, { lon: -112.8, lat: 31.4, span: 8, ease: 'io' });
cam(w('connected') - .2, { lon: -113.6, lat: 32.0, span: 10, ease: 'io' });
cam(w('In', 3) - .2, { ...MAIN, span: 16, ease: 'io' });
cam(w('But') - .2, { ...MAIN, span: 14.5, ease: 'sine' });
cam(w('So', 2) - .2, { ...MAIN, span: 17, ease: 'io' });
cam(LAST + 2.6, { ...MAIN, span: 15.5, ease: 'sine' });

// ---------------------------------------------------------------- 1. HOOK: California cut off by a strait, from frame 0
myth({ at: 0, until: w('And', 1) + .1 });
hook([{ text: 'CALIFORNIA', size: 150, at: 0 }, { text: 'AN ISLAND?!', size: 150, mark: true, at: .35 }], { at: 0, until: w('And', 1) - .05, y: 300 });
tag([-122.2, 37.2], 'ISLAND', { at: w('island', 1) - .1, until: w('And', 1), size: 64, bg: BR.red, rot: -6 });
ping(HEAD, { at: .2, until: w('And', 1), color: 'yellow' });
yearTab('1622 - 1747', { at: w('hundred'), until: w('And', 1) - .05, y: 560, size: 90 });

// ---------------------------------------------------------------- 2. the crazy part: they already had it right
dim(w('And', 1), .55, w('In', 1) - .1, .3);
caliMap({ at: w('crazy') - .1, until: w('In', 1) - .15, y: 860, s: .8, strait: 0, title: 'THE TRUTH' });
bstamp({ x: 560, y: 880 }, 'ALREADY RIGHT', { at: w('right'), until: w('In', 1) - .15, size: 110, color: '#1e9e45', z: 60 });

// ---------------------------------------------------------------- 3. 1539: Ulloa sails to the top of the Gulf. Dead end.
yearTab('1539', { at: w('1539'), until: w('The', 1) - .1, size: 130 });
path(ULLOA, { at: w('Francisco') - .1, dur: 2.0, color: 'yellow', width: 8, dash: [20, 12], flow: 45, arrow: true, until: w('The', 1) });
ships(ULLOA, { at: w('Francisco'), count: 1, speed: .4, size: 1.1, until: w('Dead') + .3 });
tag({ x: 540, y: 470 }, 'FRANCISCO DE ULLOA', { at: w('Ulloa'), until: w('Dead') - .05, size: 64, bg: BR.ink });
tag([-111.2, 29.0], 'GULF OF CALIFORNIA', { at: w('Gulf') - .15, until: w('Dead') - .05, size: 46, bg: BR.blue });
ping(HEAD, { at: w('Gulf'), until: w('The', 1), color: 'red' });
icon([-114.7, 32.25], 'x', { at: w('Dead'), until: w('The', 1), size: 1.3, sfx: 'hit' });
bstamp({ x: 540, y: 470 }, 'DEAD END', { at: w('Dead') + .05, until: w('Solid') + .05, size: 130, z: 30 });
tag({ x: 540, y: 470 }, 'SOLID LAND', { at: w('Solid'), until: w('The', 1) - .05, size: 96, bg: BR.yellow, color: BR.ink, z: 30 });

// ---------------------------------------------------------------- 4. the early maps: a peninsula. Correct.
dim(w('The', 1) - .1, .55, w('And', 2) - .1, .3);
caliMap({ at: w('The', 1) - .1, until: w('And', 2) - .2, y: 860, s: .8, title: 'EARLY MAPS', strait: t => clamp((t - w('printed')) / 1.1) });
tag({ x: 540, y: 330 }, 'PENINSULA', { at: w('peninsula'), until: w('Then') - .05, size: 90, bg: BR.blue, z: 60 });
bstamp({ x: 560, y: 940 }, 'CORRECT', { at: w('Correct'), until: w('Then') - .05, size: 130, color: '#1e9e45', z: 60 });
// ---------------------------------------------------------------- 5. 1622: Henry Briggs cuts it off ("a goodly island")
yearTab('1622', { at: w('1622'), until: w('And', 2) - .1, size: 130 });
tag({ x: 540, y: 470 }, 'HENRY BRIGGS', { at: w('Briggs') - .05, until: w('goodly') - .05, size: 70, bg: BR.ink, z: 60 });
tag({ x: 540, y: 470 }, '"A GOODLY ISLAND"', { at: w('goodly'), until: w('And', 2) - .2, size: 70, bg: BR.red, z: 60 });
cue(w('printed') + .1, 'swish');

// ---------------------------------------------------------------- 6. everybody copied him: the strait spreads onto the real map
myth({ at: w('And', 2), until: w('connected') + .1, draw: 1.1, flash: false, sfx: 'whoosh' });
[['ENGLISH', 300, 330, 'English'], ['DUTCH', 780, 330, 'Dutch'], ['FRENCH', 300, 470, 'French'], ['JAPANESE', 780, 470, 'Japanese']].forEach(([s, x, y, k], i) =>
  tag({ x, y }, s, { at: w(k) - .05, until: w('Stanford') - .1, size: 76, bg: [BR.blue, '#e07a1f', BR.red, BR.ink][i], rot: i % 2 ? 3 : -3, z: 30 }));
counter('#+', { at: w('Stanford') - .05, until: w('So', 1) - .1, y: 380, size: 190, count: { from: 0, to: 1000, at: w('Stanford'), dur: 1.2 } });
tag({ x: 540, y: 560 }, 'ISLAND MAPS AT STANFORD', { at: w('alone'), until: w('So', 1) - .1, size: 64, bg: BR.ink, z: 30 });

// ---------------------------------------------------------------- 7. comment trigger: the famous map or the guy on a horse?
dim(w('So', 1), .5, w('Because') - .05, .25);
hook([{ text: 'WHO WOULD', size: 130, at: w('So', 1) }, { text: 'YOU TRUST?', size: 130, mark: true, at: w('trust') - .1 }], { at: w('So', 1), until: w('Because') - .1, y: 330 });
buttons(w('famous') - .2, w('Because') - .1, { text: 'THE MAP', at: w('famous') - .1 }, { text: 'THE RIDER', at: w('horse') - .1 });
cue(w('famous'), 'pop'); cue(w('horse'), 'pop');

// ---------------------------------------------------------------- 8. scene: Eusebio Kino rides out to check (50+ journeys)
const S0 = w('Because') - .05, S1 = w('In', 2) - .05;
const kino = { spec: { skin: '#e9b98f', hair: { c: '#3b2414', style: 'short' }, robe: { c: '#25262d', trim: '#25262d' }, belt: false, seed: 31 }, size: 400,
  mood: [[0, 'neutral'], [w('check'), 'smug'], [w('More'), 'happy']], look: [[0, [1, 0]]],
  armL: [[0, [40, 30]]], armR: [[0, [40, 30]], [w('check'), [120, 20]], [w('More'), [45, 30]]] };
const desert = t => { sky('#ffb35c', '#ffe6b0', -300, 1100);
  X.fillStyle = '#ffeb9c'; X.beginPath(); X.arc(820, 420, 110, 0, 7); X.fill();
  cloud(220, 300, .7, t);
  const par = (sp, k) => ((-t * sp + k) % 1700 + 1700) % 1700 - 300;
  X.fillStyle = '#c96a3c'; X.strokeStyle = BR.ink; X.lineWidth = 10; X.lineJoin = 'round';
  for (const k of [0, 850]) { const x = par(60, k); X.beginPath(); X.moveTo(x - 300, 1050); X.lineTo(x - 220, 820); X.lineTo(x + 120, 800); X.lineTo(x + 200, 1050); X.closePath(); X.fill(); X.stroke(); }
  X.fillStyle = '#e8b36a'; X.fillRect(-400, 1040, 1900, 900); X.fillStyle = '#d49a52'; X.fillRect(-400, 1040, 1900, 26);
  for (const k of [100, 700, 1250]) { X.save(); X.translate(par(420, k), 1180); X.scale(.9, .9); drawCactus(330); X.restore(); }
  X.fillStyle = 'rgba(120,70,30,.25)'; for (let i = 0; i < 14; i++) { X.beginPath(); X.ellipse(par(420, i * 130), 1110 + (i % 4) * 30, 18, 6, 0, 0, 7); X.fill(); } };
stage({ at: S0, until: S1, enter: 'zoom', exit: 'zoom',
  cam: [[S0, [540, 960, 1.0]], [w('Kino'), [560, 1000, 1.12]], [w('More'), [540, 980, 1.05]], [S1, [540, 960, 1.15]]],
  bg: desert,
  draw: t => { const bx = 470 + Math.sin(t * 1.3) * 20; X.fillStyle = 'rgba(0,0,0,.2)'; X.beginPath(); X.ellipse(bx, 1205, 260, 26, 0, 0, 7); X.fill();
    // dust puffs behind the hooves
    for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i / 6) % 1; X.fillStyle = `rgba(235,205,150,${.6 * (1 - u)})`; X.beginPath(); X.arc(bx - 230 - u * 260, 1185 - u * 50, 20 + u * 40, 0, 7); X.fill(); }
    const bob = Math.abs(Math.sin(t * 11)) * 14;
    drawActor({ ...kino, x: bx - 10, y: 1200 - 370 + 105 - bob }, t);
    X.save(); X.translate(bx, 1200); X.scale(.78, .78); drawHorse(t, { run: 1, coat: '#8a5a33' }); X.restore(); } });
tag({ x: 540, y: 330 }, 'EUSEBIO KINO', { at: w('Eusebio'), until: w('More') - .05, size: 92, bg: BR.ink, z: 60 });
tag({ x: 540, y: 455 }, 'JESUIT PRIEST', { at: w('Jesuit') + .1, until: w('More') - .05, size: 60, bg: BR.yellow, color: BR.ink, z: 60, sfx: false });
counter('#+ RIDES', { at: w('More') - .05, until: S1 - .1, y: 380, size: 150, count: { from: 1, to: 50, at: w('More'), dur: 1.0 } });
for (let i = 0; i < 4; i++) cue(S0 + .5 + i * .45, 'tick', { gain: -4 });

// ---------------------------------------------------------------- 9. 1701: the Gulf just stops. California was connected.
yearTab('1701', { at: w('1701'), until: w('In', 3) - .2, size: 130 });
path(KINO, { at: w('In', 2), dur: 1.6, color: 'yellow', width: 9, dash: [20, 12], flow: 45, arrow: true, until: w('In', 3) - .1 });
ping(HEAD, { at: w('stops') - .1, until: w('In', 3) - .1, color: 'red', sfx: 'pop' });
bstamp({ x: 540, y: 540 }, 'THE GULF STOPS', { at: w('stops'), until: w('connected') - .05, size: 100, z: 30 });
flash(w('connected'), .45); cue(w('connected'), 'hit');
bstamp({ x: 540, y: 540 }, 'CONNECTED', { at: w('connected'), until: w('In', 3) - .2, size: 130, color: '#1e9e45', z: 30 });

// ---------------------------------------------------------------- 10. 1747: the King of Spain's decree
dim(w('In', 3) - .1, .6, w('And', 3) - .05, .3);
yearTab('1747', { at: w('1747'), until: w('And', 3) - .1, size: 130 });
decree({ at: w('King') - .2, until: w('And', 3) - .15, y: 850, s: .88, seal: w('not'), lines: [{ text: 'BY ORDER OF THE KING', size: 64, y: 215 }, { text: 'CALIFORNIA IS', size: 110, y: 340 }, { text: 'NOT AN ISLAND', size: 110, y: 470, color: BR.red }] });
cue(w('not'), 'stamp');

// ---------------------------------------------------------------- 11. a few maps still ignored him
myth({ at: w('And', 3), until: w('But') + .1, flicker: true, flash: true, sfx: 'whoosh' });
bstamp({ x: 540, y: 420 }, 'IGNORED', { at: w('ignored'), until: w('But') - .05, size: 140, z: 30 });

// ---------------------------------------------------------------- 12. the twist: the name came from a 1510 fantasy novel about an island
hook([{ text: 'THE TWIST', size: 150, mark: true }], { at: w('But'), until: w('The', 3) - .05, y: 380, sfx: 'hit' });
burst({ x: 540, y: 400 }, { at: w('But'), until: w('The', 3) - .05, r: 520, alpha: .35, z: 40 });
dim(w('The', 3) - .1, .6, w('So', 2) - .05, .3);
book({ at: w('The', 3) - .1, until: w('So', 2) - .15, y: 860, s: .85, title: 'LAS SERGAS', sub: 'DE ESPLANDIAN', year: '' });
yearTab('1510', { at: w('1510'), until: w('So', 2) - .1, y: 330, size: 120 });
tag({ x: 540, y: 470 }, 'A MAGICAL ISLAND', { at: w('magical'), until: w('So', 2) - .15, size: 76, bg: BR.red, z: 60 });
tag({ x: 540, y: 470 }, 'FANTASY NOVEL', { at: w('fantasy'), until: w('magical') - .05, size: 70, bg: BR.ink, z: 60 });

// ---------------------------------------------------------------- 13. callback: an island before anyone ever saw it
myth({ at: w('So', 2), until: LAST + 9, flash: true, sfx: 'pop' });
hook([{ text: 'AN ISLAND', size: 150, at: w('island', 5) - .1 }, { text: 'FIRST', size: 170, mark: true, at: w('before') }], { at: w('island', 5) - .1, until: LAST + .4, y: 330 });
endCard({ at: LAST + .5, text: 'MAP STORIES' });
end(LAST + 2.4);
start();
