# UNTethered AI

**Verified, fail-closed AI engineering workspace — Untethered Chat & Untethered IDE.**

- **Website & Docs:** https://untethered.pw
- **Web Application:** https://app.untethered.pw
- **Support:** `help@untethered.pw`

> **Repository Scope:** This public repository hosts the **Untethered Landing & Documentation site** (`landing/`), public architecture decision records (`docs/architecture/`), and the public product roadmap (`ROADMAP.md`). The core multi-tenant backend, inference orchestration, and billing source code remain in private organization repositories.

---

## What Untethered Builds

Untethered is an engineering-first AI coding platform designed around **provable execution, strict workspace containment, and transparent unit economics**:

- **Untethered Chat & Untethered IDE:** Vue 3 + Vite + Monaco workspace with mobile-responsive Chat and laptop-focused IDE workflows.
- **Fail-Closed Workspace Instruction Harness:** Deterministic instruction precedence (`AGENTS.md`, `HARNESS.md`, `.cursor/rules/`, `.gemini/`, `.github/copilot-instructions.md`) with prompt-injection neutralization and symlink containment.
- **Sandboxed Multi-Language Verification Broker:** Isolated `--network=none` OCI & Modal Sandboxes with hard memory bounds, anti-spoofing output parsers, and HMAC-signed (`ev2_`) verification provenance.
- **Prefix-Cached Serverless GPU Serving:** Scale-to-zero Modal vLLM tiers (`L40S` flagship & `L4` fast tier) achieving >98% KV-cache prefix hit rates on frozen native `SkillTrack`s, plus zero-storage ephemeral BYOK.
- **Default-Deny Security & 7-Gate MCP:** Single-use argument-bound execution grants, zero-storage BYOK, and fail-closed `sandboxed_mcp` execution gating.

---

## Repository Structure

```text
untethered-public/
├── landing/                  # Vue 3 + Vite marketing & /docs site (untethered.pw)
├── docs/
│   └── architecture/         # Public ADRs & architecture specifications
├── ROADMAP.md                # Shipped milestones & 2027 platform roadmap (macOS & Android)
└── LICENSE                   # MIT for public landing/docs; core platform proprietary
```

## Running the Landing & Docs Site Locally

```bash
cd landing
npm install
npm run dev
```

For production builds and checks:

```bash
npm run typecheck
npm run test:unit
npm run build
```

## Contact & Security

- General & product support: `help@untethered.pw`
- Public engineering updates & architecture deep-dives: see [ROADMAP.md](./ROADMAP.md)
