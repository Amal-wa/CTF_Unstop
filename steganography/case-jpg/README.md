# case.jpg

| Category | Points | Status | Skills |
|---|---|---|---|
| Steganography | — | ✅ Solved | steghide, password cracking (stegseek), elimination method |

**TL;DR** — A JPEG holds a steghide payload behind a weak passphrase. `stegseek` + `rockyou.txt` cracks it, and the extracted flag is written backwards.

**Provided:** `case.jpg` · **Flag format:** `nex{...}`

## Recon — elimination log

| Check | Command | Result |
|---|---|---|
| Metadata | `exiftool case.jpg` | Clean |
| Embedded files | `binwalk -e case.jpg` | Nothing |
| Steghide, no password | `steghide extract -sf case.jpg` | Needs a passphrase |
| Steghide, wordlist | `stegseek case.jpg rockyou.txt` | **Passphrase: `sunshine`** |

## Solution

```bash
steghide extract -sf case.jpg -p sunshine    # -> new_message.txt
cat new_message.txt                          # nex{dnuofgsmneddiH}
echo 'dnuofgsmneddiH' | rev                  # Hiddenmsgfound
```

The wrapper is normal, but the content is reversed.

## Flag

```
nex{Hiddenmsgfound}
```

## Takeaways

- Keep an elimination log: it shows what is ruled out and avoids repeating checks.
- `stegseek` cracks steghide passphrases in seconds; weak passwords break the protection.
- If a decode "almost" reads, try a second simple layer (`rev`, ROT, leetspeak).
