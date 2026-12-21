# UNTethered AI — Public Product Roadmap (2026–2027)

## Shipped in 2026 (Live at `untethered.pw` & `app.untethered.pw`)

- **Core Workspace & Verification:** Vue 3 + Vite + Monaco SPA, symbol-anchored patching (`replace_symbol` / `insert_symbol`), crash-safe checkpoints, and isolated `--network=none` / Modal verification sandboxes with HMAC `ev2_` provenance.
- **Serverless GPU Serving & KV-Cache Optimization:** Scale-to-zero Modal vLLM (`L40S` & `L4`), CPU-only volume pre-seeding (`ADR-001`), and `9` prefix-stable native `SkillTrack`s achieving `98%+` KV-cache hit rates.
- **Security & Multi-Tenancy:** Single-use CAS execution grants, zero-storage ephemeral BYOK, 7-gate `sandboxed_mcp` architecture, Cloudflare Edge AI Help Concierge, and mobile-responsive Chat with laptop-focused IDE gating.

---

## 2027 Q1–Q2 Roadmap

### 1. Native Desktop & Mobile Clients
- **macOS Native IDE Agent:** Local-first macOS companion app with OS-level filesystem/network sandboxing, deterministic `PreToolUse` policy hooks, and seamless handoff to Untethered Cloud sandboxes.
- **Android Companion App:** Mobile-first Untethered Chat, real-time approval notifications for running cloud tasks, diff review, and voice/quick-capture workflows.

### 2. Advanced Agentic Capabilities (Read → Build → Publish)
- **Code Execution Over MCP:** Programmatic sandboxed MCP tool execution to drastically reduce tool-definition and intermediate-result token overhead.
- **Hybrid Contextual Code Retrieval:** Combining existing Tree-sitter AST + BM25 search with contextual embeddings and reranking for large monorepos.
- **Long-Running Autonomous Harnesses:** Initializer/worker cross-session progress ledgers with automated self-verification and evaluator-optimizer loops.
- **Structured Outputs & Faithfulness Evals:** Grammar/JSON-Schema constrained decoding for deterministic tool/plan generation and automated LLM-as-a-Judge regression suites.

### 3. Platform Scale & Privacy
- **Horizontal Multi-Worker Control Plane:** Distributed SSE fan-out and rate limiting beyond single-node capacity.
- **Client-Side End-to-End Encrypted Chat History:** Zero-knowledge opt-in encryption for sensitive engineering sessions.
- **Agentic Support Automation:** Webhook-driven support triage for `help@untethered.pw` backed by Untethered's Edge Knowledge Base with human-in-the-loop escalation.
