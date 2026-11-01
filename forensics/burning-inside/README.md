# Burning Inside

| Category | Points | Status | Skills |
|---|---|---|---|
| Forensics / Metadata | 100 | ✅ Solved | EXIF analysis, Base32/Base64 recognition |

**TL;DR** — Two images each hide half of the flag in their EXIF *Image Description*, one in Base32 and one in Base64.

**Provided:** `why.jpg`, `burning.jpg` · **Flag format:** `nex{...}`
**Hint:** *"Why am I always hiding myself from the world?"* → look inside the files (metadata).

## Recon

```bash
exiftool why.jpg burning.jpg | grep -i "image description"
```

| File | Image Description | Encoding |
|---|---|---|
| `why.jpg` | `L4YW4NJRMQZX2===` | **Base32** — only `A-Z`, `2-7`, `=` |
| `burning.jpg` | `bmV4e2J1cm4xbjY=` | **Base64** — mixed case + `=` |

Quick rule: Base32 never contains lowercase letters.

## Solution

```bash
echo 'bmV4e2J1cm4xbjY=' | base64 -d    # nex{burn1n6
echo 'L4YW4NJRMQZX2===' | base32 -d    # _1n51d3}
```

One half opens the brace, the other closes it.

## Flag

```
nex{burn1n6_1n51d3}
```

## Takeaways

- Run `exiftool` on every image before any stego tool.
- Identify an encoding by its alphabet before decoding.
