# Binary Phantom

| Category | Points | Status | Skills |
|---|---|---|---|
| Encoding | — | ✅ Solved | Binary encoding, shell one-liners |

**TL;DR** — A string of `-` and `_` is 8-bit binary text. Map the two symbols to `1`/`0` and pack into bytes.

**Provided:** `shadows.txt` · **Flag format:** `nex{...}`
**Hint:** a hacker called *"The Binary Phantom"* left a message of *"dashes and underscores"*.

## Input

```
_--_---__--__-_-_----____----_--__---_____--___-_-__---___--_-___---__-__-_--__-_-___-____--_-____--_-_-_-__-____-____--__--___-_-_-_____-__-_____--__--_---__-__-----_-
```

## Analysis

- Only two symbols → binary.
- 168 symbols ÷ 8 = **21** → a whole number of bytes, so 8 bits per character.
- Direction (`-` = 1 or 0) is unknown: try one, swap if unreadable.

## Solution

```bash
tr -d '"\n' < shadows.txt | tr '_-' '01' | perl -lpe '$_=pack"B*",$_'
# nex{81N4rYD45HC1PH3r}
```

`pack "B*"` turns the bit string into bytes, 8 bits at a time.

Leetspeak reading: `81N4rY D45H C1PH3r` → *BINARY DASH CIPHER*.

## Flag

```
nex{81N4rYD45HC1PH3r}
```

## Takeaways

- Two symbols + length divisible by 8 = binary text.
- `tr` + `perl pack` decodes it in one line, no external tool needed.
