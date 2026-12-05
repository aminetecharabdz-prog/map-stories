// brand.js: the channel's own look on top of Maven Map v2 (TikTok-first).
// - Anton display type everywhere the viewer reads (captions, years, hook, tags), not the serif/clean look of other map channels
// - captions in the TikTok safe zone (y ~ 1180, clear of the description/username band and the right-hand buttons)
// - the active word sits on a tilted yellow "marker" block; years drop in as yellow file tabs; a red "MAP CHECK" stamp style
// - a small compass bug (top-left, under the TikTok tabs) and a quick end card
import { X, W, H, clamp, lerp, EASE, WORDS, when, add, POST, P } from './map.js';

export const BR = { yellow: '#ffd23f', ink: '#101418', red: '#e2263b', blue: '#1f5fd6', paper: '#f3e6c4', white: '#ffffff' };
const D = Math.PI / 180;
const at = pos => Array.isArray(pos) ? P(pos[0], pos[1]) : [pos.x ?? W / 2, pos.y ?? H / 2, true];
const font = px => `${px}px Brand`;
function txt(s, x, y, px, fill, o = {}) {
  X.save(); X.font = font(px); X.textAlign = o.align || 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  if (o.shadow !== false) { X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = o.blur ?? 18; X.shadowOffsetY = 6; }
  if (o.stroke !== false) { X.lineWidth = o.lw ?? px * .16; X.strokeStyle = o.strokeC || BR.ink; X.strokeText(s, x, y); X.shadowColor = 'transparent'; }
  X.fillStyle = fill; X.fillText(s, x, y); X.restore();
}
function block(x, y, w, h, c, rot = 0) { X.save(); X.translate(x, y); X.rotate(rot * D); X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.roundRect(-w / 2 + 6, -h / 2 + 9, w, h, 14); X.fill(); X.fillStyle = c; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 14); X.fill(); X.restore(); }

// ---------------------------------------------------------------- captions (word-timed, 1-3 words, active word on the yellow marker)
export function brandCaptions(o = {}) {
  const C = { y: 1180, size: 96, max: 3, ...o }, G = []; let g = [];
  WORDS.forEach((w, i) => { g.push(w); const endG = /[.!?,:]$/.test(w[0]) || g.length >= C.max || (WORDS[i + 1] && WORDS[i + 1][1] - w[2] > .3); if (endG) { G.push(g); g = []; } });
  if (g.length) G.push(g);
  POST.push(t => {
    if (o.hide && o.hide.some(([a, b]) => t >= when(a) && t < when(b))) return;
    const gi = G.findIndex((g, i) => t >= g[0][1] - .04 && (i === G.length - 1 ? t < g[g.length - 1][2] + .5 : t < G[i + 1][0][1] - .04)); if (gi < 0) return;
    const gr = G[gi], a = clamp((t - gr[0][1] + .04) / .14), sc = lerp(.82, 1, EASE.back(a));
    const ws = gr.map(w => w[0].replace(/[.,:;!?]+$/, '').toUpperCase()); X.save(); X.font = font(C.size);
    const sp = C.size * .26, wd = ws.map(w => X.measureText(w).width), tot = wd.reduce((s, v) => s + v, 0) + sp * (ws.length - 1);
    const k = Math.min(1, (W - 120) / tot); X.translate(W / 2, C.y); X.scale(sc * k, sc * k); X.globalAlpha = clamp(a * 2.5);
    let x = -tot / 2;
    ws.forEach((w, i) => {
      const cur = t >= gr[i][1] - .03 && (t < gr[i][2] + .02 || i === ws.length - 1);
      const cx = x + wd[i] / 2;
      if (cur) { const pk = clamp((t - gr[i][1] + .03) / .1); block(cx, 4, wd[i] + 34, C.size * 1.12, BR.yellow, -3 * EASE.back(pk)); txt(w, cx, 6, C.size, BR.ink, { stroke: false, shadow: false }); }
      else txt(w, cx, 6, C.size, BR.white, { lw: C.size * .17 });
      x += wd[i] + sp;
    });
    X.restore();
  });
}

// ---------------------------------------------------------------- year tab: a yellow file tab that drops from the top and stays pinned
export function yearTab(text, o = {}) {
  return add({ kind: 'year', t0: when(o.at), t1: o.until != null ? when(o.until) : null, z: o.z ?? 60, sfx: o.sfx ?? 'slam',
    draw(t) { const a = clamp((t - this.t0) / .38), out = this.t1 == null ? 0 : clamp((t - this.t1) / .25); if (a <= 0 || out >= 1) return;
      const y = (o.y ?? 330) - (1 - EASE.back(a)) * 260 - EASE.in(out) * 300, px = o.size || 132; X.save(); X.font = font(px); const w = X.measureText(text).width + 90; X.restore();
      X.save(); X.translate(W / 2, y); X.rotate((o.rot ?? -2) * D); X.globalAlpha = clamp(a * 3);
      block(0, 0, w, px * 1.18, BR.yellow); X.fillStyle = BR.ink; X.fillRect(-w / 2 + 22, -px * .38, 10, px * .76);   // the tab's spine
      txt(text, 12, 8, px, BR.ink, { stroke: false, shadow: false }); X.restore(); } });
}

// ---------------------------------------------------------------- hook headline: big stacked words, one on the marker
export function hook(lines, o = {}) {
  return add({ kind: 'hook', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 60, sfx: o.sfx,
    draw(t) { const out = this.t1 == null ? 0 : clamp((t - this.t1) / .22); if (out >= 1) return;
      lines.forEach((L, i) => { const la = clamp((t - when(L.at ?? this.t0)) / .3); if (la <= 0) return; const px = L.size || 150, y = (o.y ?? 360) + i * px * 1.05;
        X.save(); X.translate(W / 2, y); const s = lerp(1.9, 1, EASE.out(la)) * (1 - EASE.in(out) * .3); X.scale(s, s); X.globalAlpha = clamp(la * 3) * (1 - out);
        if (L.mark) { X.font = font(px); const w = X.measureText(L.text).width + 50; block(0, 4, w, px * 1.12, L.mark === true ? BR.yellow : L.mark, -3); txt(L.text, 0, 8, px, BR.ink, { stroke: false, shadow: false }); }
        else txt(L.text, 0, 8, px, L.color || BR.white);
        X.restore(); }); } });
}

// ---------------------------------------------------------------- tag on the map: Anton text on a coloured block, pops in, shrinks out
export function tag(pos, text, o = {}) {
  return add({ kind: 'tag', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 9, sfx: o.sfx ?? 'pop',
    draw(t) { const a = clamp((t - this.t0) / .3), out = this.t1 == null ? 0 : clamp((t - this.t1) / .22); if (a <= 0 || out >= 1) return;
      const [x, y, f] = at(pos); if (!f) return; const px = o.size || 64; X.save(); X.font = font(px); const w = X.measureText(text).width + 44; X.restore();
      X.save(); X.translate(x + (o.dx || 0), y + (o.dy || 0)); const s = EASE.back(a) * (1 - EASE.in(out)); X.scale(s, s);
      block(0, 0, w, px * 1.2, o.bg || BR.ink, o.rot ?? -2); txt(text, 0, 5, px, o.color || BR.white, { stroke: false, shadow: false }); X.restore(); } });
}

// ---------------------------------------------------------------- stamp in the brand style: thick red outline box, Anton, slams with shake
export function bstamp(pos, text, o = {}) {
  return add({ kind: 'stamp', t0: when(o.at ?? 0), t1: o.until != null ? when(o.until) : null, z: o.z ?? 12, sfx: o.sfx ?? 'stamp',
    draw(t) { const a = clamp((t - this.t0) / .22), out = this.t1 == null ? 0 : clamp((t - this.t1) / .2); if (a <= 0 || out >= 1) return;
      const [x, y, f] = at(pos); if (!f) return; const px = o.size || 120, c = o.color || BR.red; X.save(); X.font = font(px); const w = X.measureText(text).width + 70; X.restore();
      const sh = Math.max(0, 1 - (t - this.t0 - .22) / .25) * 8;
      X.save(); X.translate(x + Math.sin(t * 90) * sh, y); X.rotate((o.rot ?? -8) * D); const s = lerp(2.6, 1, EASE.out(a)); X.scale(s, s); X.globalAlpha = clamp(a * 2) * (1 - out) * .96;
      X.fillStyle = 'rgba(255,255,255,.18)'; X.fillRect(-w / 2, -px * .68, w, px * 1.36);
      X.lineWidth = 14; X.strokeStyle = c; X.strokeRect(-w / 2, -px * .68, w, px * 1.36); X.lineWidth = 5; X.strokeRect(-w / 2 + 16, -px * .68 + 16, w - 32, px * 1.36 - 32);
      txt(text, 0, 6, px, c, { stroke: false, shadow: false }); X.restore(); } });
}

// ---------------------------------------------------------------- compass bug (identity mark) + end card
export function bug(o = {}) {
  POST.push(t => { if (o.until != null && t > when(o.until)) return; const x = o.x ?? 92, y = o.y ?? 300, r = 34; X.save(); X.translate(x, y); X.globalAlpha = .9;
    X.fillStyle = 'rgba(16,20,24,.55)'; X.beginPath(); X.arc(0, 0, r + 12, 0, 7); X.fill(); X.rotate(Math.sin(t * .8) * .25);
    X.fillStyle = BR.yellow; X.beginPath(); X.moveTo(0, -r); X.lineTo(9, 0); X.lineTo(0, r * .5); X.lineTo(-9, 0); X.closePath(); X.fill();
    X.fillStyle = '#fff'; X.beginPath(); X.moveTo(0, r); X.lineTo(9, 0); X.lineTo(-9, 0); X.closePath(); X.fill(); X.restore(); });
}
export function endCard(o = {}) {
  return add({ kind: 'end', t0: when(o.at), t1: null, z: 70, sfx: o.sfx ?? 'pop',
    draw(t) { const a = clamp((t - this.t0) / .35); if (a <= 0) return; X.save(); X.fillStyle = `rgba(16,20,24,${.55 * a})`; X.fillRect(0, 0, W, H);
      X.translate(W / 2, o.y ?? 860); const s = EASE.back(a); X.scale(s, s);
      txt(o.top || 'FOLLOW FOR MORE', 0, -70, 92, BR.white); X.font = font(120); const w = X.measureText(o.text || 'MAPS THAT LIED').width + 60;
      block(0, 70, w, 140, BR.yellow, -3); txt(o.text || 'MAPS THAT LIED', 0, 76, 120, BR.ink, { stroke: false, shadow: false }); X.restore(); } });
}
