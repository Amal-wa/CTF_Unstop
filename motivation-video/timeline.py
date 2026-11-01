"""Build the beat-synced edit (shots, word timings, music sections) -> out/timeline.json + timeline.js"""
import json, math, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
V = {v['id']: v for v in json.load(open(f'{HERE}/out/voices.json'))}
ORDER = [v['id'] for v in json.load(open(f'{HERE}/lines.json'))]
FPS = 30
BPM = 128
B = 60 / BPM
DUR = 60.0


def snap(t, grid=B / 2):
    return math.ceil(t / grid - 1e-6) * grid


def word_times(v):
    """Estimate when each word is spoken: split on pauses in the loudness envelope, map to phrases."""
    env, dur = v['env'], v['dur']
    words = v['text'].split()
    # speech segments = runs of frames above threshold, separated by >=4 quiet frames
    active = [e > 0.1 for e in env]
    segs, start, quiet = [], None, 0
    for i, a in enumerate(active + [False] * 5):
        if a:
            if start is None:
                start = i
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet >= 4:
                segs.append((start, i - quiet + 1)); start = None; quiet = 0
    phrases, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.,?!]$', w):
            phrases.append(cur); cur = []
    if cur:
        phrases.append(cur)
    weight = lambda w: len(re.sub(r'\W', '', w)) + 1.5
    out = []
    if len(segs) == len(phrases):
        for (a, b), ph in zip(segs, phrases):
            t0, t1 = a / FPS, b / FPS
            tot = sum(weight(w) for w in ph); acc = 0
            for w in ph:
                out.append(round(t0 + (t1 - t0) * acc / tot, 3)); acc += weight(w)
    else:
        t0, t1 = (segs[0][0] / FPS, segs[-1][1] / FPS) if segs else (0, dur)
        tot = sum(weight(w) for w in words); acc = 0
        for w in words:
            out.append(round(t0 + (t1 - t0) * acc / tot, 3)); acc += weight(w)
    return [{'t': t, 'text': w, 'hot': w in v['hot']} for t, w in zip(out, words)]


shots = []
t = 0.0


def slam(words, beats_each, bg, sub=None):
    global t
    ws = []
    for i, w in enumerate(words):
        ws.append({'t': round(t + i * beats_each * B, 4), 'text': w})
    end = t + len(words) * beats_each * B
    shots.append({'type': 'slam', 'start': round(t, 4), 'end': round(end, 4), 'words': ws, 'bg': bg, 'sub': sub})
    t = end


# intro
slam(['60', 'SECONDS', 'THAT CAN', 'CHANGE', 'EVERYTHING.'], 1, 'black')
shots[-1]['words'][-1]['hold'] = True
intro_end = t

SLAMS_AFTER = {
    'elder': (['NO', 'EXCUSES.'], 1, 'red'),
    'sprinter': (['KEEP', 'PUSHING.'], 1, 'yellow'),
    'founder': (['WAKE UP.', 'SHOW UP.', 'WORK HARD.', 'REPEAT.'], 2, 'black'),
    'veteran': (['NOW', 'OR', 'NEVER.'], 1, 'red'),
}
drop_start = None
for n, sid in enumerate(ORDER):
    v = V[sid]
    pre, post = 0.14, 0.22
    start = t
    vstart = start + pre
    end = snap(vstart + v['dur'] + post)
    shots.append({'type': 'talk', 'id': sid, 'start': round(start, 4), 'end': round(end, 4),
                  'voiceStart': round(vstart, 4), 'dur': v['dur'], 'env': v['env'],
                  'side': 'right' if n % 2 == 0 else 'left', 'words': word_times(v), 'n': n})
    t = end
    if sid in SLAMS_AFTER:
        if sid == 'founder':
            drop_start = t
        slam(*SLAMS_AFTER[sid])

speech_end = t
shots.append({'type': 'end', 'start': round(t, 4), 'end': DUR})
assert speech_end < DUR - 4, f'edit too long: {speech_end:.2f}s'

tl = {'fps': FPS, 'bpm': BPM, 'duration': DUR, 'introEnd': intro_end, 'dropStart': drop_start,
      'speechEnd': speech_end, 'shots': shots}
json.dump(tl, open(f'{HERE}/out/timeline.json', 'w'))
open(f'{HERE}/out/timeline.js', 'w').write('window.TL = ' + json.dumps(tl) + ';\n')
for s in shots:
    print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['type']:5s} {s.get('id', '') or ' '.join(w['text'] for w in s.get('words', []))}")
print(f'drop at {drop_start:.2f}s, speech ends {speech_end:.2f}s')
