# PinBreak MCP

Check the public keys in an Android or iOS pin group before a certificate rotation. This free Node.js 18+ server runs over stdio, reads bundled public data and has no runtime dependencies, network calls, analytics or install scripts. Your agent provider may see prompts and results. Use public hashes only.

## Install

Download the [MCP bundle](https://github.com/Umair2851/pinbreak-mcp/releases/download/v1.0.0/pinbreak-mcp.mcpb) in a compatible client, or pick one of these commands.

```sh
npm install -g https://github.com/Umair2851/pinbreak-mcp/releases/download/v1.0.0/pinbreak-mcp-1.0.0.tgz
```

```sh
brew install Umair2851/tap/pinbreak-mcp
```

Configure a local MCP server with the executable on your PATH. Use the absolute path from `command -v pinbreak-mcp` for desktop clients that have a different PATH.

```json
{"mcpServers":{"pinbreak":{"command":"pinbreak-mcp","args":[]}}}
```

For Codex CLI, run `codex mcp add pinbreak -- pinbreak-mcp`. Restart the client after configuration. The server waits for JSON-RPC input when launched directly.

## Try a release review

Ask your agent to identify the public pin `LALux7WpkARY21N7EPPZqijs9P2Bo+RQ97hpPADIcnI=` and compare it with the sole eligible chain key `AsDsH6DMBnTEj6K4uosmcVrMvtb3p1Xvip16zWMoIW8=`. Expect WE6 and zero shared keys. Ask for a device test plan before changing the chain.

- `pinbreak_check_pin` accepts one Base64 SHA-256 `pin` with an optional `sha256/` prefix.
- `pinbreak_compare_pins` counts distinct shared hashes between `pins` and `chain`. Use 1–16 public SPKI hashes per list for a single host and group.
- `pinbreak_release_checklist` accepts an empty object and returns a staging worksheet.

Install the optional [agent skill](skills/pinbreak-certificate-check/SKILL.md) by copying its folder into ~/.agents/skills/ after review. The [release archive](https://github.com/Umair2851/pinbreak-mcp/releases/download/v1.0.0/pinbreak-certificate-check.zip) contains the same folder.

## Limits and sources

This is an offline reference, not a live trust store. The 11 December 2026 [CCADB](https://www.ccadb.org/resources) snapshot covers 8,288 keys, plus nine [Google issuers](https://pinbreak.dev/gts-certificate-rotation) verified on 17 December. No CA match can mean a leaf key. Test the actual release in staging. This tool does not parse builds, contact hosts or determine whether a device connects.

Run `npm test` from a checkout. The MIT licence applies to this free tool. Public certificate data retains its source attribution. The paid [PinBreak archive scanner](https://pinbreak.dev/) and private downloads are separate.
