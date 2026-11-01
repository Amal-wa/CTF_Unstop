"""Generate one voice clip per line with Kokoro (offline TTS) -> out/voice_<id>.wav + timing data."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get('KOKORO_DIR', '/home/user/models/kokoro')
k = Kokoro(f'{MODEL}/kokoro-v1.0.int8.onnx', f'{MODEL}/voices-v1.0.bin')
lines = json.load(open(f'{HERE}/lines.json'))
FPS, SR = 30, 44100
meta = []
for ln in lines:
    audio, sr = k.create(ln['text'], voice=ln['voice'], speed=ln['speed'], lang='en-gb' if ln['voice'][0] == 'b' else 'en-us')
    audio = resample_poly(audio, SR // 100 * 1, sr // 100).astype(np.float32) if sr != SR else audio
    # trim silence
    thr = 0.02 * np.max(np.abs(audio))
    idx = np.where(np.abs(audio) > thr)[0]
    audio = audio[max(0, idx[0] - 800): idx[-1] + 2000]
    audio = audio / np.max(np.abs(audio)) * 0.9
    sf.write(f'{HERE}/out/voice_{ln["id"]}.wav', audio, SR)
    # per-frame loudness envelope for lip-sync
    hop = SR // FPS
    env = [float(np.sqrt(np.mean(audio[i:i + hop] ** 2))) for i in range(0, len(audio), hop)]
    m = max(env) or 1
    meta.append({**ln, 'dur': len(audio) / SR, 'env': [round(min(1, e / m * 1.3), 3) for e in env]})
    print(f'{ln["id"]:8s} {len(audio)/SR:5.2f}s  {ln["voice"]}')
json.dump(meta, open(f'{HERE}/out/voices.json', 'w'))
print('total speech', round(sum(m['dur'] for m in meta), 2))
