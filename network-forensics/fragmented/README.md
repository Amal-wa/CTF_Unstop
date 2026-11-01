# Fragmented

| Category | Points | Status | Skills |
|---|---|---|---|
| Network Forensics | 250 | ⚠️ 2 of 3 fragments | tshark, HTTP/DNS analysis, TLS 1.3 handshake analysis, forward secrecy |

**TL;DR** — The flag is split across HTTP, DNS and TLS traffic. HTTP and DNS give two parts. The third is inside a **TLS 1.3** session; the provided RSA key cannot decrypt it because of forward secrecy — I proved why and documented what would be needed.

**Provided:** `stealthy_signals.pcap`, `key.pem` · **Flag format:** `SSCIT{flag1_flag2_flag3}`
**Description:** traffic with *"fragments of encrypted data, mysterious DNS queries, and suspicious HTTP requests."*

## Recon

28 packets, all loopback, three protocols:

```bash
tshark -r stealthy_signals.pcap -q -z io,phs
# HTTP :80   DNS :53   TLS :443
```

## Fragment 1 — HTTP

```bash
tshark -r stealthy_signals.pcap -Y http.request -T fields -e http.request.uri
# /?part1=SSCIT%7Bh1dd3n_http_p4rt%7D
```

URL-decoded: `SSCIT{h1dd3n_http_p4rt}` → **flag1 = `h1dd3n_http_p4rt`**

## Fragment 3 — DNS

```bash
tshark -r stealthy_signals.pcap -Y dns.resp.type==16 -T fields -e dns.txt
# c0mpl3te_dns_p4rt}
```

**flag3 = `c0mpl3te_dns_p4rt`**

## Fragment 2 — TLS (the catch)

`key.pem` suggests: "load the RSA key in Wireshark and decrypt." The handshake shows why that fails:

```bash
tshark -r stealthy_signals.pcap -Y "tls.handshake.type==2" \
  -T fields -e tls.handshake.extensions.supported_version -e tls.handshake.ciphersuite
# 0x0304   0x1302   -> TLS 1.3, TLS_AES_256_GCM_SHA384, key exchange x25519
```

In **TLS 1.3**, session keys come from an ephemeral Diffie-Hellman exchange (x25519). The server's RSA key only *signs* the handshake; it never encrypts key material. This is **forward secrecy**: a static private key cannot decrypt past sessions.

Confirmed in practice:

```bash
tshark -r stealthy_signals.pcap -o 'uat:rsa_keys:"key.pem",""' -q -z follow,tls,ascii,2
# empty — packets 25-27 stay "Application Data"
```

### Ruled out

| Hypothesis | Result |
|---|---|
| RSA-decrypt any payload (sliding 256-byte window) | No hits |
| Data hidden in `key.pem` (ASN.1, trailing bytes) | Clean RSA-2048 |
| Covert channels (IP ID, TTL, TCP ISN/timestamps, fragmentation) | None |
| Embedded TLS secrets block | Classic `pcap`, not `pcapng` |
| Live infrastructure (`m0x4m4.com`) | `NXDOMAIN` |

What would solve it: the TLS session secrets (`SSLKEYLOGFILE`), not provided:

```bash
tshark -r stealthy_signals.pcap -o tls.keylog_file:sslkeylog.txt -q -z follow,http,ascii,2
```

## Partial flag

```
SSCIT{h1dd3n_http_p4rt_<flag2>_c0mpl3te_dns_p4rt}
```

## Takeaways

- An RSA private key decrypts **TLS 1.2 with RSA key exchange** — **not TLS 1.3**. Check `supported_versions` and the cipher suite first.
- Post-hoc decryption of TLS 1.3 needs the keylog file, not the certificate key.
- Knowing *why* an attack cannot work is a result too: it stops wasted effort and points to the missing piece.
