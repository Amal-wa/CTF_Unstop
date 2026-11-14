import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
with wave.open(src) as w:
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
m = WhisperModel("/tmp/wmodel/small", device="cpu", compute_type="int8", cpu_threads=4)
segs, info = m.transcribe(a, language=(sys.argv[3] if len(sys.argv)>3 else "en"), word_timestamps=True, beam_size=5, vad_filter=False)
words = []
for s in segs:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
json.dump(words, open(out, "w"), indent=0)
print(len(words), "words")
