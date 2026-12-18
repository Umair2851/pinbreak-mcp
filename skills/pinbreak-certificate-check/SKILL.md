---
name: pinbreak-certificate-check
description: Review Android, OkHttp and iOS certificate pins before a TLS chain change. Use for public SHA-256 SPKI identification, single-host comparisons and device test plans.
---

# Review a certificate change

Use public hashes only. Keep archives, credentials, customer hostnames and private configurations out of prompts and requests. If you have no public sample, explain how to run the checks locally.

1. Identify a public Base64 SHA-256 pin with `pinbreak_check_pin` in the configured PinBreak MCP server. A certificate fingerprint covers a different object from an SPKI hash. No CA match may mean a leaf key, a private CA or an incomplete snapshot.
2. With `pinbreak_compare_pins`, pass the app’s `pins` and eligible `chain` hashes as arrays of 1–16 values. Compare one host, build, candidate chain and pin group at a time. Evaluate mandatory leaf and CA groups separately. Never use a key from an unrelated hostname to clear a mismatch.
3. Request `pinbreak_release_checklist` with an empty object for the test ticket. Record the observed overlap, unresolved rules and which journeys need staging tests on both the oldest supported and current releases. A static match cannot establish trust or connectivity. A mismatch alone cannot establish an outage.

Without a connected server, use the [browser checker](https://pinbreak.dev/pin-check) or the [plain worksheet](https://pinbreak.dev/release-check.txt). For private work, keep all inputs local and share only the summary the user requests.
