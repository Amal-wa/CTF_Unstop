# cracked_code

| Category | Points | Status | Skills |
|---|---|---|---|
| Reverse Engineering (ELF) | — | ✅ Solved | Static vs dynamic analysis, ltrace |

**TL;DR** — `strings` shows a flag-like string, but it is not the passcode. `ltrace` reveals the real `strcmp` target; entering it prints the flag.

**Provided:** `cracked_code` (ELF 64-bit, not stripped) · **Flag format:** `NEX{...}`

## Static analysis

```bash
strings cracked_code
```

Two interesting strings: `reverseme` and `sscit{r3v_3ng_pro}`. Entering the flag-like string as the passcode fails, so it is not what the program compares.

## Dynamic analysis

```bash
ltrace ./cracked_code
```

Input `sscit{r3v_3ng_pro}`:

```
strcmp("sscit{r3v_3ng_pro}", "reverseme") = 1    # no match
```

The second argument is the real target: **`reverseme`**.

Input `reverseme`:

```
strcmp("reverseme", "reverseme") = 0             # match
puts("sscit{r3v_3ng_pro}")                       # printed on success
```

The binary prints `sscit{...}`, but the platform expects `NEX{...}` — submitted with the platform's wrapper.

## Flag

```
NEX{r3v_3ng_pro}
```

## Takeaways

- `strings` shows what is *in* a binary, not what is *used*. Confirm with `ltrace` or a disassembler.
- In `strcmp(a, b)` traces, one side is your input, the other is the secret.
