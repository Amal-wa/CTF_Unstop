# Osama's Obscured Secrets

| Category | Points | Status | Skills |
|---|---|---|---|
| Forensics / Office files | 150 | ✅ Solved | OOXML internals, metadata analysis |

**TL;DR** — A `.docx` is a ZIP of XML files. The flag sits in the document properties (`docProps/core.xml`), not in the text.

**Provided:** `secrets.docx` · **Flag format:** `SSCIT{...}`
**Description:** the file *"seems to be encrypted or tampered with"* — this is misdirection.

## Recon

```bash
unzip -o secrets.docx -d out
ls out
# [Content_Types].xml  _rels  word  docProps  customXml
```

The body (`word/document.xml`) contains nothing useful. Search every part:

```bash
grep -rao 'SSCIT{[^}]*}' out
# out/docProps/core.xml:SSCIT{osama_pagal_sust_admi}
```

## Solution

One-liner:

```bash
unzip -p secrets.docx docProps/core.xml | grep -o 'SSCIT{[^}]*}'
```

## Flag

```
SSCIT{osama_pagal_sust_admi}
```

## Takeaways

- `.docx`, `.xlsx`, `.pptx` are ZIP containers: unzip and grep, especially `docProps/core.xml` and `docProps/app.xml`.
- "Encrypted" in a description is often a bluff. Verify before trying to break anything.
