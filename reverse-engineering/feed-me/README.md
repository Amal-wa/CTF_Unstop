# Feed Me

| Category | Points | Status | Skills |
|---|---|---|---|
| Reverse Engineering (Android) | 200 | ⚠️ Value recovered — submission format unconfirmed | APK analysis, smali, JNI native lib, x86-64 disassembly, CPU emulation (Unicorn) |

**TL;DR** — A cookie-clicker app gates its flag behind a click count it can never reach. The flag is computed in a native JNI library; I extracted it statically from `.rodata` and confirmed it by emulating the real machine code.

**Provided:** `hungry.apk` (+ `hungry_1.apk`, byte-identical — same MD5) · **Flag format:** `NEX{...}`
**Description:** *"I developed a cookie-click application to keep myself occupied. However, there's a unique reward that I am unable to get."*

## Recon

```bash
unzip -o hungry.apk -d hungry
ls hungry/lib/          # arm64-v8a  armeabi-v7a  x86  x86_64
nm -D --defined-only hungry/lib/x86_64/libclickme.so | grep -i java
# T Java_com_example_clickme_MainActivity_getFlag
```

## The trap — an impossible condition

Decompiled Java (confirmed in smali):

```java
// cookieViewClick(): counter capped at 13,371,337   (smali: const v0, 0xcc07c9)
if (i >= 13371337) this.CLICKS = 13371337;

// getFlagButtonClick(): needs EXACTLY 99,999,999    (smali: const v1, 0x5f5e0ff)
if (this.CLICKS == 99999999) {
    Toast.makeText(ctx, getFlag(), 0).show();   // native method
}
```

**13,371,337 < 99,999,999** → the flag cannot be reached by playing. Reversing the native `getFlag()` is the only path.

## Native analysis

`getFlag()` (`libclickme.so`, offset `0xe260`) builds the string from two 21-byte tables in `.rodata` (`0x2af20` and `0x2af36`):

| Part | Logic | Output |
|---|---|---|
| Prefix (5 bytes) | `chr((A[i] ^ B[i]) + 1)` | `flag{` |
| Body (16 bytes) | `sprintf("%02x", A[i] ^ B[i])` | 32 hex chars |
| End | literal | `}` |

```bash
objdump -d -M intel --start-address=0xe260 libclickme.so
```

## Solution

```python
d = open("libclickme.so", "rb").read()           # x86_64 build
A = d[0x2af20:0x2af20 + 21]
B = d[0x2af36:0x2af36 + 21]
prefix = "".join(chr((A[i] ^ B[i]) + 1) for i in range(5))
body   = "".join("%02x" % (A[i] ^ B[i]) for i in range(5, 21))
print(prefix + body + "}")    # flag{849d9e5421c59358ee4d568adebc5a70}
```

### Verification (3 independent methods)

1. **Static extraction** — script above, same result on all four ABIs.
2. **CPU emulation** — ran the real `getFlag` machine code with **Unicorn Engine** (mapped `.text`/`.rodata`, stubbed `new`/`memcpy`/hex formatter, stopped before `NewStringUTF`) → identical string. This removes any hand-tracing error.
3. **Cross-reference** — the APK is an unmodified re-use of NahamCon CTF 2022 *"Click Me!"* (same package `com.example.clickme`, same `.rodata`); public write-ups of that challenge report the same value.

## Result

```
flag{849d9e5421c59358ee4d568adebc5a70}
```

**Submission:** `NEX{849d…a70}`, `NEX{flag849d…a70}`, `NEX{flag{849d…a70}}` and the raw value were all rejected before the CTF ended. The value is certain; the platform's expected wrapper is the open question. Next step if revisited: hook `getFlag()` with **Frida** on a device to see the exact rendered string.

## Takeaways

- Static extraction beats instrumentation when output comes from embedded data — if loop bounds match the disassembly exactly.
- Emulating real code (Unicorn) is a reliable way to check a manual reading of assembly.
- Spot reused public challenges early: package names and `.rodata` bytes are strong tells.
- A correct value and an accepted submission are two separate problems.
