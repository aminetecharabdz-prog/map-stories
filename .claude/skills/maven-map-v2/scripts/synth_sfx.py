"""Code-made sound effects (no library needed): whoosh, pop, hit, punch, swish, boing, shot, cheer, tick.
usage: python synth_sfx.py <project>  -> <project>/sfx/<kind>/<n>.wav ; then set config.json "sfx" to those folders
and "sfx_off" to zeros (the samples start on their transient)."""
import sys, json, numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, lfilter
SR = 48000; rng = np.random.default_rng(7)
proj = Path(sys.argv[1]).resolve(); out = proj / 'sfx'
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
def norm(x, db=-3): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def save(kind, i, x): (out / kind).mkdir(parents=True, exist_ok=True); x = np.asarray(x, np.float32); sf.write(out / kind / f'{i}.wav', np.stack([x, x], 1), SR)
for i, (dur, lo, hi) in enumerate([(.7, 300, 3000), (.55, 500, 4500), (.85, 200, 2200), (.6, 400, 3800)]):   # whoosh: band sweep, peak in the middle
    n = int(dur * SR); t = np.linspace(0, 1, n); x = np.zeros(n); noise = rng.standard_normal(n); seg = 12
    for k in range(seg):
        a, b = k * n // seg, (k + 1) * n // seg; f = lo + (hi - lo) * np.sin(np.pi * (k + .5) / seg) ** 2; x[a:b] = bp(noise, f * .6, min(f * 1.6, 20000))[a:b]
    save('whoosh', i, norm(x * np.sin(np.pi * t) ** 2.2, -2))
for i, f0 in enumerate([620, 760, 540, 880]):   # pop: quick pitched blip
    n = int(.16 * SR); t = np.arange(n) / SR; f = f0 * (1 + 1.4 * np.exp(-t * 60)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .035); save('pop', i, norm(x, -4))
for i, f0 in enumerate([62, 50, 75]):   # hit: low boom + click + short noise
    n = int(.9 * SR); t = np.arange(n) / SR; f = f0 * (1 + 2.5 * np.exp(-t * 25)); boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .28)
    cl = lp(rng.standard_normal(n), 3500) * env(n, .001, .03); save('hit', i, norm(np.tanh(1.6 * (boom + .5 * cl)), -2))
for i in range(3):   # punch: mid thump + slap
    n = int(.4 * SR); t = np.arange(n) / SR; f = 110 * (1 + 2 * np.exp(-t * 40)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .09) + .6 * bp(rng.standard_normal(n), 800, 5000) * env(n, .001, .02)
    save('punch', i, norm(x, -3))
for i in range(3):   # swish: fast thin air
    n = int(.25 * SR); t = np.linspace(0, 1, n); x = bp(rng.standard_normal(n), 2500 + 800 * i, 9000) * np.sin(np.pi * t) ** 3; save('swish', i, norm(x, -4))
for i in range(2):   # boing: wobbling spring
    n = int(.7 * SR); t = np.arange(n) / SR; f = (180 + 60 * i) * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + .6 * np.exp(-t * 8)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .005, .25); save('boing', i, norm(x, -4))
for i in range(3):   # shot: musket crack + boom + tail
    n = int(1.2 * SR); t = np.arange(n) / SR; cr = bp(rng.standard_normal(n), 1200, 9000) * env(n, .0005, .02); bm = lp(rng.standard_normal(n), 400 + 100 * i) * env(n, .002, .25)
    save('shot', i, norm(np.tanh(2 * (cr + 1.5 * bm)), -2))
for i in range(2):   # cheer: crowd swell (many detuned noisy voices)
    n = int(2.5 * SR); t = np.linspace(0, 1, n); x = np.zeros(n)
    for k in range(18): f = rng.uniform(250, 900); x += bp(rng.standard_normal(n), f, f * 1.5) * (1 + .5 * np.sin(2 * np.pi * rng.uniform(2, 6) * t + k))
    save('cheer', i, norm(x * np.minimum(1, t * 4) * np.minimum(1, (1 - t) * 3), -6))
for i in range(2):   # tick: clock/typewriter tick
    n = int(.06 * SR); x = bp(rng.standard_normal(n), 2000, 8000) * env(n, .0005, .008); save('tick', i, norm(x, -6))
print('sfx ->', out)
