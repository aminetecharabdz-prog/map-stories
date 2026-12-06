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
