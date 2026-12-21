export interface DocsSection {
  id: string
  num: string
  shortTitle: string
  title: string
  lead: string
  paragraphs: string[]
  architecturePoints: Array<{ label: string; detail: string }>
  codeBlock?: {
    caption: string
    lines: string[]
  }
}

export const ENGINEERING_DOCS_META = {
  badge: 'UNTETHERED ARCHITECTURE & SYSTEMS REFERENCE',
  lastUpdated: '2026-12-19',
  title: 'Behind the Engineering: Untethered & Untethered IDE',
  subtitle:
    'How we design a model-independent agent runtime, two-surface UX continuity, root-confined workspace transactions, and honest epistemic verification states.',
  axiom:
    'Build a reliable engineering environment around the model instead of relying on the model to behave reliably.',
}

export const ENGINEERING_DOCS_SECTIONS: DocsSection[] = [
  {
    id: 'topology',
    num: '01',
    shortTitle: 'System Topology',
    title: 'Decoupled Two-Surface & Runtime Topology',
    lead: 'Presentation surfaces, API orchestration, state persistence, inference execution, and sandboxed verification operate across isolated trust boundaries.',
    paragraphs: [
      'Untethered separates the public static front door (untethered.pw) from the authenticated application origin (app.untethered.pw). The static apex domain runs on a dedicated edge worker with connect-src none and zero /api/* proxy surface, eliminating cross-surface credential or API exposure.',
      'Inside the application, users enter through Untethered Chat (a low-friction conversational front door) and promote sessions directly into Untethered IDE (a Vue 3 + Vite + Monaco workbench) over a 50-endpoint FastAPI /api/v1 REST and Server-Sent Events (SSE) gateway.',
    ],
    architecturePoints: [
      {
        label: 'Presentation Independence',
        detail:
          'Both Untethered Chat and Untethered IDE consume the same typed /api/v1 REST + SSE state machine rather than embedding orchestration logic in UI components.',
      },
      {
        label: 'Zero-Ingress Origin Posture',
        detail:
          'The orchestrator host exposes zero public inbound TCP ports; authenticated traffic traverses Cloudflare Tunnel to same-origin cookie + HMAC X-Portal-CSRF checks.',
      },
      {
        label: 'Replayable SSE Event Hub',
        detail:
          'Bounded ring buffers stream authoritative state.phase_changed, round.updated, token.delta, and telemetry.updated frames with boot-epoch resync detection.',
      },
    ],
    codeBlock: {
      caption: 'Runtime Trust & Routing Topology',
      lines: [
        'Browser ──► untethered.pw (Static Edge Worker · Strict CSP · Zero API Proxy)',
        '   │',
        '   └──► app.untethered.pw (Same-Origin SPA + /api/v1 Gateway via Outbound Tunnel)',
        '            ├── Persistence: PostgreSQL 16 (Hosted Multi-Tenant) / SQLite WAL (Local Profile A)',
        '            ├── InferenceAdapter: Serverless Modal vLLM (L40S) · External OpenAI-Compatible APIs · Local/SSM llama.cpp',
        '            └── VerificationBroker: Network-Isolated Modal Sandbox (block_network=True) · Python / Node+TS / Shell / PowerShell · HMAC ev2_ Receipts',
      ],
    },
  },
  {
    id: 'inference',
    num: '02',
    shortTitle: 'Inference Portability',
    title: 'Provider-Neutral Inference & Hard Spend Circuit Breakers',
    lead: 'Models evolve every week; workspace permissions, telemetry provenance, and task durability remain stable across providers.',
    paragraphs: [
      'Early experimentation across Hugging Face endpoints, AWS SageMaker containers, and self-managed EC2 GPU instances proved that coupling an agent loop to one provider creates brittle operations and unsustainable idle GPU burn.',
      'Untethered routes all completions through a provider-neutral InferenceAdapter that normalizes streaming deltas, native and structured tool calls, cold-start events (inference.cold_start), and measured TTFT / throughput telemetry. Hosted beta traffic uses scale-to-zero Modal serverless vLLM containers alongside OpenAI-compatible fallback routers, while local Profile A preserves zero-inbound AWS SSM port-forwarded llama.cpp workflows.',
    ],
    architecturePoints: [
      {
        label: 'Cost-Weighted Credit Ledger',
        detail:
          'Every hosted account key tracks atomic credit reservations, settlements, and refunds in PostgreSQL 16 rather than naive request counts.',
      },
      {
        label: 'ACID Global Spend Kill Switch',
        detail:
          'Hard daily and monthly USD ceilings fail closed inside database transactions before dispatching upstream GPU inference.',
      },
      {
        label: 'Separate Context Measurements',
        detail:
          'Model context capacity, configured request budget, cached tokens, and cumulative multi-turn consumption are tracked independently.',
      },
    ],
  },
  {
    id: 'intelligence',
    num: '03',
    shortTitle: 'Context & Routing',
    title: 'Code Intelligence, Retrieval & Bounded Agent Profiles',
    lead: 'Effective engineering assistance depends on assembling the right repository symbols under strict token and loop budgets.',
    paragraphs: [
      'Pasting entire repositories into a prompt wastes context and degrades reasoning. Untethered combines lexical BM25 ranking with structural Tree-sitter AST parsing so read-only exploration locates concrete symbol definitions, call sites, and companion test modules first.',
      'A zero-cost heuristic router and explicit profile selector dispatch tasks across four bounded specialist profiles—Chat, Coder, Reviewer, and Researcher—each governed by an OrchestrationBudget and tool allowlist with delegation depth capped at <= 2.',
    ],
    architecturePoints: [
      {
        label: 'Read-Only Mode Enforcement',
        detail:
          'Ask and Plan modes restrict tool schemas server-side to non-mutating workspace inspection, symbol search, and git status.',
      },
      {
        label: 'Parallel Read Dispatch',
        detail:
          'Independent read-only file and symbol lookups execute concurrently while workspace mutations remain strictly serialized.',
      },
      {
        label: 'Tiered Memory, Cross-Provider Handoff & Skill Tracks',
        detail:
          'Anonymous-first, secret-scrubbed tiered memory imports context from ChatGPT, Claude, or Gemini, pairs with KV-cache prefix-stable Engineering Skill Tracks, and reconciles checkpoints against live disk hashes on continuation.',
      },
    ],
  },
  {
    id: 'confinement',
    num: '04',
    shortTitle: 'Workspace & Continuity',
    title: 'Workspace Confinement, Upload Sanitization & Session Promotion',
    lead: 'Chat and IDE share one continuous session record while enforcing strict per-tenant filesystem isolation.',
    paragraphs: [
      'When a user starts in Untethered Chat and clicks Open in IDE, PATCH /api/v1/sessions/{id} atomically verifies same-owner authorization on both session and project, promotes the session to code_agent, binds the workspace root, and preserves the full conversation and telemetry history.',
      'All file reads, staged edits, and archive imports pass through WorkspaceFilesystem confinement checks. Uploaded .zip repositories traverse a deterministic fail-closed sanitization pipeline before entering a per-user workspace.',
    ],
    architecturePoints: [
      {
        label: 'Fail-Closed Archive Upload Pipeline',
        detail:
          'Enforces archive size, file-count, compression-ratio (zip-bomb), path-traversal, and symlink rejection checks, strips executable bits, and scans for embedded secrets.',
      },
      {
        label: 'SHA-256 Precondition Staging',
        detail:
          'Staged edits record expected pre-image SHA-256 digests so concurrent or stale file modifications fail closed with HTTP 409 STALE_HASH instead of silently overwriting work.',
      },
      {
        label: 'Single-Use Execution Grants',
        detail:
          'Privileged operations require short-TTL, compare-and-swap (CAS) execution grants bound to the operator session, boot epoch, task ID, and payload digest.',
      },
    ],
  },
  {
    id: 'verification',
    num: '05',
    shortTitle: 'Verification & Epistemics',
    title: 'Epistemic State Honesty & Verification Architecture',
    lead: 'Writing a file, parsing its syntax, and proving behavioral correctness are distinct engineering events—and our UI treats them as such.',
    paragraphs: [
      'The most common failure mode in agentic coding tools is allowing an LLM to declare a task finished based on its own prose. Untethered separates model output from runtime state across six backend-authoritative phases: Drafted/Plan (Cyan), Staged/Review (Amber), Executed/Auth (Violet), Verified (Emerald), Failed/Conflict (Red), and Unverified/Unavailable (Slate).',
      'Under the hood, VerificationPlanner inspects repository manifests to plan language-appropriate syntax, lint, typecheck, and behavioral test checks executed through our Phase 2-verified, network-isolated (block_network=True) Modal Sandbox Verification Broker across Python (pytest, ruff, mypy), Node/TypeScript (node, tsc, vitest), Shell (shellcheck), and PowerShell (pwsh)—recording HMAC-signed ev2_ provenance receipts enforced by fail-closed completion gates.',
    ],
    architecturePoints: [
      {
        label: 'Granular File & Check Classifications',
        detail:
          'Distinguishes WRITE_SUCCEEDED, READBACK_VERIFIED, syntax validation, static linting, and behavioral test receipts—never conflating WAIVED with VERIFIED.',
      },
      {
        label: 'Guided Repair Loop',
        detail:
          'Failed checks enter a structured Diagnose -> Propose -> Operator Approve -> Apply -> Re-verify cycle rather than an unbounded autonomous edit loop.',
      },
      {
        label: 'Phase 2-Verified Multi-Language Sandbox Broker',
        detail:
          'Network-isolated (block_network=True) Modal Sandbox runners execute Python (pytest, ruff, mypy), Node/TypeScript (node, tsc, vitest), Shell (shellcheck), and PowerShell (pwsh) checks and emit HMAC-signed ev2_ provenance receipts gated by fail-closed TaskCompletionGate checks.',
      },
    ],
  },
  {
    id: 'security',
    num: '06',
    shortTitle: 'Security & Privacy',
    title: 'Anonymous Identity, Tenant Isolation & Honest Data Boundaries',
    lead: 'Designed for zero personal-identity collection while stating exact cryptographic and plaintext processing boundaries.',
    paragraphs: [
      'Untethered uses high-entropy (>=128-bit) anonymous account keys (pak_...) revealed once at creation. No email address or OAuth profile is collected, and only the SHA-256 digest of the account key is persisted.',
      'Every project, session, message, checkpoint, memory record, and quota ledger entry is scoped by owner_id with automated cross-tenant isolation tests. Because language models require cleartext tokens at inference time, we state plainly that prompts and active context are processed in plaintext by the Untethered orchestrator and active inference host during execution—and provide immediate self-serve Delete My Data account purging.',
    ],
    architecturePoints: [
      {
        label: 'Defense-in-Depth Browser Auth',
        detail:
          'HttpOnly, Secure, SameSite=Lax session cookies paired with Sec-Fetch-Site validation, strict Origin matching, and HMAC-SHA256 X-Portal-CSRF headers.',
      },
      {
        label: 'Abuse & Enumeration Controls',
        detail:
          'Cloudflare Turnstile human verification before key issuance, per-IP rate limiting, and secret-scrubbed SSE/log pipelines.',
      },
      {
        label: 'Self-Serve Cryptographic Purge',
        detail:
          'POST /api/v1/account/purge deletes workspace directories, sessions, messages, checkpoints, and account records in one authenticated action.',
      },
    ],
  },
]
