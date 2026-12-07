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

// ================================================================ v3 kit (Northwest Angle): car, school bus, check-in shed, old parchment map
// drawCar(t, {color}) : side-view car, nose to +x, wheels on y=0, ~360 px long
export function drawCar(t, o = {}) {
  const c = o.color || BR.blue; X.save(); X.lineJoin = 'round'; X.lineWidth = 9; X.strokeStyle = INK;
  const ps = (p, f) => { X.fillStyle = f; X.fill(p); X.stroke(p); };
  const cab = new Path2D(); cab.moveTo(-120, -100); cab.lineTo(-80, -168); cab.lineTo(55, -168); cab.lineTo(110, -100); cab.closePath(); ps(cab, c);
  const win = new Path2D(); win.moveTo(-95, -106); win.lineTo(-68, -150); win.lineTo(-12, -150); win.lineTo(-12, -106); win.closePath(); ps(win, '#bfe3ff');
  const win2 = new Path2D(); win2.moveTo(2, -106); win2.lineTo(2, -150); win2.lineTo(48, -150); win2.lineTo(86, -106); win2.closePath(); ps(win2, '#bfe3ff');
  const body = new Path2D(); body.roundRect(-185, -110, 370, 78, 26); ps(body, c);
  X.fillStyle = 'rgba(255,255,255,.25)'; X.fillRect(-160, -100, 300, 12);
  const lamp = new Path2D(); lamp.roundRect(160, -96, 24, 24, 6); ps(lamp, BR.yellow);
  const tail = new Path2D(); tail.roundRect(-184, -96, 18, 22, 5); ps(tail, BR.red);
  for (const wx of [-110, 110]) { X.save(); X.translate(wx, -34); const p = new Path2D(); p.arc(0, 0, 40, 0, 7); ps(p, '#2b3138'); X.rotate(t * 14 * (o.run ?? 1)); X.lineWidth = 6; X.strokeStyle = '#c9d1d9'; X.beginPath(); X.moveTo(-26, 0); X.lineTo(26, 0); X.moveTo(0, -26); X.lineTo(0, 26); X.stroke(); X.restore(); }
  X.restore();
}
// car(pts [[lon,lat]...], {at, dur, until, size, color, badge}) : a car that drives along a route (on a white badge so it reads on any map)
export function car(pts, o = {}) {
  return add({ kind: 'car', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 9, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .25, .25); if (a <= 0 || b >= 1) return;
      const s = pts.map(p => P(p[0], p[1])); let L = 0; const cum = [0]; for (let i = 1; i < s.length; i++) { L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); cum.push(L); }
      const u = EASE.io(clamp((t - this.t0) / (o.dur || 2))), d = u * L; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
      const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), x = lerp(s[i - 1][0], s[i][0], k), y = lerp(s[i - 1][1], s[i][1], k), dir = s[i][0] >= s[i - 1][0] ? 1 : -1;
      const sc = (o.size || .3) * back(a) * (1 - EASE.in(b)); X.save(); X.translate(x, y - 6 + Math.sin(t * 28) * 1.5); X.scale(sc, sc);
      if (o.badge !== false) { X.fillStyle = '#fff'; X.strokeStyle = INK; X.lineWidth = 10; X.beginPath(); X.arc(0, -10, 175, 0, 7); X.fill(); X.stroke(); }
      X.translate(0, 70); X.scale(dir * .78, .78); drawCar(t, o); X.restore(); } });
}
// drawBus(t, {kids, check: i => 0..1}) : yellow school bus, nose to +x, wheels on y=0, ~760 px long; kids in the windows get a green tick
export function drawBus(t, o = {}) {
  X.save(); X.lineJoin = 'round'; X.lineWidth = 10; X.strokeStyle = INK; const ps = (p, f) => { X.fillStyle = f; X.fill(p); X.stroke(p); };
  const body = new Path2D(); body.roundRect(-380, -330, 640, 290, 30); ps(body, '#f5b800');
  const hood = new Path2D(); hood.roundRect(250, -200, 130, 160, 22); ps(hood, '#f5b800');
  X.fillStyle = INK; X.fillRect(-375, -150, 750, 14); X.fillRect(-375, -110, 750, 8);
  const n = o.kids ?? 5;
  for (let i = 0; i < 6; i++) { const wx = -350 + i * 98; const w = new Path2D(); w.roundRect(wx, -300, 80, 100, 10); ps(w, '#bfe3ff');
    if (i < n) { X.save(); X.beginPath(); X.roundRect(wx, -300, 80, 100, 10); X.clip(); const bob = Math.sin(t * 5 + i) * 3;
      X.fillStyle = ['#f2c29b', '#8d5a3b', '#e0a77c', '#c68a5e', '#f2c29b'][i % 5]; X.beginPath(); X.arc(wx + 40, -228 + bob, 26, 0, 7); X.fill(); X.lineWidth = 6; X.stroke();
      X.fillStyle = ['#3a2416', '#101418', '#b5651d', '#101418', '#e8b23a'][i % 5]; X.beginPath(); X.arc(wx + 40, -236 + bob, 27, Math.PI, 0); X.fill();
      X.fillStyle = INK; X.beginPath(); X.arc(wx + 32, -226 + bob, 3.5, 0, 7); X.arc(wx + 48, -226 + bob, 3.5, 0, 7); X.fill(); X.restore();
      const k = o.check ? o.check(i) : 0; if (k > 0) { X.save(); X.translate(wx + 68, -300); X.scale(back(k), back(k)); X.fillStyle = '#2fbf4f'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.arc(0, 0, 24, 0, 7); X.fill(); X.stroke(); X.strokeStyle = '#fff'; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(-11, 0); X.lineTo(-3, 9); X.lineTo(12, -9); X.stroke(); X.restore(); } } }
  const dw = new Path2D(); dw.roundRect(198, -300, 46, 160, 8); ps(dw, '#bfe3ff');
  const st = new Path2D(); st.roundRect(-395, -230, 22, 70, 6); ps(st, BR.red);
  X.font = '58px Brand'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText('SCHOOL BUS', -60, -80);
  const lamp = new Path2D(); lamp.roundRect(364, -160, 22, 26, 6); ps(lamp, BR.yellow);
  for (const wx of [-240, 230]) { X.save(); X.translate(wx, -40); const p = new Path2D(); p.arc(0, 0, 52, 0, 7); ps(p, '#2b3138'); X.rotate(t * 10 * (o.run ?? 1)); X.lineWidth = 7; X.strokeStyle = '#c9d1d9'; X.beginPath(); X.moveTo(-32, 0); X.lineTo(32, 0); X.moveTo(0, -32); X.lineTo(0, 32); X.stroke(); X.restore(); }
  X.restore();
}
// drawShed(t, {sign, call: 0..1}) : wooden check-in shed (base centre at 0,0, ~360 wide x 470 tall) with a video phone by the door
export function drawShed(t, o = {}) {
  X.save(); X.lineJoin = 'round'; X.lineWidth = 10; X.strokeStyle = INK; const ps = (p, f) => { X.fillStyle = f; X.fill(p); X.stroke(p); };
  const wall = new Path2D(); wall.rect(-180, -360, 360, 360); ps(wall, '#a8693c');
  X.save(); X.clip(wall); X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 4; for (let y = -330; y < 0; y += 40) { X.beginPath(); X.moveTo(-180, y); X.lineTo(180, y); X.stroke(); } X.restore();
  const roof = new Path2D(); roof.moveTo(-220, -350); roof.lineTo(0, -480); roof.lineTo(220, -350); roof.closePath(); ps(roof, '#5b3a29');
  const door = new Path2D(); door.roundRect(30, -250, 120, 250, 8); ps(door, '#6b4226'); X.fillStyle = BR.yellow; X.beginPath(); X.arc(130, -120, 9, 0, 7); X.fill();
  const sg = new Path2D(); sg.roundRect(-150, -340, 300, 64, 10); ps(sg, '#f3e6c4');
  { const s = o.sign || 'CHECK-IN'; let px = 44; X.font = `${px}px Brand`; const tw = X.measureText(s).width; if (tw > 260) px = Math.floor(px * 260 / tw); X.font = `${px}px Brand`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText(s, 0, -306); }
  // video phone box on the wall
  const box = new Path2D(); box.roundRect(-165, -250, 150, 190, 14); ps(box, '#59616b');
  const scr = new Path2D(); scr.roundRect(-149, -236, 118, 96, 8); ps(scr, o.call > 0 ? '#2a6fdb' : '#1b222b');
  if (o.call > 0) { X.save(); X.clip(scr); X.globalAlpha = clamp(o.call * 2); X.fillStyle = '#e0a77c'; X.beginPath(); X.arc(-90, -175, 24, 0, 7); X.fill(); X.lineWidth = 5; X.stroke();
    X.fillStyle = '#1f2a4a'; X.beginPath(); X.roundRect(-118, -212, 56, 18, 6); X.fill(); X.fillRect(-123, -197, 66, 6); X.beginPath(); X.ellipse(-90, -128, 40, 26, 0, Math.PI, 0); X.fill();
    X.fillStyle = INK; X.beginPath(); X.arc(-98, -175, 3.5, 0, 7); X.arc(-82, -175, 3.5, 0, 7); X.fill(); X.restore(); }
  for (let i = 0; i < 6; i++) { X.fillStyle = '#c9d1d9'; X.beginPath(); X.arc(-127 + (i % 3) * 37, -112 + Math.floor(i / 3) * 28, 8, 0, 7); X.fill(); }
  X.restore();
}
// oldMap({at, until, x, y, s, egg, title, stamp}) : a parchment 1700s map card: a neat egg-shaped lake with a sharp north-west tip and a dotted border
export function drawOldMap(t, o = {}) {
  const w = 700, h = 560; X.save(); X.lineJoin = 'round';
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 40; X.shadowOffsetY = 16; X.fillStyle = '#efdcb0'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 18); X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = '#6b4a2e'; X.lineWidth = 10; X.stroke(); X.lineWidth = 3; X.strokeRect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44);
  X.fillStyle = 'rgba(120,80,40,.10)'; for (let i = 0; i < 18; i++) { X.beginPath(); X.arc(-300 + (i * 137) % 600, -230 + (i * 89) % 460, 20 + (i * 7) % 30, 0, 7); X.fill(); }
  { const s = o.title || "MITCHELL'S MAP"; let px = 64; X.font = `${px}px Brand`; const tw = X.measureText(s).width; if (tw > w - 120) px = Math.floor(px * (w - 120) / tw); X.font = `${px}px Brand`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#4a2f1a'; X.fillText(s, 0, -h / 2 + 70); }
  const e = clamp(o.egg ?? 1); // the egg lake draws on
  X.save(); X.translate(30, 40); X.rotate(-.5);
  X.strokeStyle = '#2f5d8a'; X.lineWidth = 10; X.fillStyle = 'rgba(70,130,190,.55)';
  X.beginPath(); X.ellipse(0, 0, 200, 120, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e); if (e >= 1) { X.fill(); } X.stroke(); X.restore();
  // the "neat" north-west point
  const k = clamp(((o.egg ?? 1) - .85) / .15); if (k > 0) {
    X.save(); X.translate(-140, -40); X.scale(back(k), back(k)); X.fillStyle = BR.red; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.arc(0, 0, 20, 0, 7); X.fill(); X.stroke(); X.restore(); }
  X.setLineDash([18, 14]); X.strokeStyle = '#6b4a2e'; X.lineWidth = 6; X.beginPath(); X.moveTo(-300, -40); X.lineTo(-140, -40); X.moveTo(250, 200); X.quadraticCurveTo(200, 150, 150, 140); X.stroke(); X.setLineDash([]);
  X.restore();
}
export function oldMap(o = {}) {
  return add({ kind: 'oldmap', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 55, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .4, .3); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * back(a) * (1 - EASE.in(b));
      X.save(); X.translate((o.x ?? W / 2) + EASE.in(b) * (o.exitX ?? 0), (o.y ?? 820) + (1 - EASE.out(a)) * 260); X.rotate(((o.rot ?? -3) + Math.sin(t * 1.3) * 1.2) * D); X.scale(s, s);
      drawOldMap(t, { ...o, egg: typeof o.egg === 'function' ? o.egg(t) : o.egg }); X.restore(); } });
}

// ================================================================ v4 kit (California island): horse, parchment California map, royal decree, old book, cactus
const fitFont = (s, px, maxW) => { X.font = `${px}px Brand`; const tw = X.measureText(s).width; if (tw > maxW) px = Math.floor(px * maxW / tw); X.font = `${px}px Brand`; return px; };
const inkP = (p, c, lw = 10) => { X.fillStyle = c; X.fill(p); X.strokeStyle = INK; X.lineWidth = lw; X.lineJoin = 'round'; X.stroke(p); };
// drawHorse(t, {run 0..1, coat, mane}) : side-view horse facing +x, hooves on y=0, ~560 px long. Saddle top at (0,-350).
export function drawHorse(t, o = {}) {
  const run = o.run ?? 1, coat = o.coat || '#8a5a33', mane = o.mane || '#3b2414', sp = t * 11, bob = Math.abs(Math.sin(sp)) * 14 * run;
  X.save(); X.translate(0, -bob); X.lineCap = 'round'; X.lineJoin = 'round';
  const leg = (hx, hy, ph, far) => { const a = Math.sin(sp + ph) * .55 * run, b = Math.max(0, Math.sin(sp + ph + 1.2)) * .9 * run;
    X.save(); X.translate(hx, hy); X.rotate(a); X.strokeStyle = INK; X.lineWidth = 50; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 120); X.stroke(); X.strokeStyle = far ? shadeHex(coat, .78) : coat; X.lineWidth = 34; X.stroke();
    X.translate(0, 120); X.rotate(-b); X.strokeStyle = INK; X.lineWidth = 40; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 120 + bob * 0); X.stroke(); X.strokeStyle = far ? shadeHex(coat, .78) : coat; X.lineWidth = 26; X.stroke();
    X.fillStyle = INK; X.beginPath(); X.roundRect(-22, 112, 44, 26, 6); X.fill(); X.restore(); };
  leg(-140, -250, Math.PI, true); leg(130, -250, 0, true);
  // tail
  const tl = new Path2D(); tl.moveTo(-180, -300); tl.quadraticCurveTo(-300 + Math.sin(sp) * 20, -260, -270 + Math.sin(sp * .5) * 30, -120); tl.quadraticCurveTo(-240, -230, -170, -270); tl.closePath(); inkP(tl, mane, 9);
  const body = new Path2D(); body.ellipse(0, -290, 200, 92, 0, 0, Math.PI * 2); inkP(body, coat, 11);
  const neck = new Path2D(); neck.moveTo(110, -340); neck.quadraticCurveTo(200, -420, 230, -500); neck.lineTo(300, -470); neck.quadraticCurveTo(250, -360, 190, -240); neck.closePath(); inkP(neck, coat, 11);
  X.save(); X.translate(290, -470); X.rotate(.55); const hd = new Path2D(); hd.roundRect(-40, -45, 170, 90, 40); inkP(hd, coat, 11);
  X.fillStyle = INK; X.beginPath(); X.arc(10, -12, 9, 0, 7); X.fill(); X.beginPath(); X.arc(112, 10, 6, 0, 7); X.fill();
  const ear = new Path2D(); ear.moveTo(-30, -40); ear.lineTo(-10, -90); ear.lineTo(10, -40); ear.closePath(); inkP(ear, coat, 8); X.restore();
  const mn = new Path2D(); mn.moveTo(120, -350); mn.quadraticCurveTo(190, -440, 235, -520); mn.lineTo(205, -505); mn.quadraticCurveTo(150, -430, 95, -360); mn.closePath(); inkP(mn, mane, 8);
  const sd = new Path2D(); sd.roundRect(-80, -385, 150, 50, 18); inkP(sd, '#5a2f18', 9); X.fillStyle = '#c9a23a'; X.fillRect(-10, -340, 20, 70);
  leg(-150, -240, Math.PI + 1.1, false); leg(140, -240, 1.1, false);
  X.restore();
}
function shadeHex(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.round(Math.max(0, Math.min(255, v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
// drawCactus(h) : saguaro with ink outline, base at 0
export function drawCactus(h = 300) {
  const g = '#3f8f4a', p = new Path2D(); p.roundRect(-34, -h, 68, h, 34); inkP(p, g, 9);
  const a1 = new Path2D(); a1.moveTo(-30, -h * .45); a1.lineTo(-90, -h * .45); a1.quadraticCurveTo(-110, -h * .45, -110, -h * .55); a1.lineTo(-110, -h * .8); a1.arc(-88, -h * .8, 22, Math.PI, 0); a1.lineTo(-66, -h * .58); a1.lineTo(-30, -h * .58); a1.closePath(); inkP(a1, g, 9);
  const a2 = new Path2D(); a2.moveTo(30, -h * .6); a2.lineTo(80, -h * .6); a2.lineTo(80, -h * .9); a2.arc(102, -h * .9, 22, Math.PI, 0); a2.lineTo(124, -h * .52); a2.quadraticCurveTo(124, -h * .48, 100, -h * .48); a2.lineTo(30, -h * .48); a2.closePath(); inkP(a2, g, 9);
}
// drawCaliMap(t, {strait 0..1, title, label}) : parchment card (720x820) of the west coast; strait>0 cuts California off as an island
export function drawCaliMap(t, o = {}) {
  const w = 720, h = 820; X.save(); X.lineJoin = 'round';
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 40; X.shadowOffsetY = 16; X.fillStyle = '#efdcb0'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 18); X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = '#6b4a2e'; X.lineWidth = 10; X.stroke();
  // sea + land inside the frame
  X.save(); X.beginPath(); X.rect(-w / 2 + 26, -h / 2 + 110, w - 52, h - 136); X.clip();
  X.fillStyle = '#a9c7cf'; X.fillRect(-w / 2, -h / 2, w, h);
  X.strokeStyle = 'rgba(47,93,138,.25)'; X.lineWidth = 3; for (let i = 0; i < 9; i++) { X.beginPath(); X.moveTo(-340, -260 + i * 70); for (let x = -340; x < -60; x += 40) X.lineTo(x + 20, -260 + i * 70 + (x % 80 ? 8 : -8)); X.stroke(); }
  const land = new Path2D(); [[-40, -420], [400, -420], [400, 420], [300, 420], [285, 250], [262, 130], [240, 40], [222, 120], [238, 230], [246, 345], [205, 300], [160, 210], [118, 140], [60, 40], [10, -60], [-25, -180], [-45, -300]].forEach(([x, y], i) => i ? land.lineTo(x, y) : land.moveTo(x, y)); land.closePath();
  X.fillStyle = '#e3c98f'; X.fill(land); X.strokeStyle = '#6b4a2e'; X.lineWidth = 7; X.stroke(land);
  X.fillStyle = 'rgba(107,74,46,.22)'; for (let i = 0; i < 14; i++) { const x = 60 + (i * 97) % 300, y = -330 + (i * 151) % 600; X.beginPath(); X.moveTo(x - 22, y + 12); X.lineTo(x, y - 18); X.lineTo(x + 22, y + 12); X.fill(); }
  const k = clamp(o.strait ?? 0);
  if (k > 0) { const s = [[240, 40], [232, -60], [200, -170], [168, -270], [150, -420]]; const n = s.length - 1, L = k * n;
    X.beginPath(); X.moveTo(...s[0]); for (let i = 1; i <= n; i++) { if (i <= L) X.lineTo(...s[i]); else { const u = L - (i - 1); X.lineTo(lerp(s[i - 1][0], s[i][0], u), lerp(s[i - 1][1], s[i][1], u)); break; } }
    X.lineCap = 'round'; X.strokeStyle = '#6b4a2e'; X.lineWidth = 50; X.stroke(); X.strokeStyle = '#a9c7cf'; X.lineWidth = 36; X.stroke(); }
  if (o.label !== false) { X.save(); X.translate(110, -110); X.rotate(1.2); fitFont('CALIFORNIA', 46, 300); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#4a2f1a'; X.fillText('CALIFORNIA', 0, 0); X.restore(); }
  X.restore();
  X.strokeStyle = '#6b4a2e'; X.lineWidth = 3; X.strokeRect(-w / 2 + 26, -h / 2 + 110, w - 52, h - 136);
  { const s = o.title || 'OLD MAP'; fitFont(s, 66, w - 100); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#4a2f1a'; X.fillText(s, 0, -h / 2 + 58); }
  X.restore();
}
export function caliMap(o = {}) {
  return add({ kind: 'calimap', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 55, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .4, .3); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * back(a) * (1 - EASE.in(b));
      X.save(); X.translate((o.x ?? W / 2) + EASE.in(b) * (o.exitX ?? 0), (o.y ?? 860) + (1 - EASE.out(a)) * 260); X.rotate(((o.rot ?? -3) + Math.sin(t * 1.3) * 1.2) * D); X.scale(s, s);
      drawCaliMap(t, { ...o, strait: typeof o.strait === 'function' ? o.strait(t) : o.strait }); X.restore(); } });
}
// decree({at, until, lines:[...], seal: time}) : a royal parchment scroll with a crown and a red wax seal that stamps in
export function decree(o = {}) {
  return add({ kind: 'decree', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 55, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .45, .3); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * (1 - EASE.in(b)), open = EASE.out(a);
      const w = 760, h = 640 * open + 60; X.save(); X.translate(o.x ?? W / 2, o.y ?? 860); X.rotate((-2 + Math.sin(t * 1.2)) * D); X.scale(s, s);
      X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 40; X.shadowOffsetY = 14; X.fillStyle = '#f3e6c4'; X.fillRect(-w / 2 + 30, -h / 2, w - 60, h); X.shadowColor = 'transparent';
      X.strokeStyle = INK; X.lineWidth = 9; X.strokeRect(-w / 2 + 30, -h / 2, w - 60, h);
      for (const y of [-h / 2, h / 2]) { const r = new Path2D(); r.roundRect(-w / 2, y - 30, w, 60, 30); inkP(r, '#e2c98f', 9); }
      if (open > .6) { X.save(); X.globalAlpha = clamp((open - .6) / .4);
        // crown
        X.save(); X.translate(0, -h / 2 + 110); const c = new Path2D(); c.moveTo(-80, 30); c.lineTo(-90, -40); c.lineTo(-45, 0); c.lineTo(0, -55); c.lineTo(45, 0); c.lineTo(90, -40); c.lineTo(80, 30); c.closePath(); inkP(c, '#e8b23a', 8); X.restore();
        (o.lines || []).forEach((L, i) => { const px = fitFont(L.text, L.size || 70, w - 160); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = L.color || '#3a2414'; X.fillText(L.text, 0, -h / 2 + (L.y ?? 220 + i * 95)); });
        X.restore(); }
      if (o.seal != null) { const k = clamp((t - when(o.seal)) / .2); if (k > 0) { X.save(); X.translate(230, h / 2 - 110); const sc = lerp(2.2, 1, EASE.out(k)); X.scale(sc, sc); X.globalAlpha = clamp(k * 2);
        const sl = new Path2D(); for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, r = i % 2 ? 62 : 72; i ? sl.lineTo(Math.cos(an) * r, Math.sin(an) * r) : sl.moveTo(r, 0); } sl.closePath(); inkP(sl, '#b4262b', 7);
        X.fillStyle = '#7d1a1f'; X.beginPath(); X.arc(0, 0, 40, 0, 7); X.fill(); X.restore(); } }
      X.restore(); } });
}
// book({at, until, title, sub, year, x, y}) : an old leather book whose cover opens to a painted island
export function book(o = {}) {
  return add({ kind: 'book', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 55, sfx: o.sfx ?? 'whoosh',
    draw(t) { const [a, b] = life(this, t, .45, .3); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * back(a) * (1 - EASE.in(b));
      const w = 560, h = 720; X.save(); X.translate(o.x ?? W / 2, (o.y ?? 860) + (1 - EASE.out(a)) * 240); X.rotate((4 + Math.sin(t * 1.3) * 1.5) * D); X.scale(s, s);
      X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 40; X.shadowOffsetY = 16; X.fillStyle = '#efe3c6'; X.fillRect(-w / 2 + 14, -h / 2 + 14, w, h); X.shadowColor = 'transparent';
      const cv = new Path2D(); cv.roundRect(-w / 2, -h / 2, w, h, 16); inkP(cv, '#7a2a1f', 11);
      X.strokeStyle = '#e8b23a'; X.lineWidth = 6; X.strokeRect(-w / 2 + 34, -h / 2 + 34, w - 68, h - 68);
      // the painted island medallion
      X.save(); X.translate(0, 80); const md = new Path2D(); md.ellipse(0, 0, 190, 150, 0, 0, 7); inkP(md, '#7fc6d9', 8);
      const isl = new Path2D(); isl.moveTo(-110, 40); isl.quadraticCurveTo(-90, -60, -10, -70); isl.quadraticCurveTo(70, -90, 110, -20); isl.quadraticCurveTo(140, 50, 60, 70); isl.quadraticCurveTo(-40, 100, -110, 40); inkP(isl, '#e8c26a', 7);
      X.fillStyle = '#3f8f4a'; for (const [x, y] of [[-40, -20], [20, -40], [60, 10]]) { X.beginPath(); X.moveTo(x - 24, y + 14); X.lineTo(x, y - 26); X.lineTo(x + 24, y + 14); X.closePath(); X.fill(); X.strokeStyle = INK; X.lineWidth = 5; X.stroke(); }
      X.restore();
      X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#e8b23a';
      fitFont(o.title || 'A FANTASY NOVEL', 64, w - 110); X.fillText(o.title || 'A FANTASY NOVEL', 0, -h / 2 + 120);
      if (o.sub) { fitFont(o.sub, 48, w - 110); X.fillText(o.sub, 0, -h / 2 + 190); }
      if (o.year) { fitFont(o.year, 70, w - 110); X.fillText(o.year, 0, h / 2 - 90); }
      X.restore(); } });
}

// ================================================================ v5 kit (Kentucky Bend): envelope with address + postmark, surveyor's compass on a tripod
// drawEnvelope(t, {lines:[{text,size,color}], mark: 0..1 (yellow marker under the last line), post: 0..1, postText}) : centred on 0,0, 860 x 520
export function drawEnvelope(t, o = {}) {
  const w = 860, h = 520; X.save(); X.lineJoin = 'round'; X.strokeStyle = INK; X.lineWidth = 11;
  X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 22); X.fill();
  X.fillStyle = '#fbf3df'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 22); X.fill(); X.stroke();
  X.save(); X.strokeStyle = 'rgba(16,20,24,.18)'; X.lineWidth = 6; X.beginPath(); X.moveTo(-w / 2 + 14, -h / 2 + 14); X.lineTo(0, 10); X.lineTo(w / 2 - 14, -h / 2 + 14); X.stroke(); X.restore();
  // postage stamp, top right
  X.save(); X.translate(w / 2 - 105, -h / 2 + 95); X.rotate(4 * D); X.fillStyle = '#fff'; X.lineWidth = 7; X.beginPath(); X.rect(-62, -74, 124, 148); X.fill(); X.stroke();
  X.fillStyle = BR.blue; X.fillRect(-48, -60, 96, 120); X.fillStyle = '#fff'; X.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 34, a = -Math.PI / 2 + i * Math.PI / 5; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.closePath(); X.fill(); X.restore();
  // address lines, fitted to 640 px, lower half
  const lines = o.lines || []; let y = 40;
  lines.forEach((L, i) => { let px = L.size || 64; X.font = `${px}px Brand`; const tw = X.measureText(L.text).width; if (tw > 640) px = Math.floor(px * 640 / tw);
    X.font = `${px}px Brand`; const ww = X.measureText(L.text).width; const yy = y + px * .5;
    if (i === lines.length - 1 && (o.mark || 0) > 0) { X.save(); X.fillStyle = BR.yellow; X.translate(-40, yy + 4); X.rotate(-2 * D); X.fillRect(-ww / 2 - 18, -px * .58, (ww + 36) * EASE.out(o.mark), px * 1.16); X.restore(); }
    X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = L.color || INK; X.fillText(L.text, -40, yy + 6); y += px * 1.25; });
  // postmark (red ring + text), top left
  const pk = o.post || 0; if (pk > 0) { X.save(); X.translate(-200, -120); X.rotate(-10 * D); const s = lerp(1.8, 1, EASE.out(pk)); X.scale(s, s); X.globalAlpha = clamp(pk * 2) * .92;
    let px = 62; X.font = `${px}px Brand`; const tw = X.measureText(o.postText || 'TENNESSEE').width; if (tw > 330) px = Math.floor(px * 330 / tw); X.font = `${px}px Brand`;
    const bw = Math.min(330, tw) + 50; X.strokeStyle = BR.red; X.lineWidth = 9; X.strokeRect(-bw / 2, -px * .75, bw, px * 1.5); X.lineWidth = 4; X.strokeRect(-bw / 2 + 10, -px * .75 + 10, bw - 20, px * 1.5 - 20);
    X.fillStyle = BR.red; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(o.postText || 'TENNESSEE', 0, 4); X.restore(); }
  X.restore();
}
// envelope({at, until, x, y, s, lines, markAt, postAt, postText}) : pops in with a little tilt, mark/postmark keyed in time
export function envelope(o = {}) {
  return add({ kind: 'envelope', t0: when(o.at), t1: o.until != null ? when(o.until) : null, z: o.z ?? 55, sfx: o.sfx ?? 'swish',
    draw(t) { const [a, b] = life(this, t, .4, .25); if (a <= 0 || b >= 1) return; const s = (o.s || 1) * back(a) * (1 - EASE.in(b));
      X.save(); X.translate(o.x ?? 540, (o.y ?? 760) + Math.sin(t * 2.2) * 6); X.rotate((Math.sin(t * 1.7) * 1.2 - 2) * D); X.scale(s, s);
      drawEnvelope(t, { ...o, mark: o.markAt != null ? clamp((t - when(o.markAt)) / .35) : 0, post: o.postAt != null ? clamp((t - when(o.postAt)) / .22) : 0 }); X.restore(); } });
}
// drawSurveyCompass(t, {swing}) : 1800s surveyor's compass on a wooden tripod, base at y=0, ~330 px tall, sight vanes along x
export function drawSurveyCompass(t, o = {}) {
  X.save(); X.lineJoin = 'round'; X.lineCap = 'round'; X.strokeStyle = INK; const ps = (p, f) => { X.fillStyle = f; X.fill(p); X.stroke(p); };
  X.lineWidth = 9; for (const [x0, x1] of [[-95, -8], [95, 8], [0, 0]]) { const p = new Path2D(); p.moveTo(x0 - 9, 0); p.lineTo(x1 - 7, -250); p.lineTo(x1 + 7, -250); p.lineTo(x0 + 9, 0); p.closePath(); ps(p, x0 ? '#a8763f' : '#8a5f31'); }
  X.lineWidth = 8; const head = new Path2D(); head.roundRect(-40, -275, 80, 28, 8); ps(head, '#6b4a26');
  X.save(); X.translate(0, -300); const plate = new Path2D(); plate.roundRect(-120, -14, 240, 28, 10); ps(plate, '#d9a93a');
  for (const sx of [-112, 112]) { const v = new Path2D(); v.roundRect(sx - 9, -95, 18, 84, 4); ps(v, '#d9a93a'); X.fillStyle = INK; X.fillRect(sx - 2, -82, 4, 56); }
  const dial = new Path2D(); dial.ellipse(0, -12, 62, 22, 0, 0, 7); ps(dial, '#fff6da');
  const sw = Math.sin(t * 3.1) * .5 * (o.swing ?? 1); X.strokeStyle = BR.red; X.lineWidth = 6; X.beginPath(); X.moveTo(-Math.cos(sw) * 46, -12 - Math.sin(sw) * 14); X.lineTo(Math.cos(sw) * 46, -12 + Math.sin(sw) * 14); X.stroke();
  X.restore(); X.restore();
}

// ================================================================ v6 kit (Fort Ross): Russian flag, sailing ship, sea otter, wooden fort, gold nugget, price tag, IOU, coin pile
// sprite(pos, draw(t, it), {at, until, s, rot, bob, sfx, z, enter:'pop'|'up'|'drop'}) : generic hero item (screen {x,y} or map [lon,lat])
export function sprite(pos, fn, o = {}) {
  return add({ kind: 'sprite', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 20, sfx: o.sfx ?? 'pop',
    draw(t) { const [a, b] = life(this, t, o.inDur ?? .4, .25); if (a <= 0 || b >= 1) return; const [x, y, f] = at(pos); if (!f && !Array.isArray(pos)) return;
      const en = o.enter || 'pop', s = (typeof o.s === 'function' ? o.s(t) : (o.s || 1)) * (en === 'pop' ? back(a) : 1) * (1 - EASE.in(b));
      const dy = en === 'up' ? (1 - EASE.out(a)) * 300 : en === 'drop' ? -(1 - EASE.out(a)) * 500 : 0, bob = (o.bob ?? 6) * Math.sin(t * 2.4 + (o.seed || 0));
      X.save(); X.translate(x + (o.dx || 0), y + (o.dy || 0) + dy + bob); X.rotate(((o.rot ?? 0) + (o.sway ?? 1.2) * Math.sin(t * 1.4 + (o.seed || 0))) * D); X.scale(s, s);
      if (en !== 'pop') X.globalAlpha = clamp(a * 3); fn(t, this); X.restore(); } });
}
// drawFlagRU(t, {pole: px, raise 0..1, w}) : pole base at 0,0; white-blue-red flag waving at the top, facing +x
export function drawFlagRU(t, o = {}) {
  const ph = o.pole ?? 300, fw = o.w ?? 230, fh = fw * .62, r = clamp(o.raise ?? 1), top = -ph + 14 + (1 - r) * (ph - fh - 30);
  X.save(); X.lineJoin = 'round';
  const pl = new Path2D(); pl.roundRect(-9, -ph, 18, ph, 8); inkP(pl, '#8a5a33', 7);
  const kn = new Path2D(); kn.arc(0, -ph - 8, 16, 0, 7); inkP(kn, '#e8b23a', 6);
  const wv = (u, v) => [9 + u * fw, top + v * fh + Math.sin(t * 6 - u * 5) * 12 * u];
  const band = (v0, v1, c) => { const p = new Path2D(); const N = 14; for (let i = 0; i <= N; i++) { const [x, y] = wv(i / N, v0); i ? p.lineTo(x, y) : p.moveTo(x, y); } for (let i = N; i >= 0; i--) { const [x, y] = wv(i / N, v1); p.lineTo(x, y); } p.closePath(); X.fillStyle = c; X.fill(p); };
  band(0, 1 / 3, '#ffffff'); band(1 / 3, 2 / 3, '#1f5fd6'); band(2 / 3, 1, '#d52b1e');
  const ol = new Path2D(); const N = 14; for (let i = 0; i <= N; i++) { const [x, y] = wv(i / N, 0); i ? ol.lineTo(x, y) : ol.moveTo(x, y); } for (let i = N; i >= 0; i--) { const [x, y] = wv(i / N, 1); ol.lineTo(x, y); } ol.closePath();
  X.strokeStyle = INK; X.lineWidth = 8; X.stroke(ol); X.restore();
}
// drawSailShip(t, {hull}) : side-view two-masted sailing ship facing +x, waterline at y=0, ~340 px long
export function drawSailShip(t, o = {}) {
  X.save(); X.rotate(Math.sin(t * 2.2) * .05); X.lineJoin = 'round';
  const hull = new Path2D(); hull.moveTo(-170, -60); hull.lineTo(175, -60); hull.quadraticCurveTo(160, 10, 110, 22); hull.lineTo(-130, 22); hull.quadraticCurveTo(-165, 0, -170, -60); hull.closePath(); inkP(hull, o.hull || '#7a4a22', 9);
  X.fillStyle = '#e8b23a'; X.fillRect(-150, -46, 300, 9);
  for (const [mx, mh] of [[-55, 300], [70, 340]]) { const m = new Path2D(); m.roundRect(mx - 7, -60 - mh, 14, mh, 5); inkP(m, '#5a3a1c', 6); }
  const sail = (mx, y0, w, h) => { const bl = Math.sin(t * 3 + mx) * 6, p = new Path2D(); p.moveTo(mx - w / 2, y0); p.quadraticCurveTo(mx + 18 + bl, y0 + h / 2, mx - w / 2 + 6, y0 + h); p.lineTo(mx + w / 2 - 6, y0 + h); p.quadraticCurveTo(mx + w / 2 + 26 + bl, y0 + h / 2, mx + w / 2, y0); p.closePath(); inkP(p, '#fbf6e6', 7); };
  sail(-55, -340, 150, 120); sail(-55, -205, 170, 115); sail(70, -385, 150, 125); sail(70, -245, 180, 125);
  const jib = new Path2D(); jib.moveTo(80, -390); jib.lineTo(230, -70); jib.lineTo(95, -80); jib.closePath(); inkP(jib, '#fbf6e6', 7);
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(175, -60); X.lineTo(235, -70); X.stroke();
  // tiny tricolor pennant
  X.save(); X.translate(70, -400); [['#fff', 0], ['#1f5fd6', 1], ['#d52b1e', 2]].forEach(([c, i]) => { X.fillStyle = c; X.fillRect(6, -54 + i * 12, 54 + Math.sin(t * 6) * 4, 12); }); X.strokeStyle = INK; X.lineWidth = 4; X.strokeRect(6, -54, 54, 36); X.restore();
  // water + wake
  X.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { const u = (t * 1.2 + i / 5) % 1; X.globalAlpha = 1 - u; X.beginPath(); X.ellipse(-180 - u * 160, 14, 30 + u * 30, 8, 0, 0, 7); X.fill(); } X.globalAlpha = 1;
  X.restore();
}
// drawOtter(t, {gone 0..1, seed}) : a sea otter floating on its back (head left), ~170 px long, centred at 0,0
export function drawOtter(t, o = {}) {
  const sd = o.seed || 0; X.save(); X.translate(0, Math.sin(t * 3 + sd) * 5); X.rotate(Math.sin(t * 2 + sd) * .06); X.lineJoin = 'round';
  X.fillStyle = 'rgba(255,255,255,.55)'; X.beginPath(); X.ellipse(0, 34, 100, 14, 0, 0, 7); X.fill();
  const tail = new Path2D(); tail.ellipse(80, 16, 40, 14, -.3, 0, 7); inkP(tail, '#5e3b22', 6);
  const body = new Path2D(); body.ellipse(10, 6, 78, 36, 0, 0, 7); inkP(body, '#7a4e2d', 7);
  X.fillStyle = '#a7774c'; X.beginPath(); X.ellipse(8, -6, 52, 18, 0, 0, 7); X.fill();
  const head = new Path2D(); head.arc(-70, -14, 40, 0, 7); inkP(head, '#8b5a33', 7);
  const face = new Path2D(); face.ellipse(-78, -6, 28, 22, 0, 0, 7); X.fillStyle = '#e6d2b5'; X.fill(face);
  X.fillStyle = INK; X.beginPath(); X.arc(-90, -24, 5, 0, 7); X.arc(-66, -26, 5, 0, 7); X.fill(); X.beginPath(); X.ellipse(-80, -10, 8, 6, 0, 0, 7); X.fill();
  const paw = new Path2D(); paw.ellipse(-20, -30, 16, 12, 0, 0, 7); paw.ellipse(10, -30, 16, 12, 0, 0, 7); inkP(paw, '#5e3b22', 5);
  X.restore();
}
// drawFort(t, {flag 0..1, w}) : Fort Ross from the sea: log palisade, two corner blockhouses, chapel with cupola; base at y=0, ~560 px wide, ~330 tall with flag
export function drawFort(t, o = {}) {
  X.save(); X.lineJoin = 'round';
  const gr = new Path2D(); gr.roundRect(-300, -10, 600, 40, 18); inkP(gr, '#6aa84f', 7);
  // chapel behind the wall
  const ch = new Path2D(); ch.rect(-60, -230, 120, 140); inkP(ch, '#c9a27a', 7);
  const rf = new Path2D(); rf.moveTo(-75, -228); rf.lineTo(0, -290); rf.lineTo(75, -228); rf.closePath(); inkP(rf, '#7a4a22', 7);
  const cu = new Path2D(); cu.rect(-20, -330, 40, 44); inkP(cu, '#c9a27a', 6); const dm = new Path2D(); dm.arc(0, -330, 22, Math.PI, 0); dm.closePath(); inkP(dm, '#4a6b8a', 6);
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(0, -352); X.lineTo(0, -380); X.moveTo(-10, -370); X.lineTo(10, -370); X.stroke();
  // palisade
  for (let x = -240; x <= 232; x += 32) { const lg = new Path2D(); lg.moveTo(x, 0); lg.lineTo(x, -130); lg.lineTo(x + 16, -158); lg.lineTo(x + 32, -130); lg.lineTo(x + 32, 0); lg.closePath(); inkP(lg, x % 64 ? '#a8763f' : '#9a6a35', 5); }
  const gate = new Path2D(); gate.roundRect(-44, -96, 88, 96, [40, 40, 0, 0]); inkP(gate, '#5a3a1c', 6);
  // blockhouses
  for (const bx of [-250, 250]) { const b = new Path2D(); b.rect(bx - 62, -200, 124, 200); inkP(b, '#8f5f30', 7);
    X.fillStyle = INK; X.fillRect(bx - 34, -150, 22, 16); X.fillRect(bx + 12, -150, 22, 16);
    const r = new Path2D(); r.moveTo(bx - 80, -196); r.lineTo(bx, -270); r.lineTo(bx + 80, -196); r.closePath(); inkP(r, '#5a3a1c', 7); }
  if (o.flag != null) { X.save(); X.translate(250, -268); drawFlagRU(t, { pole: 120, w: 110, raise: o.flag }); X.restore(); }
  X.restore();
}
// drawNugget(t, {r}) : a shining gold nugget, centred at 0,0
export function drawNugget(t, o = {}) {
  const r = o.r || 120; X.save(); X.lineJoin = 'round';
  const p = new Path2D(); [[-1, -.2], [-.75, -.7], [-.2, -.85], [.35, -.75], [.85, -.45], [1, .1], [.7, .62], [.1, .78], [-.5, .68], [-.92, .35]].forEach(([x, y], i) => i ? p.lineTo(x * r, y * r) : p.moveTo(x * r, y * r)); p.closePath();
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 30; X.shadowOffsetY = 12; X.fillStyle = '#f2b51d'; X.fill(p); X.shadowColor = 'transparent';
  X.save(); X.clip(p); X.fillStyle = '#d48d0f'; X.beginPath(); X.ellipse(r * .45, r * .45, r * .8, r * .5, -.4, 0, 7); X.fill(); X.fillStyle = '#ffe27a'; X.beginPath(); X.ellipse(-r * .35, -r * .38, r * .38, r * .18, -.5, 0, 7); X.fill(); X.restore();
  X.strokeStyle = INK; X.lineWidth = r * .08; X.stroke(p);
  for (let i = 0; i < 4; i++) { const u = (t * .9 + i * .25) % 1, a = i * 1.7, R = r * (1.1 + .25 * i % 2), s = Math.sin(u * Math.PI); X.save(); X.translate(Math.cos(a) * R, Math.sin(a) * R * .9); X.scale(s, s); X.fillStyle = '#fff7c2'; X.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? 6 : 26; X.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } X.closePath(); X.fill(); X.restore(); }
  X.restore();
}
// drawPriceTag(t, {text}) : a paper price tag hanging from a string (hole at top), ~420x260, text fitted inside
export function drawPriceTag(t, o = {}) {
  X.save(); X.rotate(Math.sin(t * 2.6) * .08); X.lineJoin = 'round';
  X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.moveTo(0, -260); X.lineTo(0, -150); X.stroke();
  const p = new Path2D(); p.moveTo(-60, -150); p.lineTo(60, -150); p.lineTo(200, -70); p.lineTo(200, 130); p.lineTo(-200, 130); p.lineTo(-200, -70); p.closePath(); inkP(p, '#f3e6c4', 10);
  X.fillStyle = INK; X.beginPath(); X.arc(0, -112, 16, 0, 7); X.fill();
  const s = o.text || '$ ???'; fitFont(s, 130, 330); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = o.color || BR.red; X.fillText(s, 0, 30);
  X.restore();
}
// drawIOU(t, {lines:[{text,size,color}], torn}) : a paper note 600x380 with fitted lines
export function drawIOU(t, o = {}) {
  const w = 600, h = 380; X.save(); X.lineJoin = 'round';
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 30; X.shadowOffsetY = 12; X.fillStyle = '#f7f1df'; X.fillRect(-w / 2, -h / 2, w, h); X.shadowColor = 'transparent';
  X.strokeStyle = INK; X.lineWidth = 9; X.strokeRect(-w / 2, -h / 2, w, h);
  X.strokeStyle = 'rgba(31,95,214,.25)'; X.lineWidth = 3; for (let y = -h / 2 + 60; y < h / 2; y += 46) { X.beginPath(); X.moveTo(-w / 2 + 20, y); X.lineTo(w / 2 - 20, y); X.stroke(); }
  (o.lines || []).forEach(L => { fitFont(L.text, L.size || 90, w - 90); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = L.color || INK; X.fillText(L.text, 0, L.y); });
  X.restore();
}
// drawCoinPile(t, {n, grow 0..1}) : a heap of gold coins, base at y=0, ~460 wide
export function drawCoinPile(t, o = {}) {
  const n = o.n || 22, g = clamp(o.grow ?? 1); X.save(); X.lineJoin = 'round';
  const rows = [[7, 0], [6, -34], [5, -68], [4, -102], [3, -136], [2, -170]]; let k = 0;
  for (const [c, y] of rows) for (let i = 0; i < c; i++) { if (k++ / n > g) break; const x = (i - (c - 1) / 2) * 62 + ((k * 37) % 11 - 5);
    X.fillStyle = '#d48d0f'; X.beginPath(); X.ellipse(x, y + 8, 34, 14, 0, 0, 7); X.fill(); X.strokeStyle = INK; X.lineWidth = 5; X.stroke();
    X.fillStyle = '#f7c23a'; X.beginPath(); X.ellipse(x, y, 34, 14, 0, 0, 7); X.fill(); X.stroke(); X.fillStyle = '#ffe27a'; X.beginPath(); X.ellipse(x - 8, y - 3, 12, 4, 0, 0, 7); X.fill(); }
  X.restore();
}

// ---------------------------------------------------------------- Honey War kit (bee tree, honey jar, sausage stuffer, deer, haunch, jail bars, grave, old sword)
// drawBeeTree(t, {fall 0..1, dir 1|-1, bees}) : a big oak with a hive hole and bees; base at 0,0, ~520 tall; fall tips it over around the base
export function drawBeeTree(t, o = {}) {
  const f = clamp(o.fall ?? 0), dir = o.dir ?? 1; X.save(); X.lineJoin = 'round';
  const st = new Path2D(); st.roundRect(-58, -40, 116, 48, 10); inkP(st, '#c79a5b', 7);            // stump (stays)
  X.fillStyle = '#e8c48a'; X.beginPath(); X.ellipse(0, -40, 52, 12, 0, 0, 7); X.fill();
  X.rotate(dir * EASE.in(f) * 88 * D);
  const tr = new Path2D(); tr.moveTo(-50, -36); tr.lineTo(-40, -300); tr.lineTo(40, -300); tr.lineTo(50, -36); tr.closePath(); inkP(tr, '#8a5a33', 9);
  const hole = new Path2D(); hole.ellipse(4, -190, 20, 30, 0, 0, 7); inkP(hole, '#2a1a0e', 6);
  X.fillStyle = '#f2a81d'; X.beginPath(); X.ellipse(4, -168, 13, 8, 0, 0, 7); X.fill();                // honey at the lip
  const cr = new Path2D(); for (const [cx, cy, r] of [[-110, -360, 110], [0, -440, 135], [115, -360, 110], [-60, -300, 90], [70, -300, 90]]) { cr.moveTo(cx + r, cy); cr.arc(cx, cy, r, 0, 7); }
  X.fillStyle = '#3f8a3a'; X.fill(cr); X.strokeStyle = INK; X.lineWidth = 9; X.stroke(cr); X.fillStyle = '#3f8a3a'; for (const [cx, cy, r] of [[-110, -360, 104], [0, -440, 129], [115, -360, 104], [-60, -300, 84], [70, -300, 84]]) { X.beginPath(); X.arc(cx, cy, r, 0, 7); X.fill(); }
  X.fillStyle = '#5aa64a'; X.beginPath(); X.ellipse(-30, -480, 60, 26, -.3, 0, 7); X.fill();
  X.restore();
  if (o.bees !== false) for (let i = 0; i < 5; i++) { const a = t * (2 + i * .3) + i * 1.3, bx = Math.cos(a) * (60 + i * 12) + 10, by = -190 + Math.sin(a * 1.4) * 40 - f * 120;
    X.save(); X.translate(bx, by); X.fillStyle = '#ffd23f'; X.strokeStyle = INK; X.lineWidth = 3; X.beginPath(); X.ellipse(0, 0, 11, 8, 0, 0, 7); X.fill(); X.stroke();
    X.fillStyle = INK; X.fillRect(-3, -7, 4, 14); X.fillStyle = 'rgba(255,255,255,.85)'; X.beginPath(); X.ellipse(-2, -10, 6, 4, -.4, 0, 7); X.fill(); X.restore(); }
}
// drawHoneyJar(t, {label}) : a clay honey pot with dripping honey and a dipper; base at 0,0, ~360 tall
export function drawHoneyJar(t, o = {}) {
  X.save(); X.lineJoin = 'round';
  const pot = new Path2D(); pot.moveTo(-110, -250); pot.quadraticCurveTo(-190, -150, -150, -40); pot.quadraticCurveTo(-120, 0, 0, 0); pot.quadraticCurveTo(120, 0, 150, -40); pot.quadraticCurveTo(190, -150, 110, -250); pot.closePath(); inkP(pot, '#d9822b', 10);
  X.fillStyle = 'rgba(255,255,255,.25)'; X.beginPath(); X.ellipse(-90, -140, 18, 60, .2, 0, 7); X.fill();
  const rim = new Path2D(); rim.roundRect(-130, -290, 260, 50, 22); inkP(rim, '#b8661f', 9);
  const hon = new Path2D(); hon.moveTo(-120, -270); hon.lineTo(120, -270); hon.lineTo(120, -250); for (let i = 4; i >= 0; i--) { const x = -120 + i * 60, d = 30 + 26 * Math.abs(Math.sin(t * 1.5 + i)); hon.quadraticCurveTo(x + 30, -250, x + 15, -250 + d); hon.quadraticCurveTo(x, -250, x - 30 + 30, -250); } hon.closePath(); inkP(hon, '#f7b21d', 6);
  X.save(); X.translate(60, -300); X.rotate(.35); const dp = new Path2D(); dp.roundRect(-8, -160, 16, 170, 6); inkP(dp, '#8a5a33', 6); const hd = new Path2D(); hd.roundRect(-26, -10, 52, 46, 14); inkP(hd, '#c48a3a', 6); X.restore();
  if (o.label) { const lb = new Path2D(); lb.roundRect(-95, -175, 190, 90, 14); inkP(lb, '#f3e6c4', 7); fitFont(o.label, 64, 160); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText(o.label, 0, -128); }
  X.restore();
}
// drawSausageStuffer(t) : an old cast-iron crank sausage stuffer (cylinder on legs, crank on top, spout to the right); base at 0,0, ~520 wide
export function drawSausageStuffer(t, o = {}) {
  X.save(); X.lineJoin = 'round'; X.lineCap = 'round';
  for (const lx of [-120, 120]) { X.strokeStyle = INK; X.lineWidth = 34; X.beginPath(); X.moveTo(lx, -120); X.lineTo(lx * 1.25, 0); X.stroke(); X.strokeStyle = '#4b5560'; X.lineWidth = 18; X.stroke(); }
  const base = new Path2D(); base.roundRect(-170, -150, 340, 40, 12); inkP(base, '#5d6874', 9);
  const cyl = new Path2D(); cyl.roundRect(-120, -400, 240, 260, 26); inkP(cyl, '#6f7b88', 10);
  X.fillStyle = 'rgba(255,255,255,.22)'; X.fillRect(-90, -385, 26, 230);
  for (const y of [-360, -200]) { const b = new Path2D(); b.roundRect(-130, y, 260, 26, 10); inkP(b, '#4b5560', 7); }
  const sp = new Path2D(); sp.moveTo(110, -190); sp.lineTo(250, -175); sp.lineTo(250, -150); sp.lineTo(110, -155); sp.closePath(); inkP(sp, '#8994a0', 8);
  const ss = new Path2D(); ss.moveTo(250, -170); for (let i = 0; i < 4; i++) ss.quadraticCurveTo(275 + i * 40, -190 + (i % 2) * 40, 290 + i * 40, -160); ss.lineTo(290 + 3 * 40, -140); for (let i = 3; i >= 0; i--) ss.quadraticCurveTo(275 + i * 40, -130 + (i % 2) * 40, 250 + i * 40, -150); ss.closePath(); inkP(ss, '#c9574a', 7);
  const rod = new Path2D(); rod.roundRect(-12, -500, 24, 110, 6); inkP(rod, '#8994a0', 6);
  X.save(); X.translate(0, -500); X.rotate(t * 3); const cr = new Path2D(); cr.roundRect(-10, -10, 150, 20, 10); inkP(cr, '#4b5560', 6); const kn = new Path2D(); kn.roundRect(122, -40, 30, 60, 12); inkP(kn, '#8a5a33', 6); X.restore();
  X.restore();
}
// drawOldSword(t) : a long rusty sword, hilt at 0,0, blade pointing up (-y), ~430 long
export function drawOldSword(t, o = {}) {
  X.save(); X.lineJoin = 'round';
  const bl = new Path2D(); bl.moveTo(-18, -40); bl.lineTo(-14, -390); bl.lineTo(0, -430); bl.lineTo(14, -390); bl.lineTo(18, -40); bl.closePath(); inkP(bl, '#c3c8cc', 8);
  X.fillStyle = 'rgba(160,82,45,.55)'; for (const [x, y, r] of [[-4, -120, 9], [6, -210, 7], [-6, -300, 8], [4, -360, 5]]) { X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
  const gd = new Path2D(); gd.roundRect(-70, -52, 140, 22, 10); inkP(gd, '#b8862f', 7);
  const gr = new Path2D(); gr.roundRect(-13, -32, 26, 90, 8); inkP(gr, '#6b3b1d', 7); const pm = new Path2D(); pm.arc(0, 66, 18, 0, 7); inkP(pm, '#b8862f', 6);
  X.restore();
}
// drawDeer(t, {flinch 0..1}) : a cartoon deer standing, facing +x; hooves at y=0, ~420 long, antlers ~460 tall
export function drawDeer(t, o = {}) {
  const fl = clamp(o.flinch ?? 0), c = '#b5763e'; X.save(); X.lineJoin = 'round'; X.lineCap = 'round'; X.translate(0, -Math.sin(fl * Math.PI) * 40);
  const leg = (x, ph) => { const a = Math.sin(t * 2 + ph) * .04; X.save(); X.translate(x, -190); X.rotate(a); X.strokeStyle = INK; X.lineWidth = 30; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 190); X.stroke(); X.strokeStyle = c; X.lineWidth = 16; X.stroke(); X.fillStyle = INK; X.fillRect(-11, 176, 22, 16); X.restore(); };
  leg(-120, 0); leg(110, 1);
  const tl = new Path2D(); tl.ellipse(-175, -250, 24, 36, -.6, 0, 7); inkP(tl, '#f3e6c4', 6);
  const bd = new Path2D(); bd.ellipse(0, -230, 170, 75, 0, 0, 7); inkP(bd, c, 9);
  X.fillStyle = '#e9c08f'; X.beginPath(); X.ellipse(10, -195, 120, 28, 0, 0, 7); X.fill();
  const nk = new Path2D(); nk.moveTo(100, -270); nk.quadraticCurveTo(150, -340, 160, -400); nk.lineTo(220, -390); nk.quadraticCurveTo(210, -300, 165, -205); nk.closePath(); inkP(nk, c, 9);
  const hd = new Path2D(); hd.ellipse(205, -410, 62, 40, .25, 0, 7); inkP(hd, c, 8); const sn = new Path2D(); sn.ellipse(258, -392, 26, 20, .3, 0, 7); inkP(sn, '#e9c08f', 6);
  X.fillStyle = INK; X.beginPath(); X.arc(275, -398, 7, 0, 7); X.fill(); X.beginPath(); X.arc(210, -422, 9, 0, 7); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(213, -425, 3, 0, 7); X.fill();
  const er = new Path2D(); er.ellipse(160, -450, 16, 34, -.7, 0, 7); inkP(er, c, 6);
  X.strokeStyle = INK; X.lineWidth = 16; const ant = () => { X.beginPath(); X.moveTo(190, -440); X.quadraticCurveTo(170, -520, 210, -570); X.moveTo(183, -495); X.lineTo(140, -530); X.moveTo(196, -535); X.lineTo(250, -560); X.stroke(); };
  ant(); X.strokeStyle = '#e8d2a6'; X.lineWidth = 8; ant();
  leg(-90, 2); leg(140, 3);
  X.restore();
}
// drawHaunch(t, {label, flip}) : a half of a venison haunch (meat + bone) with a name card stuck in it; centred at 0,0, ~300 wide
export function drawHaunch(t, o = {}) {
  X.save(); X.lineJoin = 'round'; if (o.flip) X.scale(-1, 1);
  const bn = new Path2D(); bn.roundRect(70, -18, 120, 36, 16); bn.arc(195, -16, 20, 0, 7); bn.arc(195, 16, 20, 0, 7); inkP(bn, '#f6efe0', 7);
  const m = new Path2D(); m.moveTo(80, -40); m.quadraticCurveTo(-20, -150, -140, -90); m.quadraticCurveTo(-170, 0, -140, 90); m.quadraticCurveTo(-20, 150, 80, 40); m.closePath(); inkP(m, '#9c3b2e', 9);
  X.fillStyle = '#c4574a'; X.beginPath(); X.ellipse(-50, -30, 70, 32, -.3, 0, 7); X.fill();
  if (o.flip) X.scale(-1, 1);
  if (o.label) { X.save(); X.translate(0, -175); X.rotate((o.flip ? 5 : -5) * D); X.strokeStyle = INK; X.lineWidth = 7; X.beginPath(); X.moveTo(0, 40); X.lineTo(0, 120); X.stroke();
    const cd = new Path2D(); cd.roundRect(-150, -55, 300, 100, 16); inkP(cd, '#f3e6c4', 8); fitFont(o.label, 70, 260); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText(o.label, 0, -2); X.restore(); }
  X.restore();
}
// drawGrave(t, {text}) : a wooden cross grave with a mound and flowers; base at 0,0, ~330 tall; text fitted on the crossbar
export function drawGrave(t, o = {}) {
  X.save(); X.lineJoin = 'round';
  const md = new Path2D(); md.ellipse(0, 0, 230, 60, 0, Math.PI, 0); md.closePath(); inkP(md, '#7a5230', 8);
  const v = new Path2D(); v.roundRect(-22, -330, 44, 320, 8); inkP(v, '#a8763f', 8);
  const h = new Path2D(); h.roundRect(-150, -270, 300, 80, 10); inkP(h, '#a8763f', 8);
  fitFont(o.text || 'R.I.P.', 58, 260); X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = INK; X.fillText(o.text || 'R.I.P.', 0, -228);
  for (const [x, c] of [[-150, '#e2263b'], [-95, '#ffd23f'], [120, '#ffffff'], [165, '#e2263b']]) { X.strokeStyle = '#3f8a3a'; X.lineWidth = 6; X.beginPath(); X.moveTo(x, -10); X.lineTo(x, -70); X.stroke();
    X.fillStyle = c; X.strokeStyle = INK; X.lineWidth = 4; X.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + t; X.moveTo(x, -75); X.arc(x + Math.cos(a) * 12, -75 + Math.sin(a) * 12, 10, 0, 7); } X.fill(); X.stroke(); }
  X.restore();
}
// drawBars(t, {drop 0..1, w, h}) : jail-cell bars that slam down from above into a w x h window centred at 0,0
export function drawBars(t, o = {}) {
  const w = o.w || 600, h = o.h || 700, d = EASE.out(clamp(o.drop ?? 1)), y0 = -h / 2 - (1 - d) * h * 1.3;
  X.save(); X.beginPath(); X.rect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40); X.clip(); X.translate(0, y0 + h / 2);
  for (let i = 0; i < 6; i++) { const x = -w / 2 + 30 + i * (w - 60) / 5; X.strokeStyle = INK; X.lineWidth = 34; X.beginPath(); X.moveTo(x, -h / 2); X.lineTo(x, h / 2); X.stroke(); X.strokeStyle = '#7d8590'; X.lineWidth = 20; X.stroke(); X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 5; X.beginPath(); X.moveTo(x - 4, -h / 2); X.lineTo(x - 4, h / 2); X.stroke(); }
  for (const y of [-h / 2 + 20, h / 2 - 20]) { const b = new Path2D(); b.roundRect(-w / 2, y - 22, w, 44, 10); inkP(b, '#5d6874', 9); }
  X.restore();
}
