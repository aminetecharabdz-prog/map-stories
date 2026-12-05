"""Offline word timing without Whisper (when the model can't be downloaded).
Uses vo/lines.json from say.py (exact start/dur of every line) and the audio envelope: inside each line the voiced time is
split between words by weight (letters + vowel groups), and pauses after commas/periods are found as quiet gaps.
usage: python align_est.py <project>   -> web/timing.json"""
import sys, json, re, difflib
from pathlib import Path
import numpy as np, soundfile as sf
proj = Path(sys.argv[1])
nz = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
disp = [l.split() for l in (proj / 'script.txt').read_text(encoding='utf8').splitlines() if l.strip()]
tts = [l.split() for l in (proj / 'script_tts.txt').read_text(encoding='utf8').splitlines() if l.strip()]
lines = json.loads((proj / 'vo' / 'lines.json').read_text(encoding='utf8'))
a, sr = sf.read(str(proj / 'vo' / 'raw.wav'), dtype='float32')
if a.ndim > 1: a = a.mean(1)
hop = int(sr * .01); env = np.sqrt(np.convolve(a ** 2, np.ones(hop) / hop, 'same'))[::hop]
def wt(w): w = w.lower(); return .35 + len(re.sub(r'[^a-z]', '', w)) * .11 + len(re.findall(r'[aeiouy]+', w)) * .16
words = []
for li, (d, t) in enumerate(zip(disp, tts)):
    s0, du = lines[li]['start'], lines[li]['dur']; f0, f1 = int(s0 * 100), int((s0 + du) * 100)
    e = env[f0:f1]; voiced = e > max(.012, np.percentile(e, 90) * .08)
    # cumulative voiced time inside the line -> word boundaries by weight
    cv = np.concatenate([[0], np.cumsum(voiced)]); tot = cv[-1] or 1
    ws = [wt(w) for w in t]
    for i, w in enumerate(t[:-1]):
        if re.search(r'[,.?!;:]$', w): ws[i] += .25
    cw = np.concatenate([[0], np.cumsum(ws)]) / sum(ws)
    def at(frac):
        k = int(np.searchsorted(cv, frac * tot)); return s0 + min(k, len(e)) / 100
    tw = [(at(cw[i]), at(cw[i + 1])) for i in range(len(t))]
    sm = difflib.SequenceMatcher(a=[nz(x) for x in d], b=[nz(x) for x in t], autojunk=False)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == 'equal':
            for k in range(a1 - a0): words.append([d[a0 + k], *tw[b0 + k]])
        else:
            ts = [tw[b] for b in range(b0, b1)] or [tw[max(0, b0 - 1)]]; s, en = ts[0][0], ts[-1][1]; n = a1 - a0
            for k in range(n): words.append([d[a0 + k], s + (en - s) * k / n, s + (en - s) * (k + 1) / n])
dur = sf.info(str(proj / 'vo' / 'voice.wav')).duration
(proj / 'web' / 'timing.json').write_text(json.dumps({'lang': 'en', 'words': [[w[0], round(float(w[1]), 3), round(float(w[2]), 3)] for w in words], 'dur': round(dur, 3)}, ensure_ascii=False), encoding='utf8')
print(len(words), 'words', round(dur, 2), 's')
