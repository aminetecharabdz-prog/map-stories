// mograph.js: motion-graphics kit on top of Maven Map v2 + brand.js (vector, code-drawn, crisp at any size)
// clock()  analog clock that pops, ticks and can spin its hands to any time   | burst()  rotating light rays behind a hero item
// sunSweep() a noon band of light that travels west with a sun riding on it    | train()  side-view locomotive with smoke, on the map or the screen
// phone()  a phone lock screen                                                  | dots()   hundreds of tiny items popping inside a box (counts, crowds)
import { X, W, H, clamp, lerp, EASE, when, add, P } from './map.js';
import { BR } from './brand.js';
const D = Math.PI / 180, INK = '#101418';
const at = pos => Array.isArray(pos) ? P(pos[0], pos[1]) : [pos.x ?? W / 2, pos.y ?? H / 2, true];
const life = (it, t, inDur = .35, outDur = .25) => [clamp((t - it.t0) / inDur), it.t1 == null ? 0 : clamp((t - it.t1) / outDur)];
const back = EASE.back, kv = (keys, t) => { if (typeof keys === 'number') return keys; let v = keys[0][1]; for (let i = 0; i < keys.length; i++) { const [k, val] = keys[i]; const kt = when(k); if (t >= kt) { v = val; const nx = keys[i + 1]; if (nx) { const nt = when(nx[0]); if (t < nt) { const u = EASE.io(clamp((t - kt) / Math.min(.6, nt - kt))); v = lerp(val, nx[1], u); } } } } return v; };
function anton(s, x, y, px, fill, stroke = INK) { X.save(); X.font = `${px}px Brand`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; if (stroke) { X.lineWidth = px * .18; X.strokeStyle = stroke; X.strokeText(s, x, y); } X.fillStyle = fill; X.fillText(s, x, y); X.restore(); }
export function drawClockFace(r, minutes, t, o = {}) {   // minutes since midnight (float); centred at 0,0
  X.save(); X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = r * .25; X.shadowOffsetY = r * .08;
  X.fillStyle = o.ring || BR.yellow; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.restore();
  X.lineWidth = r * .06; X.strokeStyle = INK; X.beginPath(); X.arc(0, 0, r, 0, 7); X.stroke();
  const g = X.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * .86); g.addColorStop(0, '#ffffff'); g.addColorStop(1, o.face || '#e9edf2');
  X.fillStyle = g; X.beginPath(); X.arc(0, 0, r * .84, 0, 7); X.fill(); X.lineWidth = r * .035; X.stroke();
  for (let i = 0; i < 60; i++) { const big = i % 5 === 0, a = i * 6 * D; if (!big && r < 70) continue; X.lineWidth = big ? r * .045 : r * .015; X.strokeStyle = big ? INK : '#8a939e'; X.beginPath(); X.moveTo(Math.sin(a) * r * .72, -Math.cos(a) * r * .72); X.lineTo(Math.sin(a) * r * (big ? .6 : .67), -Math.cos(a) * r * (big ? .6 : .67)); X.stroke(); }
  const hA = ((minutes / 60) % 12) * 30 * D, mA = (minutes % 60) * 6 * D;
  X.lineCap = 'round'; X.strokeStyle = INK; X.lineWidth = r * .085; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(hA) * r * .38, -Math.cos(hA) * r * .38); X.stroke();
  X.lineWidth = r * .055; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(mA) * r * .6, -Math.cos(mA) * r * .6); X.stroke();
  if (o.seconds !== false && r >= 60) { const sA = Math.floor(t * 2) * 6 * D; X.strokeStyle = BR.red; X.lineWidth = r * .022; X.beginPath(); X.moveTo(-Math.sin(sA) * r * .14, Math.cos(sA) * r * .14); X.lineTo(Math.sin(sA) * r * .66, -Math.cos(sA) * r * .66); X.stroke(); }
  X.fillStyle = INK; X.beginPath(); X.arc(0, 0, r * .07, 0, 7); X.fill(); X.fillStyle = BR.red; X.beginPath(); X.arc(0, 0, r * .035, 0, 7); X.fill();
}
const hm = m => { m = ((m % 720) + 720) % 720; const h = Math.floor(m / 60) || 12, mm = Math.floor(m % 60); return `${h}:${String(mm).padStart(2, '0')}`; };
// clock(pos, {at, until, r, time: minutes | [[t, minutes], ...] | t => minutes, label, digital, ring, z, pulse:[t...]})
export function clock(pos, o = {}) {
  return add({ kind: 'clock', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 8, sfx: o.sfx ?? 'pop',
    draw(t) { const [a, b] = life(this, t); if (a <= 0 || b >= 1) return; const [x, y, f] = at(pos); if (!f) return;
      const r = o.r || 60, m = typeof o.time === 'function' ? o.time(t) : kv(o.time ?? 720, t), s = back(a) * (1 - EASE.in(b));
      X.save(); X.translate(x + (o.dx || 0), y + (o.dy || 0)); X.scale(s, s);
      for (const p of o.pulse || []) { const u = (t - when(p)) / .6; if (u > 0 && u < 1) { X.save(); X.globalAlpha = 1 - u; X.strokeStyle = o.ring || BR.yellow; X.lineWidth = r * .12 * (1 - u); X.beginPath(); X.arc(0, 0, r * (1 + u * .9), 0, 7); X.stroke(); X.restore(); } }
      drawClockFace(r, m, t, o);
      if (o.digital) { const px = Math.max(34, r * .42); X.font = `${px}px Brand`; const s2 = hm(m), w = X.measureText(s2).width + px * .6; X.fillStyle = INK; X.beginPath(); X.roundRect(-w / 2, r + px * .25, w, px * 1.15, px * .3); X.fill(); anton(s2, 0, r + px * .85, px, o.digitalC || '#fff', null); }
      if (o.label) { const px = o.labelSize || Math.max(30, r * .4); const yy = -r - px * .75; X.font = `${px}px Brand`; const w = X.measureText(o.label).width + px * .7; X.fillStyle = o.labelBg || INK; X.beginPath(); X.roundRect(-w / 2, yy - px * .6, w, px * 1.2, px * .3); X.fill(); anton(o.label, 0, yy + 2, px, '#fff', null); }
      X.restore(); } });
}
// burst(pos, {at, until, r, color, n}): rotating rays + soft glow behind a hero item
export function burst(pos, o = {}) {
  return add({ kind: 'burst', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 7, sfx: o.sfx,
    draw(t) { const [a, b] = life(this, t, .4, .3); if (a <= 0 || b >= 1) return; const [x, y] = at(pos), R = (o.r || 700) * EASE.out(a), n = o.n || 16;
      X.save(); X.translate(x, y); X.globalAlpha = (1 - b) * (o.alpha ?? .5); X.rotate(t * .35);
      const g = X.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, o.color || 'rgba(255,210,63,.9)'); g.addColorStop(1, 'rgba(255,210,63,0)'); X.fillStyle = g;
      for (let i = 0; i < n; i++) { X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, R, (i * 2) * Math.PI / n / 2 * 2, (i * 2 + 1) * Math.PI / n); X.closePath(); X.fill(); }
      X.globalAlpha = (1 - b) * .6; const g2 = X.createRadialGradient(0, 0, 0, 0, 0, R * .45); g2.addColorStop(0, 'rgba(255,240,190,.9)'); g2.addColorStop(1, 'rgba(255,240,190,0)'); X.fillStyle = g2; X.beginPath(); X.arc(0, 0, R * .45, 0, 7); X.fill();
      X.restore(); } });
}
// sunSweep({at, until, lon: [[t, lon], ...], lat}): a vertical band of noon light moving across the map, a sun riding at its top
export function sunSweep(o) {
  return add({ kind: 'sun', t0: when(o.at), t1: o.until != null ? when(o.until) : null, z: o.z ?? 2, sfx: o.sfx,
    draw(t) { const [a, b] = life(this, t, .5, .4); if (a <= 0 || b >= 1) return; const lon = kv(o.lon, t), [x] = P(lon, o.lat ?? 38), bw = o.width || 170;
      X.save(); X.globalAlpha = a * (1 - b); X.globalCompositeOperation = 'screen';
      const g = X.createLinearGradient(x - bw, 0, x + bw, 0); g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(.5, 'rgba(255,214,90,.55)'); g.addColorStop(1, 'rgba(255,200,60,0)'); X.fillStyle = g; X.fillRect(x - bw, 0, bw * 2, H);
      X.globalCompositeOperation = 'source-over'; const y = o.y ?? 360, R = 62;
      X.save(); X.translate(x, y); X.rotate(t * .8); X.fillStyle = '#ffb000'; for (let i = 0; i < 12; i++) { X.rotate(Math.PI / 6); X.beginPath(); X.moveTo(R * 1.05, -12); X.lineTo(R * 1.55, 0); X.lineTo(R * 1.05, 12); X.fill(); } X.restore();
      const sg = X.createRadialGradient(x - 18, y - 18, 6, x, y, R); sg.addColorStop(0, '#fff3b0'); sg.addColorStop(1, '#ffc21a'); X.fillStyle = sg; X.lineWidth = 8; X.strokeStyle = INK; X.beginPath(); X.arc(x, y, R, 0, 7); X.fill(); X.stroke();
      anton('NOON', x, y + R + 52, 48, BR.yellow); X.restore(); } });
}
// side-view steam locomotive (+ optional tender), base at y=0, facing right, ~520 px long at s=1
export function drawTrain(t, o = {}) {
  const c = o.color || '#1f2a37', tr = o.trim || BR.red, run = o.speed ?? 1;
  X.save(); X.lineJoin = 'round'; X.lineWidth = 9; X.strokeStyle = INK;
  const ps = (pth, fill) => { X.fillStyle = fill; X.fill(pth); X.stroke(pth); };
  const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  if (o.tender !== false) { ps(rr(-300, -170, 170, 120, 14), c); ps(rr(-310, -190, 190, 30, 10), tr); }
  ps(rr(-120, -280, 150, 230, 16), tr); ps(rr(-105, -255, 60, 70, 8), '#bfe3ff'); ps(rr(-140, -300, 190, 32, 10), c);   // cab
  ps(rr(20, -200, 230, 150, 60), c); ps(rr(60, -205, 26, 160, 6), tr); ps(rr(160, -205, 26, 160, 6), tr);                // boiler
  ps(rr(205, -300, 46, 110, 8), c); ps(rr(190, -320, 76, 30, 10), tr);                                                    // stack
  const cc = new Path2D(); cc.moveTo(250, -60); cc.lineTo(320, -10); cc.lineTo(250, -10); cc.closePath(); ps(cc, tr);       // cowcatcher
  ps(rr(240, -170, 30, 40, 8), BR.yellow);                                                                               // lamp
  for (const [wx, wr] of [[-250, 40], [-170, 40], [-60, 62], [80, 62], [190, 46]]) { X.save(); X.translate(wx, -wr); ps((() => { const p = new Path2D(); p.arc(0, 0, wr, 0, 7); return p; })(), '#3a4552'); X.rotate(t * 9 * run); X.lineWidth = 6; X.beginPath(); X.moveTo(-wr * .8, 0); X.lineTo(wr * .8, 0); X.moveTo(0, -wr * .8); X.lineTo(0, wr * .8); X.stroke(); X.fillStyle = tr; X.beginPath(); X.arc(0, 0, wr * .25, 0, 7); X.fill(); X.restore(); }
  X.lineWidth = 12; X.beginPath(); X.moveTo(-60, -62); X.lineTo(80, -62); X.stroke();
  if (o.smoke !== false) for (let i = 0; i < 6; i++) { const u = ((t * 1.6 + i / 6) % 1); X.save(); X.globalAlpha = (1 - u) * .85; X.fillStyle = '#eef1f4'; X.lineWidth = 6; X.beginPath(); X.arc(228 - u * 340 * run, -340 - u * 160, 26 + u * 60, 0, 7); X.fill(); X.stroke(); X.restore(); }
  X.restore();
}
// train(route [[t, [lon,lat] | {x,y}], ...], {at, until, size (scale), flip}) : a locomotive running along keyed points
export function train(route, o = {}) {
  return add({ kind: 'train', t0: when(o.at ?? route[0][0]), t1: o.until != null ? when(o.until) : null, z: o.z ?? 9, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .25, .25); if (a <= 0 || b >= 1) return;
      const pts = route.map(([k, p]) => [when(k), at(p)]); let x = pts[0][1][0], y = pts[0][1][1];
      for (let i = 0; i < pts.length - 1; i++) { const [t0, p0] = pts[i], [t1, p1] = pts[i + 1]; if (t >= t0) { const u = clamp((t - t0) / (t1 - t0)); x = lerp(p0[0], p1[0], o.ease === false ? u : EASE.io(u)); y = lerp(p0[1], p1[1], o.ease === false ? u : EASE.io(u)); } }
      X.save(); X.translate(x, y + Math.sin(t * 30) * 2); const s = (o.size || .5) * (1 - EASE.in(b)) * clamp(a * 3); X.scale(s * (o.flip ? -1 : 1), s); drawTrain(t, o); X.restore(); } });
}
// phone({at, until, x, y, s, time, sub}): a phone lock screen
export function phone(o = {}) {
  return add({ kind: 'phone', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 60, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .45, .3); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * back(a) * (1 - EASE.in(b));
      X.save(); X.translate(o.x ?? W / 2, (o.y ?? 860) + (1 - EASE.out(a)) * 300); X.rotate((-6 + Math.sin(t * 1.4) * 1.5) * D); X.scale(s, s);
      const w = 440, h = 900; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 60; X.shadowOffsetY = 30; X.fillStyle = '#0b0d10'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 70); X.fill(); X.shadowColor = 'transparent';
      const g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#1b3a8a'); g.addColorStop(.6, '#7b2f8f'); g.addColorStop(1, '#f08a3c'); X.fillStyle = g; X.beginPath(); X.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 56); X.fill();
      X.fillStyle = '#0b0d10'; X.beginPath(); X.roundRect(-60, -h / 2 + 34, 120, 34, 17); X.fill();
      X.save(); X.beginPath(); X.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 56); X.clip(); X.fillStyle = 'rgba(255,255,255,.85)'; X.font = '34px MapLatText'; X.textAlign = 'center'; X.fillText(o.sub || 'Sunday, November 18', 0, -250);
      { const tm = o.time || '12:00'; let px = 170; X.font = `${px}px MapLatText`; const mw = w - 110; const tw = X.measureText(tm).width; if (tw > mw) { px = Math.floor(px * mw / tw); X.font = `${px}px MapLatText`; } X.fillStyle = '#fff'; X.fillText(tm, 0, -90); }
      X.fillStyle = 'rgba(255,255,255,.2)'; X.beginPath(); X.roundRect(-170, 260, 340, 110, 30); X.fill(); X.fillStyle = '#fff'; X.font = '30px MapLatText'; X.fillText(o.note || 'Time zone set automatically', 0, 325); X.restore();
      X.restore(); } });
}
// dots({at, dur, until, n, inside: [x0,y0,x1,y1] or poly test fn(x,y), draw: 'clock'}) : n tiny clocks popping one after another
export function dots(o = {}) {
  const n = o.n || 300, h = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pts = [];
  for (let i = 0; pts.length < n && i < n * 30; i++) { const lon = lerp(o.box[0], o.box[2], h(i)), lat = lerp(o.box[1], o.box[3], h(i + 9999)); if (!o.test || o.test(lon, lat)) pts.push([lon, lat, h(i + 555)]); }
  return add({ kind: 'dots', t0: when(o.at), t1: o.until != null ? when(o.until) : null, z: o.z ?? 6, sfx: o.sfx ?? 'pop',
    draw(t) { const b = this.t1 == null ? 0 : clamp((t - this.t1) / .3); if (b >= 1) return; const dur = o.dur || 1.5;
      pts.forEach(([lo, la, r], i) => { const k = clamp((t - this.t0 - (i / pts.length) * dur) / .25); if (k <= 0) return; const [x, y, f] = P(lo, la); if (!f) return;
        X.save(); X.translate(x, y); const s = back(k) * (1 - b); X.scale(s, s); drawClockFace(o.r || 13, (r * 720 + t * 40) % 720, t, { seconds: false }); X.restore(); }); } });
}
