# Encrypted Echoes

| Category | Points | Status | Skills |
|---|---|---|---|
| Cryptography / Steganography (audio) | 50 | ✅ Solved | Signal analysis, Morse decoding, Python |

**TL;DR** — A WAV file hides Morse code with non-standard timing that breaks automatic decoders. Measuring the real pulse lengths in Python recovers the message.

**Provided:** `crypto1.wav` · **Flag format:** `SSCIT{...}`

## Recon

```bash
exiftool crypto1.wav        # 8-bit mono, 11 050 Hz, 22 s, no useful metadata
sox crypto1.wav -n stat     # one ~1 kHz tone, ~30 % sound / 70 % silence
```

One clean tone switching on and off = **Morse code**.

## Why the standard decoder failed

```bash
sox crypto1.wav -r 22050 -b 16 -e signed-integer -c 1 -t raw - \
  | multimon-ng -t raw -a MORSE_CW -
# TT TTTTT EN 5 3 1 5 C 0 0 1   <- garbled
```

Standard Morse uses **three** gap sizes (inside a letter / between letters / between words). This file uses only **two**, so `multimon-ng` could not find letter boundaries. Fix: measure the timing myself.

## Solution

Split the signal into 5 ms windows, mark each as ON/OFF, then measure run lengths:

| Element | Length | Meaning |
|---|---|---|
| short tone | ~75 ms | dot |
| long tone | ~225 ms | dash |
| short gap | ~80 ms | inside a character |
| long gap | ~1000 ms | between characters |

```python
import sys, wave

MORSE = {'.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G',
         '....':'H','..':'I','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N',
         '---':'O','.--.':'P','--.-':'Q','.-.':'R','...':'S','-':'T','..-':'U',
         '...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z','-----':'0',
         '.----':'1','..---':'2','...--':'3','....-':'4','.....':'5',
         '-....':'6','--...':'7','---..':'8','----.':'9'}

w = wave.open(sys.argv[1])
sr = w.getframerate()
samples = [b - 128 for b in w.readframes(w.getnframes())]   # 8-bit unsigned PCM
win = int(sr * 0.005)                                        # 5 ms window
on = [max(abs(x) for x in samples[i:i + win]) > 20
      for i in range(0, len(samples) - win, win)]

# run-length encode ON/OFF -> (state, duration_ms)
runs, cur, n = [], on[0], 0
for v in on:
    if v == cur:
        n += 1
    else:
        runs.append((cur, n * 5)); cur, n = v, 1
runs.append((cur, n * 5))

text, symbol = '', ''
for is_on, ms in runs:
    if is_on:
        symbol += '.' if ms < 150 else '-'
    elif ms > 500 and symbol:          # long gap = end of character
        text += MORSE.get(symbol, '?'); symbol = ''
text += MORSE.get(symbol, '') if symbol else ''
print(text)                            # M0R5315C001
```

**Second layer — leetspeak:** `M0R53 15 C001` → *MORSE IS COOL*. The flag is the raw decode, submitted as-is.

## Flag

```
SSCIT{M0R5315C001}
```

## Takeaways

- When a decoder returns noise, measure the signal yourself instead of trying more tools.
- Clustering durations (tones and gaps) recovers any on/off code, even with custom timing.
