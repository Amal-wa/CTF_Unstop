# Flag

| Category | Points | Status | Skills |
|---|---|---|---|
| Forensics / Steganography | 100 | ✅ Solved | XMP metadata, decoy detection |

**TL;DR** — The flag is scribbled over in black on the image, but the editor (GIMP) also saved it in the XMP metadata. The scribble is a decoy.

**Provided:** `ewww.jpg` (Google homepage screenshot, flag hidden under black marker) · **Flag format:** `SSCIT{...}`
**Description:** *"Although I love black but I don't know who did this! Please remove it for me!"*

## Recon

The obvious path — "recover the pixels under the scribble" — is a trap: the scribble is flattened into the JPEG, so those pixels are gone. Check metadata first:

```bash
exiftool ewww.jpg
```

## Solution

The image was saved with **GIMP 2.10.38**, which wrote the image title into the XMP block:

```xml
<dc:title>
  <rdf:Alt>
    <rdf:li xml:lang="x-default">SSCIT{Im_Xpos3d} - 1</rdf:li>
  </rdf:Alt>
</dc:title>
```

```bash
exiftool ewww.jpg | grep -i title
# Title : SSCIT{Im_Xpos3d} - 1
```

## Flag

```
SSCIT{Im_Xpos3d}
```

*"I'm Exposed"* — a nod to the metadata leak.

## Takeaways

- Metadata first, pixels later: `exiftool` solves more image challenges than stego tools.
- Visual redaction does not clean XMP/EXIF. This is a real-world data-leak risk for redacted documents.
