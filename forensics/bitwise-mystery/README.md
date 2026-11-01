# Bitwise Mystery

| Category | Points | Status | Skills |
|---|---|---|---|
| Forensics / Encoding | 100 | ✅ Solved | Byte-level analysis, UTF-8, bit shifts |

**TL;DR** — Every character of a text file was shifted left by one bit. The space character gives it away: `0x20 << 1 = 0x40`. Shift right to decode.

**Provided:** `file.txt` · **Flag format:** `nex{...}`

## Recon

The file looks like garbage:

```
ÊØØÞ@ÂÜÈ@îÊØÆÞÚÊ@èÞ@ÌÒØÊ@ÌÞäÊÜæÒÆ@ÆÐÂØØÊÜÎÊ...
```

At byte level, the `c3 xx` pairs are UTF-8 encodings of code points above 127:

```bash
python3 -c "print(open('file.txt','rb').read()[:10])"
# b'\xc3\x8a\xc3\x98\xc3\x98\xc3\x9e@\xc3...'
```

Decoded as UTF-8 → code points `202, 216, 216, 222, 64, ...`

## Analysis

The repeated separator is `64` (`0x40`). A real space is `0x20`:

```
0x20 = 0010 0000
0x40 = 0100 0000   <- same bit, moved one place left
```

So every character was encoded with `<< 1`. Decode with `>> 1`.
Check: `202 >> 1 = 101` → `e`, `64 >> 1 = 32` → space.

## Solution

```python
s = open("file.txt", encoding="utf-8").read().rstrip("\n")
print("".join(chr(ord(c) >> 1) for c in s))
```

```
ello and welcome to file forensic challenge. have finals in two weeks and have
zero preprations.nex{a_bit_tricky}
```

(The missing leading "H" is in the source file itself, not a decoding error.)

## Flag

```
nex{a_bit_tricky}
```

## Takeaways

- Inspect a "text" file at byte level before trusting its encoding.
- A known character (here, the space) is the fastest way to recover a per-character transform.
