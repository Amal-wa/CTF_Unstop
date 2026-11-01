# CTF_Unstop — CTF Write-ups

![Challenges](https://img.shields.io/badge/challenges-11-blue)
![Solved](https://img.shields.io/badge/solved-8-brightgreen)
![Partial](https://img.shields.io/badge/partial-3-orange)
![Focus](https://img.shields.io/badge/focus-forensics%20%7C%20reversing%20%7C%20network%20%7C%20web-informational)

Write-ups from the **Blackout CTF** ([ctfstart.nexploit.in](https://ctfstart.nexploit.in/)), flag formats `nex{}` / `SSCIT{}`.
Each write-up explains **how** the challenge was solved, **why** it works, and what it teaches — including the three challenges I could not fully close, with the reason documented.

## Challenges

| Challenge | Category | Pts | Key technique | Status |
|---|---|---|---|---|
| [Fragmented](network-forensics/fragmented/) | Network forensics | 250 | tshark, TLS 1.3 forward-secrecy analysis | ⚠️ 2/3 |
| [Feed Me](reverse-engineering/feed-me/) | Android reversing | 200 | JNI native lib, x86-64 disasm, Unicorn emulation | ⚠️ Value recovered |
| [Source of all Problems](web/source-of-all-problems/) | Web | 100 | Flag split across HTML, JS, CSS and images | ⚠️ 6/8 |
| [Osama's Obscured Secrets](forensics/osamas-obscured-secrets/) | Forensics | 150 | DOCX internals (`docProps/core.xml`) | ✅ |
| [Burning Inside](forensics/burning-inside/) | Forensics | 100 | EXIF + Base32/Base64 | ✅ |
| [Flag](forensics/flag/) | Forensics | 100 | XMP metadata leak behind visual redaction | ✅ |
| [Bitwise Mystery](forensics/bitwise-mystery/) | Forensics | 100 | UTF-8 bytes, `>> 1` bit shift | ✅ |
| [Encrypted Echoes](steganography/encrypted-echoes/) | Crypto / Stego (audio) | 50 | Custom-timing Morse decoded in Python | ✅ |
| [case.jpg](steganography/case-jpg/) | Steganography | — | steghide + stegseek passphrase cracking | ✅ |
| [Binary Phantom](encoding/binary-phantom/) | Encoding | — | Two-symbol binary → bytes | ✅ |
| [cracked_code](reverse-engineering/cracked-code/) | ELF reversing | — | `strings` decoy vs `ltrace` truth | ✅ |

## Skills shown

- **Network forensics** — protocol triage with `tshark`, HTTP/DNS exfiltration, TLS 1.3 handshake analysis, forward secrecy limits.
- **Web** — mapping every resource a page loads (HTML, JS, CSS, `url()` assets), hidden content in comments and images, PowerShell web recon.
- **Reverse engineering** — APK unpacking, smali, JNI native libraries, x86-64 disassembly, CPU emulation with Unicorn, dynamic tracing with `ltrace`.
- **Digital forensics** — EXIF/XMP metadata, Office (OOXML) internals, byte-level encoding analysis.
- **Cryptography & steganography** — Morse hidden in audio (signal analysis), steghide, wordlist cracking, Base32/Base64/binary/leetspeak recognition.
- **Scripting** — Python for decoding, signal processing and binary extraction; shell one-liners.

## Method

1. **Cheap checks first** — `file`, `exiftool`, `strings`, `binwalk`, before any specialised tool.
2. **Read the data's shape** — two symbols → binary/Morse; `A-Z2-7=` → Base32; mixed case + `=` → Base64; `0-9a-f` → hex.
3. **Expect layers** — a clean decode that still looks odd often needs one more pass (`rev`, leetspeak, another encoding).
4. **Verify, don't trust** — a string found statically can be a decoy; confirm with dynamic analysis or emulation.
5. **Log eliminations** — record what was tried and what it ruled out.

## Toolbox

`tshark` · Wireshark · `exiftool` · `binwalk` · `strings` · `sox` · `multimon-ng` · `steghide` · `stegseek` · CyberChef · `ltrace` · `objdump` · `nm` · `apktool` · `jadx` · radare2 · Unicorn Engine · PowerShell · Python

## Author

**Amel Ben Khalifa** — ICT engineering student (cybersecurity), Sup'COM Tunis · [GitHub](https://github.com/Amal-wa)

> Write-ups published after the event ended, for learning purposes.
