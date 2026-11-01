# Source of all Problems

| Category | Points | Status | Skills |
|---|---|---|---|
| Web / Source inspection | 100 | ⚠️ 6 of 8 parts | Resource mapping, HTML/JS/CSS review, image analysis, PowerShell |

**TL;DR** — The flag is split into 8 parts hidden across every file one web page loads: HTML comments, a JS comment, a CSS comment and text drawn inside two images. I recovered 6 parts and documented a systematic search for the last 2.

**Target:** `https://source.nexploit.in/` · **Flag format:** `NEX{...}` · **Author:** 0x4m4
**Description:** *"The flag was divided into parts and embedded into the source code of the page."*

## Recon — map every resource

The page shows only animated bubbles. The work is in the files behind it, so first list everything it loads:

```powershell
$r = Invoke-WebRequest https://source.nexploit.in/ -UseBasicParsing
$r.Content | Out-File index.html
[regex]::Matches($r.Content,'(src|href)="([^"]+)"') | % { $_.Groups[2].Value }
```

`-UseBasicParsing` avoids running page scripts in Windows PowerShell 5.1. A second search for `url(...)` in the CSS found a file the HTML never names.

| Resource | Loaded by | Part |
|---|---|---|
| `index.html` | — | 1, 2 |
| `index.js` | `<script src>` | 3 |
| `style.css` | `<link href>` | 4 |
| `divider.png` | `<img height="1">` | 7 |
| `gradient.png` | `url()` in `style.css` only | 8 |
| normalize.css, Cloudflare beacon, fonts | CDNs | out of scope |

## Solution

**Parts 1–2 — HTML comments**

```powershell
Select-String -Path index.html -Pattern '<!--' -AllMatches
# index.html:7:  <!-- Part 1 - NEX{i_w-->
# index.html:98: <!-- Part 2 - 0uld_1ov3 -->
```

Part 2 is buried inside the SVG bubble markup.

**Part 3 — JavaScript** (the whole 21-byte file is one comment)

```powershell
Invoke-WebRequest https://source.nexploit.in/index.js -UseBasicParsing -OutFile index.js
Get-Content index.js      # //Part 3 - _t0_ch4ng
```

**Part 4 — CSS** (hidden among 300+ lines of animation rules)

```powershell
Invoke-WebRequest https://source.nexploit.in/style.css -UseBasicParsing -OutFile style.css
Select-String -Path style.css -Pattern 'Part'   # style.css:66: /*Part 4 - 3_th3_w0r*/
```

**Parts 7–8 — text drawn in images**

- `divider.png` is displayed 1 px high, so invisible on the page. It is really a JPEG with a `.png` name. Full size it reads **`Part 7 - 3_m3_th3_5`**.
- `gradient.png` is a CSS-only background. Full size it reads **`Part 8 - 0urc3_c0d3}`**.

```powershell
'divider.png','gradient.png' | % { Invoke-WebRequest "https://source.nexploit.in/$_" -UseBasicParsing -OutFile $_ }
ii divider.png; ii gradient.png
```

## Parts 5–6 — ruled out

The flag spells the hacker quote *"I would love to change the world, but they won't give me the source code"*, so Parts 5–6 should read roughly `ld_but_th3y_w0nt_g1v`. The exact leet spelling is unknown, and a guess is not a solution.

| Check | Result |
|---|---|
| Full read of HTML, JS, CSS | Only Parts 1–4 |
| HTTP headers, cookies, `robots.txt` | Defaults only |
| Common/backup files (`sitemap.xml`, `.git/`, `.env`, `*.bak`, `flag.txt`, `part5`…) | All 404 |
| Image metadata (EXIF, XMP, PNG tEXt) and strings (ASCII + UTF-16) | Nothing |
| Image pixels (background diff, alpha, LSB plane, edge detection) | Only Parts 7–8 |

A submission skipping Parts 5–6 (`NEX{i_w0uld_1ov3_t0_ch4ng3_th3_w0rld}`) was rejected.
**Next steps:** DevTools (Network, Storage), other User-Agents and HTTP methods, source maps, full stego run (zsteg, bit planes).

## Partial flag

| # | Value | Location | Hiding method |
|---|---|---|---|
| 1 | `NEX{i_w` | `index.html` l.7 | HTML comment in `<head>` |
| 2 | `0uld_1ov3` | `index.html` l.98 | HTML comment inside SVG |
| 3 | `_t0_ch4ng` | `index.js` | JS comment |
| 4 | `3_th3_w0r` | `style.css` l.66 | CSS comment |
| 5–6 | `?` | not found | — |
| 7 | `3_m3_th3_5` | `divider.png` | Text in a 1 px-high image |
| 8 | `0urc3_c0d3}` | `gradient.png` | Text in a CSS-only background |

```
NEX{i_w0uld_1ov3_t0_ch4ng3_th3_w0r[PART 5][PART 6]3_m3_th3_50urc3_c0d3}
```

## Takeaways

- "View source" means **every** file: HTML, JS, CSS and images.
- Follow the CSS: `url()` references reveal files the HTML never names.
- Size tricks (`height="1"`) hide content on the page, not in the file. Extensions lie too: check the file signature.
- Never guess leet text: one wrong character rejects the flag.
