# AI Coding Portal — Vue 3 + Vite Frontend & Python API Gateway Architecture

**Document ID:** `ARCH-VUE-GATEWAY-001`  
**Date:** 2026-11-27  
**Target Branch:** `feat/vue-vite-workspace-ui` (branched from `main` @ `c44949c271c900c5f065f8e158569fdcb8c45e43`)  
**Status:** Milestones 1–5 Qualified (`portal_api/` Gateway + `frontend/` Vue 3 IDE, On-Demand Monaco Bundle Splitting & Live Operational Qualification)  
**Related Documents:**
- [`reports/FRONTEND_MODERNISATION_AUDIT.md`](../../reports/FRONTEND_MODERNISATION_AUDIT.md)
- [`reports/MILESTONE_0_RECONCILIATION_REPORT.md`](../../reports/MILESTONE_0_RECONCILIATION_REPORT.md)
- [`reports/MILESTONE_1_API_GATEWAY_REPORT.md`](../../reports/MILESTONE_1_API_GATEWAY_REPORT.md)
- [`reports/MILESTONE_2_FRONTEND_FOUNDATION_REPORT.md`](../../reports/MILESTONE_2_FRONTEND_FOUNDATION_REPORT.md)
- [`reports/MILESTONE_3_IDE_INTERACTION_REPORT.md`](../../reports/MILESTONE_3_IDE_INTERACTION_REPORT.md)
- [`reports/MILESTONE_4_OPERATIONAL_INTEGRATION_REPORT.md`](../../reports/MILESTONE_4_OPERATIONAL_INTEGRATION_REPORT.md)
- [`reports/MILESTONE_5_OPERATIONAL_QUALIFICATION_REPORT.md`](../../reports/MILESTONE_5_OPERATIONAL_QUALIFICATION_REPORT.md)
- [`docs/architecture/API_V1_CONTRACT_MATRIX.md`](./API_V1_CONTRACT_MATRIX.md)
- [`docs/architecture/api_v1_contract.json`](./api_v1_contract.json)
- [`docs/architecture/VUE_UI_DESIGN_SPECIFICATION.md`](./VUE_UI_DESIGN_SPECIFICATION.md)

---

## 1. Architectural Principles & Coexistence Strategy

1. **Python Backend Remains Authoritative:** All agent orchestration, context compaction, workspace path confinement, SHA-256 mutation preconditions, single-use operator authorization grants, verification planning/execution, and checkpoint reconciliation remain in Python. The Vue 3 client is a pure state consumer and intent dispatcher; it never implements shadow permission checks or direct filesystem access.
2. **Decoupled Service Boundary (No Gradio Callback Coupling):** Vue 3 communicates exclusively with a dedicated Python **FastAPI Application Service & SSE Event Gateway** (`/api/v1/*`), never with Gradio's internal `/gradio_api/queue/join` or `demo.fns` machinery.
3. **Zero-Regression Gradio Preservation:** `app.py` remains untouched as a runnable reference implementation (`python app.py` on `127.0.0.1:7860`) until the Vue 3 workspace passes functional and security parity qualification.
4. **Fail-Closed Security Inheritance:** Every security control established through Phase 6D Stage 1 (`AuthStateStore` WAL `BEGIN IMMEDIATE`, `(boot_epoch, key_id)` token binding, local POSIX storage preconditions, same-origin CSRF checks, `WorkspaceFilesystem` confinement, and secret redaction) is enforced identically or more strictly at the `/api/v1` gateway.

```mermaid
flowchart TB
    subgraph Client["Vue 3 + Vite Workspace Client (frontend/)"]
        Shell["IDE Shell (4 Collapsible Regions)\nTailwind CSS v4 + Execution-Phase CSS Variables"]
        Monaco["Monaco Editor + DiffEditor\nLazy-Loaded Core & Scoped Language Chunks"]
        Console["Read-Only Diagnostics Console (Native Vue DOM)\nStructured Execution, Verification & Broker Output"]
        Stores["Pinia Domain Stores\nauth · workspace · editor · session · agent · diff · verification · settings"]
        Transport["Typed API Client (fetch + EventSource SSE)\nSame-Origin Cookie + X-Portal-CSRF + Last-Event-ID"]
    end

    subgraph Gateway["Python FastAPI API & Event Gateway (portal_api/)"]
        SecMW["Security Middleware Stack\nTrustedHost · Empty CORS · Origin/Sec-Fetch-Site + CSRF · Cookie Auth"]
        REST["Versioned REST Controllers (/api/v1/*)\nPydantic v2 Request/Response Schemas"]
        SSEHub["Session SSE Broker (/api/v1/sessions/{id}/events)\nBounded Ring Buffer + Monotonic Event IDs"]
        Facade["Framework-Neutral Service Facade\nExtracts TaskExecution & run_chat hooks without importing gr.Blocks"]
    end

    subgraph Engine["Existing Authoritative Python Engineering (Unchanged Core)"]
        Auth["auth_state_store.py + tool_hardening.py\nAuthStateStore · OperatorAuthManager · MutationLedger"]
        WS["workspace_tools.py + workbench_inspector.py + git_transactions.py\nWorkspaceFilesystem · QuarantineManager · Unified Diffs"]
        Intel["code_retrieval.py + bm25_retrieval.py + tree_sitter_parser.py + workspace_harness.py"]
        Verif["verification_engine.py + execution_broker.py + sandbox_backend.py + task_completion_gate.py"]
        Repair["correction_controller.py + session_store.py + task_recovery.py + workflow_orchestrator.py"]
        Infer["inference_adapter.py + inference_telemetry.py\nllama.cpp · AWS SSM EC2 Tunnel · SageMaker · HuggingFace"]
    end

    Shell --> Monaco & Console
    Shell <--> Stores <--> Transport
    Transport -->|HTTPS/HTTP Same-Origin JSON| REST
    SSEHub -->|text/event-stream SSE| Transport
    SecMW --> REST & SSEHub
    REST & SSEHub --> Facade
    Facade --> Auth & WS & Intel & Verif & Repair & Infer
```

---

## 2. Approved Frontend Technology Stack

| Layer | Selected Technology | Architectural Role & Security Constraints |
|---|---|---|
| **Application Framework** | **Vue 3.5+ (`<script setup lang="ts">`)** | Reactive component composition, fine-grained DOM updates during high-frequency token/tool streaming without full-tree re-renders. |
| **Build & Dev Server** | **Vite 6** | Sub-second HMR in development (`127.0.0.1:5173`) with same-origin `/api` proxy to FastAPI (`127.0.0.1:7861`); static asset bundle (`frontend/dist/`) served directly by FastAPI in production Profile A. |
| **Type Safety** | **TypeScript 5 (`strict: true`)** | Shared OpenAPI-derived TypeScript interfaces mirrored 1:1 from FastAPI Pydantic v2 models (`api/types.ts`). Prohibits untyped `any` across API payloads. |
| **Code & Diff Editor** | **Monaco Editor (`monaco-editor`)** | Multi-tab code viewing/editing, syntax highlighting, Go-to-Symbol integration (`list_symbols`/`get_symbol`), and native side-by-side/inline `DiffEditor` for staged mutations and repair proposals. Lazy-loaded on first opened file/diff tab (`edcore.main` + 16 scoped language contributions + Vite Web Workers; zero CDN network calls and zero `modulepreload` cost on `/login` or empty shell load). |
| **Diagnostics Console** | **Native Vue 3 Read-Only Console (`BottomWorkspaceDock.vue`)** | **Stage 1 Scope:** Strictly **read-only Output, Problems, Verification & Execution Diagnostics Console** rendering structured authoritative events and broker output without bundling a PTY emulator (`xterm.js` omitted while `interactive_terminal_enabled=false`). **No interactive shell or PTY endpoint is exposed in Stage 1.** |
| **State Management** | **Pinia** | Modular, typed stores (`useAuthStore`, `useWorkspaceStore`, `useEditorStore`, `useSessionStore`, `useAgentStreamStore`, `useMutationReviewStore`, `useVerificationStore`, `useInfraStore`) hydrated from authoritative backend snapshots. |
| **Live Event Transport** | **REST + Server-Sent Events (SSE)** | **Approved Transport:** Typed REST (`POST`/`GET`/`PUT`/`DELETE`) for commands, approvals, waivers, and file reads; unidirectional SSE (`GET /api/v1/sessions/{session_id}/events`) for live assistant token deltas, structured round/tool transitions, verification log lines, and telemetry updates. |
| **Styling Foundation** | **Tailwind CSS v4 + CSS Custom Properties** | **Approved Styling:** Utility classes for high-density IDE Flexbox/Grid panels paired with root semantic CSS custom properties (`--portal-bg-*`, `--portal-accent-*`) driven by verified backend execution phase. |
| **Iconography** | **`lucide-vue-next`** | Crisp `16px`/`18px` (`1.5px` stroke) monochrome developer icons across activity bar, file tree, tabs, timeline badges, and status bar. |

---

## 3. Backend Decoupling & Implemented Gateway Package (`portal_api/`)

As verified in [`reports/FRONTEND_MODERNISATION_AUDIT.md`](../../reports/FRONTEND_MODERNISATION_AUDIT.md), 44 of 45 original Python files already had zero Gradio dependencies. In Milestone 1, three narrow, non-breaking Python extractions and the standalone `portal_api/` package were implemented and qualified while keeping `app.py` 100% operational:

1. **Extracted `TaskExecution` into framework-free [`task_execution_model.py`](../../task_execution_model.py)** and re-exported `TaskExecution` in `app.py`:
   - Eliminates `task_recovery.py:810`'s `from app import TaskExecution` reverse dependency (`AUD-07`) so `portal_api` runs with zero `gradio` or `app` imports in `sys.modules`.
2. **Added HTTP principal & CSRF helpers on `OperatorAuthManager` in [`tool_hardening.py`](../../tool_hardening.py) (plus `"http_authenticated_session"` in [`auth_state_store.py`](../../auth_state_store.py)):**
   - `issue_principal_for_http_request()` validates `PORTAL_BROWSER_COOKIE_NAME` (`portal_auth_session`) directly through `AuthStateStore.validate_browser_session()` (closing `AUD-01` across both HTTP and Gradio) and mints an operation-scoped `OperatorPrincipal` bound to `(boot_epoch, key_id, session_id)`.
   - `derive_csrf_token()` and `verify_csrf_token()` derive and constant-time verify session-bound `X-Portal-CSRF` tokens via `get_subkey("csrf_header")`.
3. **Unified `AI_CODING_PORTAL_DATA_DIR` resolution via `resolve_portal_storage_paths()` (`AUD-03`):**
   - Resolves `auth_state.sqlite3`, `portal.sqlite3`, and `portal.api.instance.lock` inside the same `0700`-verified local POSIX directory.

### Implemented `portal_api/` Module Layout

```text
portal_api/
├── __init__.py      # Public package exports (create_api_app, PortalApiConfig, PortalServiceFacade, SessionEventHub)
├── __main__.py      # Standalone Profile A launcher (`python -m portal_api` on http://127.0.0.1:7861)
├── config.py        # PortalApiConfig with Stage 1 fail-closed capability defaults
├── errors.py        # Deterministic JSON envelopes (`ok_response`, `error_response`) with secret redaction
├── schemas.py       # Strict Pydantic v2 (`extra="forbid"`) request models
├── security.py      # PortalApiSecurityMiddleware, path sanitization, Origin/Sec-Fetch-Site, CSRF, LoginRateLimiter
├── sse.py           # SessionEventHub (`deque` ring buffer, `<boot_epoch>:<seq>` Last-Event-ID replay, phase state)
├── services.py      # PortalServiceFacade bridging all 7 endpoint domains to authoritative backend modules
└── app.py           # FastAPI application factory (`create_api_app`, 42 REST/SSE endpoints across 38 unique paths, OpenAPI disabled)
```

---

## 4. Security, Authentication, CORS & CSRF Architecture

### 4.1 Authentication & Browser Session Lifecycle (`Profile A`)

- **Operator Login (`POST /api/v1/auth/login`):**
  - Accepts `{ username, password }` over same-origin JSON `POST`.
  - Calls `OperatorAuthManager.create_browser_session()`, rotating any prior active browser session in `AuthStateStore` (`auth_browser_sessions`, SHA-256 hashed cookie token, `(boot_epoch, key_id)` bound).
  - Sets `Set-Cookie: portal_auth_session=<token>; HttpOnly; SameSite=Lax; Path=/` (plus `Secure` when TLS Profile C is enabled) and returns `{ ok: true, operator_id, boot_epoch, csrf_token, capabilities }`.
- **Operator Logout (`POST /api/v1/auth/logout`):**
  - Atomically revokes all browser sessions, ephemeral action principals, and unconsumed `ISSUED` execution grants via `OperatorAuthManager.logout_operator()` (`GET /api/v1/auth/logout` returns `405 Method Not Allowed`).
- **Session Probe & Capability Discovery (`GET /api/v1/auth/session` & `GET /api/v1/auth/capabilities`):**
  - Returns current authentication state plus explicit server-enforced stage flags (`stage_profile: "stage1_profile_a"`, `act_mode_enabled: false`, `interactive_chat_mutation_approval: false`, `repair_proposal_apply_enabled: true`, `waiver_authorization_enabled: true`, `quarantine_release_enabled: false`, `destructive_delete_enabled: false`, `interactive_terminal_enabled: false`).
  - **UI Contract:** Every button in Vue 3 binds its disabled state and tooltip explanation to `capabilities` — eliminating silent/unwired UI controls (`AUD-04`).

### 4.2 Same-Origin Deployment, CORS & Double-Layer CSRF Defense

- **No Cross-Origin Browser Access Required:**
  - **Development:** Vite dev server binds strictly to `127.0.0.1:5173` and proxies `/api/*` same-origin to `uvicorn` on `127.0.0.1:7861` (forwarding `Host`, `Origin`, and `Cookie`).
  - **Production (Profile A):** FastAPI serves both `/api/v1/*` and compiled static assets from `frontend/dist/` on a single loopback origin (`127.0.0.1:7861`, or `7860` when selected).
  - Consequently, `CORSMiddleware` remains **strict default-deny** (`allow_origins=[]`, `allow_credentials=False`).
- **CSRF Defense-in-Depth on All Mutating Methods (`POST`, `PUT`, `PATCH`, `DELETE`):**
  1. **Fetch Metadata & Origin Check:** Rejects any request where `Sec-Fetch-Site` is present and not `same-origin`, or where `Origin` (with `Referer` fallback) does not match `Host` (`403 CSRF_ORIGIN_MISMATCH`).
  2. **Per-Session CSRF Header (`X-Portal-CSRF`):** Derived via HMAC-SHA256 (`derive_domain_subkey("csrf_header")`) over `(cookie_token_sha256, boot_epoch, key_id)`. Required on all authenticated state-changing requests (`403 CSRF_TOKEN_INVALID`), while `EventSource` (`GET /api/v1/sessions/{id}/events`) remains standard same-origin `GET` with `HttpOnly` cookie authentication.
- **Trusted Host & Path Sanitization:** Inherits `TrustedHostMiddleware` (`["127.0.0.1", "localhost"]`) and raw-path traversal/null-byte sanitization (`400 MALFORMED_PATH`).

---

## 5. Versioned REST API Contract (`/api/v1`)

All REST endpoints return JSON using a deterministic envelope:
- **Success:** `{ "ok": true, "data": { ... }, "request_id": "req_..." }`
- **Error:** `{ "ok": false, "error": { "code": "...", "category": "...", "message": "...", "retryable": false, "details": {} }, "request_id": "req_..." }`

### 5.1 Authentication & System Capabilities

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `POST /api/v1/auth/login` | Authenticate `local_operator`, set `HttpOnly` session cookie, return `csrf_token` + `capabilities`. | `OperatorAuthManager.create_browser_session` |
| `POST /api/v1/auth/logout` | Revoke browser session, action principals, and `ISSUED` grants; clear cookie. | `OperatorAuthManager.logout_operator` |
| `GET /api/v1/auth/session` | Validate active session cookie, `boot_epoch`, and `csrf_token`. | `OperatorAuthManager.validate_browser_cookie` |
| `GET /api/v1/auth/capabilities` | Report active Phase/Stage security gates, sandbox backend availability, and feature flags. | Policy config + `VerificationRouter` probe |

### 5.2 Projects, Secure Workspace Explorer & Code Intelligence

All workspace endpoints enforce `validate_identifier(project_id, "project")` and route exclusively through `WorkspaceFilesystem` (closing `AUD-02` raw-file read bypass).

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `GET /api/v1/projects` | List registered projects and active workspace metadata. | `SessionStore.list_projects` |
| `POST /api/v1/projects` | Register an existing local directory (`root_path`, optional `name`). | `SessionStore.register_project` |
| `GET /api/v1/projects/{project_id}/tree` | List single directory level (`?path=.`), returning directories, files, breadcrumbs, and blocked symlink/sensitive entries. | `workbench_inspector.explore_workspace_directory` -> `WorkspaceFilesystem.list_files` |
| `GET /api/v1/projects/{project_id}/file` | Read UTF-8 file (`?path=...&start_line=1&line_count=500`), returning `content` (secret-redacted), `sha256`, `total_lines`, `truncated`, `language`. | `WorkspaceFilesystem.read_file` + `redact_content_secrets` |
| `POST /api/v1/projects/{project_id}/search` | Hybrid lexical/BM25 + structural symbol search across workspace (`query`, `limit`). | `WorkspaceFilesystem.search_code` / `retrieve_context` |
| `GET /api/v1/projects/{project_id}/symbols` | List AST/Tree-sitter symbols for a file (`?path=...`) to power Monaco outline & breadcrumbs. | `WorkspaceFilesystem.list_symbols` |
| `GET /api/v1/projects/{project_id}/git/status` | Read-only Git branch, HEAD SHA, and working-tree file status (secret-redacted). | `ReadOnlyMcpGitClient` / `GitMutationCoordinator` |
| `GET /api/v1/projects/{project_id}/harness` | Inspect loaded `AGENTS.md` / `HARNESS.md` instruction manifest, hashes, and override warnings. | `WorkspaceInstructionResolver` |

### 5.3 Sessions, Messages & Crash-Safe Task Recovery

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `GET /api/v1/sessions` | List sessions filtered by `?type=code_agent|chat` and `?project_id=...`. | `SessionStore.list_sessions` |
| `POST /api/v1/sessions` | Create a new session bound to `project_id`, `execution_mode`, `base_url`, and `model_id`. | `SessionStore.create_session` |
| `GET /api/v1/sessions/{session_id}` | Fetch session metadata, message history, and latest reconciled checkpoint summary. | `SessionStore.get_session` + `get_messages` |
| `PATCH /api/v1/sessions/{session_id}` | Rename session, update `execution_mode` (`ask`/`plan`/`act`), or explicitly bind model/provider. | `SessionStore.rename_session` / `update_session_execution_mode` |
| `PUT /api/v1/sessions/{session_id}/mode` | Dedicated alias to switch `execution_mode` (`ask` / `plan` / `act`) with server-side validation. | `SessionStore.update_session_execution_mode` |
| `GET /api/v1/sessions/{session_id}/checkpoints` | List durable task checkpoints recorded for this session. | `SessionStore.list_task_checkpoints` |
| `POST /api/v1/sessions/{session_id}/checkpoints/{task_id}/inspect` | Reconcile checkpoint hashes and `operation_journal` against current disk state (read-only). | `task_recovery.reconcile_task_checkpoint` |
| `POST /api/v1/sessions/{session_id}/checkpoints/{task_id}/resume` | Restore a verified recoverable checkpoint into session state (enforces `SESSION_MISMATCH` & `SESSION_PROJECT_MISMATCH`). | `task_recovery.reconstruct_task_execution` |

### 5.4 Agent Task Submission, Streaming & Cancellation

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `POST /api/v1/sessions/{session_id}/tasks` | Submit a new `Code Agent` or `Chat` turn (`message`, `execution_mode`, generation budget overrides). Enforces `SESSION_PROJECT_MISMATCH`, `SESSION_CONFLICT` (`expected_message_seq`), and active Stage mode policy before dispatching to worker pool. Returns `202 Accepted` with `{ task_id, stream_url }`. | `run_chat` / `chat` via service facade |
| `POST /api/v1/sessions/{session_id}/tasks/{task_id}/cancel` | Signal cooperative `cancel_event` (`threading.Event`) for the active task on `session_id`. | `stop_active_task` |
| `GET /api/v1/tasks/{task_id}` | Retrieve authoritative `TaskExecution` snapshot, `reconcile_timeline()` rounds, and completion gate evaluation. | `TaskExecution` + `reconcile_timeline` |

### 5.5 Change Review, Mutation Approval & Editor Staging

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `GET /api/v1/tasks/{task_id}/diffs` | Return structured diff items (`item_id`, `path`, `tool_name`, `status`, `change_type`, `expected_sha256`, `current_sha256`, `stale_reason`, `added_lines`, `deleted_lines`, `diff`, `original_content`, `proposed_content`) for Monaco `DiffEditor`. Strictly read-only. | `workbench_inspector.collect_task_diff_items` |
| `POST /api/v1/tasks/{task_id}/mutations/{operation_id}/approve` | Approve a specific pending/staged mutation bound to `(task_id, session_id, operation_id, expected_sha256, proposal_digest)` using a server-authenticated `OperatorPrincipal`. *(Gated by `capabilities.interactive_chat_mutation_approval` — fail-closed `403` in Stage 1 until Stage 4).* | `OperatorAuthManager` + `MutationCommitCoordinator` |
| `POST /api/v1/tasks/{task_id}/mutations/{operation_id}/reject` | Reject a pending mutation and record `"rejected"` in `MutationLedger`. *(Gated alongside Stage 4 interactive mutation policy).* | `MutationLedger.record(..., status="rejected")` |
| `POST /api/v1/projects/{project_id}/stage-edit` | Stage an operator edit from Monaco (`path`, `content`, `expected_sha256`) into a bounded staged proposal for diff review and syntax check without mutating the target file until explicitly authorized in Stage 4+. | `WorkspaceFilesystem` staging + `validate_syntax_and_consistency` |

### 5.6 Verification Broker, Waivers & Self-Correction Loop

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `GET /api/v1/projects/{project_id}/verification/plan` | Inspect detected languages, available adapters/tools, and planned verification items (`plan-only`, zero code execution). | `ProjectVerificationEngine.plan_verification` |
| `POST /api/v1/tasks/{task_id}/verification/run` | Execute allowlisted verification (`task_def_id`, `target_path`, `extra_flags`, `preferred_backend`), streaming output lines to the session SSE channel for `xterm.js` and persisting snapshot-bound `VerificationRunRecord`. *(Subject to active Stage capability gate).* | `VerificationRouter` / `ExecutionBroker` |
| `POST /api/v1/tasks/{task_id}/waivers` | Record an explicit human operator waiver (`requirement`, `reason >= 5 chars`) using ephemeral `OperatorPrincipal` + single-use `ServerWaiverToken` consumed atomically in `AuthStateStore`. Never labeled `PASSED`/`VERIFIED`. | `TaskCompletionGate` + `AuthStateStore.consume_waiver_token_atomically` |
| `POST /api/v1/tasks/{task_id}/repairs/diagnose` | Step 1: Attribute latest verification failure into structured `FailureAnalysisReport`. | `CorrectionController.start_correction_cycle` |
| `POST /api/v1/tasks/{task_id}/repairs/propose` | Step 2: Generate minimal bounded `RepairProposal` with canonical SHA-256 `proposal_digest` (zero disk mutation). | `CorrectionController` |
| `POST /api/v1/tasks/{task_id}/repairs/approve` | Step 3: Issue `ServerApprovalToken` and atomically mint single-use execution grant (`Option A` `BEGIN IMMEDIATE` in `AuthStateStore`). | `OperatorAuthManager.consume_approval_token_and_mint_repair_grant` |
| `POST /api/v1/tasks/{task_id}/repairs/apply` | Step 4: Consume execution grant under `repair_controller.lock`, write `operation_journal`, atomically apply repair, and verify post-write hashes. | `CorrectionController.apply_approved_repair` |
| `POST /api/v1/tasks/{task_id}/repairs/reverify` | Step 5: Re-run verification against repaired workspace *(fail-closed `403` in Stage 1 Profile A until Stage 4 subprocess dispatch is enabled)*. | `VerificationRouter` |

### 5.7 Inference Settings, Telemetry & EC2 AWS SSM Tunnel

| Method & Path | Purpose | Backend Authority |
|---|---|---|
| `GET /api/v1/inference/ec2/presets` | List `EC2_QUALIFIED_INSTANCES` presets and current `EC2InferenceController` tunnel/lease status. | `EC2InferenceController.get_status` + `WorkbenchLeaseCoordinator` |
| `POST /api/v1/inference/ec2/start` | Boot approved EC2 GPU instance, poll SSM `Online`, open `127.0.0.1:8088 -> 8080`, and probe `/health` + `/v1/models`. | `EC2InferenceController.start` |
| `POST /api/v1/inference/ec2/stop` | Lease-aware stop of EC2 GPU instance and SSM port-forwarding tunnel. | `EC2InferenceController.stop` |
| `POST /api/v1/inference/ec2/refresh` | Query live EC2 state, SSM `PingStatus`, and local tunnel health. | `EC2InferenceController.refresh_live_status` |
| `GET /api/v1/sessions/{session_id}/telemetry` | List persisted `InferenceTelemetryEvent.v1` records with explicit provenance tags (`provider_reported`, `locally_measured`, `calculated_estimate`, `configured`, `runtime_confirmed`). | `SessionStore.list_inference_telemetry` |

---

## 6. Live Event Streaming Specification (Server-Sent Events)

### 6.1 Endpoint & Reconnection Protocol

- **Endpoint:** `GET /api/v1/sessions/{session_id}/events`
- **Content-Type:** `text/event-stream; charset=utf-8` (`Cache-Control: no-cache`, `X-Accel-Buffering: no`)
- **Authentication:** `portal_auth_session` `HttpOnly` cookie validated on stream open and re-checked on every heartbeat (`15s` interval) so `POST /api/v1/auth/logout` terminates open SSE streams within at most one heartbeat or immediate pub/sub signal.
- **Bounded Replay & Reconnection:**
  - Each session stream maintains an in-memory bounded ring buffer (`512` events) indexed by monotonic `id: <seq>`.
  - On transient disconnect, browser `EventSource` automatically reconnects with `Last-Event-ID: <seq>`.
  - If `<seq>` is still within the ring buffer, the gateway replays missed events seamlessly; if `<seq>` fell behind the buffer window (or after server restart / `boot_epoch` change), the gateway emits `event: stream.resync_required` instructing Pinia to call `GET /api/v1/sessions/{session_id}` and `GET /api/v1/tasks/{task_id}` to reconcile authoritative state.

### 6.2 Canonical SSE Event Schema

Every SSE frame carries `id: <seq>`, `event: <type>`, and JSON `data` containing `{ task_id, session_id, seq, timestamp, payload }` (all strings passed through `redact_sensitive` / `redact_content_secrets` before emission):

| Event Name | Payload Fields | Frontend Store Consumer |
|---|---|---|
| `stream.connected` | `{ boot_epoch, active_task_id, execution_phase }` | `useAuthStore`, `useAgentStreamStore` |
| `state.phase_changed` | `{ execution_phase: "idle" \| "plan" \| "review" \| "auth" \| "verified" \| "failure" \| "unknown", reason, source }` | Root theme token controller (`data-execution-state`) — **strictly driven by backend facts, never model prose** |
| `task.lifecycle` | `{ status, canonical_status, execution_mode, round_index, round_limit }` | `useAgentStreamStore` |
| `round.updated` | `{ round_index, phase, status, authoritative: boolean }` | `useAgentStreamStore` (Execution Timeline) |
| `token.delta` | `{ round_index, delta_text }` | `useAgentStreamStore` (Streaming assistant message buffer) |
| `tool.call` | `{ round_index, call_id, tool_name, status, safe_arguments, duration_ms, result_summary }` | `useAgentStreamStore` (Structured `ToolCallCard` — live even before `run_chat` exits!) |
| `mutation.updated` | `{ item_id, path, status, added_lines, deleted_lines, stale_reason }` | `useMutationReviewStore` (Badge counter & auto-refresh of Diff Inspector) |
| `verification.log` | `{ execution_id, stream: "stdout" \| "stderr" \| "system", chunk }` | `useVerificationStore` -> `xterm.js` read-only console |
| `verification.completed` | `{ execution_id, task_def_id, status, verification_status, snapshot_id, duration_ms, diagnostic_summary }` | `useVerificationStore` & `useAgentStreamStore` |
| `telemetry.updated` | `{ model, model_provenance, endpoint, ttft_ms, ttft_provenance, prompt_tokens, completion_tokens, token_provenance, elapsed_s }` | `useAgentStreamStore` (Status bar & Telemetry Bento card) |
| `stream.resync_required` | `{ reason }` | Triggers full REST state reconciliation |
| `ping` | `{ ts }` | Connection liveness indicator |

---

## 7. Planned `frontend/` Source Organization (For Future Implementation Stage)

```text
frontend/
├── index.html
├── package.json                  # Created only after architecture approval
├── tsconfig.json
├── vite.config.ts                # Loopback 127.0.0.1:5173 + same-origin /api proxy
└── src/
    ├── main.ts
    ├── App.vue
    ├── styles/
    │   └── tokens.css            # Graphite foundations & [data-execution-state] variables
    ├── api/
    │   ├── types.ts              # Strict TS mirrors of FastAPI /api/v1 Pydantic models
    │   ├── client.ts             # Fetch wrapper (CSRF header, 401/403 handling, typed errors)
    │   └── sse.ts                # EventSource manager with Last-Event-ID & resync hook
    ├── stores/
    │   ├── auth.ts               # Operator session, capabilities, boot_epoch
    │   ├── workspace.ts          # Projects, directory tree, search, symbols, harness
    │   ├── editor.ts             # Open file tabs, Monaco models, dirty/staged state, SHA-256
    │   ├── session.ts            # Sessions, message history, checkpoints
    │   ├── agentStream.ts        # Active task, rounds, tool cards, live tokens, phase state
    │   ├── mutationReview.ts     # Staged/committed/rejected diffs, conflict banners
    │   ├── verification.ts       # Broker runs, xterm log buffer, waivers, repair cycle
    │   └── infra.ts              # Model connection, budgets, EC2 SSM tunnel state
    └── components/
        ├── auth/                 # OperatorLoginScreen.vue
        ├── shell/                # WorkbenchShell.vue, ActivityBar.vue, StatusBar.vue, SplitPane.vue
        ├── sidebar-left/         # ExplorerPane.vue, SearchPane.vue, GitStatusPane.vue, SessionsPane.vue
        ├── workspace-center/     # EditorTabBar.vue, MonacoCodePane.vue, MonacoDiffPane.vue, AgentChatDrawer.vue
        ├── sidebar-right/        # ExecutionTimelineCard.vue, MutationReviewCard.vue, VerificationCard.vue, RepairLoopCard.vue
        ├── panel-bottom/         # XtermOutputConsole.vue, ProblemsList.vue, TelemetryDiagnostics.vue
        └── modals/               # WorkspaceLaunchModal.vue, SettingsDrawer.vue
```
