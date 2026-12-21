# Controlled `sandboxed_mcp` Execution Gating — Architecture & Security Design

**Status:** `DESIGN PROPOSAL` (awaiting operator sign-off before implementation)  
**Date:** 2026-12-19  
**Predecessor:** Phase 4 (`0f4b68e`) + Phase 5 Hardening (`portal_core/plugins/registry.py`, `deployment/modal_vllm_app.py`, `reports/phase5_deploy_and_prefix_cache_qualified_20261219T2200Z.md`)

---

## 1. Objective & Non-Negotiable Invariants

Enable future, opt-in invocation of **read-only** `sandboxed_mcp` plugins (e.g., `git_readonly_mcp`, `mcp_docs_connector`) **without** weakening Untethered's fail-closed security posture:

1. **Stage 4 Flags Stay `False`:** Never flip `act_mode_enabled`, `interactive_chat_mutation_approval`, `verification_run_enabled`, or any new `sandboxed_mcp_execution_enabled` flag to `True` by default.
2. **Default-Deny Registration:** A `sandboxed_mcp` plugin is **never** executable unless:
   - It is registered in `PluginRegistry` with a validated `McpServerSpec` (`read_only=True`, `server_id == manifest.mcp_server_id`, allowlisted stdio executable or SSRF-safe HTTPS URL, zero `shell=True`, scrubbed env, timeout & output caps).
   - Declarative preview entries without `mcp_spec` (such as `mcp_docs_connector`) fail closed with `403 PLUGIN_MCP_SPEC_UNREGISTERED`.
3. **Hosted-Mode Isolation:** Any plugin with `hosted_allowed=False` remains unconditionally blocked (`403 PLUGIN_FORBIDDEN_IN_HOSTED_MODE`) in `hosted_mode=True`, regardless of user preference or execution grant.
4. **Exact Single-Use Grant Binding:** Every live `sandboxed_mcp` tool invocation consumes a single-use privileged execution grant (`action_type="mcp_readonly_invoke"`) from `AuthStateStore.verify_and_consume_privileged_grant()` bound to:
   - `(operator_id, auth_session_id, session_id, task_id, workspace_root, boot_epoch, key_id)`
   - `payload_sha256 = canonical_grant_payload_sha256(action_type="mcp_readonly_invoke", workspace_root=..., targets=[f"{plugin_id}:{tool_name}"], parameters={"arguments": arguments})`
5. **Per-Operator Enablement Check:** Server verifies the operator's effective plugin state (`resolve_catalog_for_operator`) is `enabled=True` **at invocation time** — disabling a plugin in `PluginsDrawerModal` immediately blocks subsequent calls even if an unexpired grant existed.
6. **Zero Secret Persistence / Output Redaction:** All arguments are checked against secret patterns before audit logging; all outputs pass through `redact_content_secrets()` and UTF-8 size truncation inside `McpServerRegistry.invoke_tool()`.

---

## 2. Why Reuse `PRIVILEGED_ACTION_TYPES` (No New Auth Engine)

`portal_core/security/auth_state_store.py` already implements atomic, single-use, replay-proof, `boot_epoch`-bound, audited privileged grants via:
- `AuthStateStore.issue_privileged_grant()` (`portal_core/security/auth_state_store.py:1467`)
- `AuthStateStore.verify_and_consume_privileged_grant()` (`portal_core/security/auth_state_store.py:1590`)
- `PortalServiceFacade.issue_task_execution_grant()` (`portal_api/services.py:2915`)

Extending `PRIVILEGED_ACTION_TYPES` with a single new literal `"mcp_readonly_invoke"` reuses:
- Existing `POST /api/v1/tasks/{task_id}/grants` & `POST /api/v1/grants/{grant_id}/revoke` endpoints
- Existing `AuthStateStore` audit trail & revocation checks
- Both SQLite (local Profile A) and PG16 (`portal_prod`) backends with zero DDL migration.

### Trade-off Considered
- **Option A (Recommended):** Single-use privileged grant per invocation (`action_type="mcp_readonly_invoke"`) gated behind `PortalApiConfig.mcp_readonly_execution_enabled: bool = False`. Strongest replay/TOCTOU resistance; reuses existing M9 grant plumbing.
- **Option B (Rejected for now):** Session-scoped reusable capability token. Convenient for chatty MCP reads, but weakens exact argument binding and increases blast radius if a model hallucinates unexpected query arguments. Revisit only after Option A is live-qualified.

---

## 3. Execution Gate Flow (7 Fail-Closed Checks)

```mermaid
flowchart TD
  Req["POST /api/v1/tasks/{task_id}/plugins/{plugin_id}/invoke"] --> C1{"1. Auth + CSRF + Task Owner?"}
  C1 -- No --> E401["401 / 403"]
  C1 -- Yes --> C2{"2. config.mcp_readonly_execution_enabled?"}
  C2 -- False --> E403F["403 MCP_EXECUTION_DISABLED"]
  C2 -- True --> C3{"3. Plugin exists & trust_tier == sandboxed_mcp?"}
  C3 -- No --> E404["404 PLUGIN_NOT_FOUND / 400 INVALID_TRUST_TIER"]
  C3 -- Yes --> C4{"4. hosted_mode -> hosted_allowed? & mcp_spec != None?"}
  C4 -- No --> E403H["403 PLUGIN_FORBIDDEN_IN_HOSTED_MODE / PLUGIN_MCP_SPEC_UNREGISTERED"]
  C4 -- Yes --> C5{"5. Operator effective enabled == True?"}
  C5 -- False --> E403D["403 PLUGIN_DISABLED_BY_OPERATOR"]
  C5 -- Yes --> C6{"6. Tool in spec.allowed_tools & read_only & non-mutating?"}
  C6 -- No --> E403T["403 MCP_TOOL_NOT_ALLOWLISTED"]
  C6 -- Yes --> C7{"7. Atomic consume single-use mcp_readonly_invoke grant (exact payload_sha256)?"}
  C7 -- No --> E403G["403 EXECUTION_GRANT_REQUIRED / GRANT_INVALID"]
  C7 -- Yes --> Exec["McpServerRegistry.invoke_tool() (no shell, scrubbed env, timeout, redaction)"]
  Exec --> Audit["Record audit row (decision=executed, redacted summary, elapsed_ms)"]
```

---

## 4. Proposed API & Config Surface (Zero Breaking Changes)

### Config (`portal_api/config.py` + `portal_api/__main__.py`)
- `mcp_readonly_execution_enabled: bool = False` (env: `PORTAL_MCP_READONLY_EXECUTION_ENABLED`, default `False`).
- Exposed in `GET /api/v1/auth/capabilities` as `mcp_readonly_execution_enabled: bool`.

### Request Schema (`portal_api/schemas.py`)
```python
class InvokePluginToolRequest(StrictRequestModel):
    tool_name: str = Field(..., min_length=1, max_length=128)
    arguments: dict[str, Any] = Field(default_factory=dict)
    grant_id: str = Field(..., min_length=1, max_length=128)
    grant_proof: str = Field(..., min_length=1, max_length=256)
```

### Route (`portal_api/app.py`)
- `POST /api/v1/tasks/{task_id}/plugins/{plugin_id}/invoke` (authenticated + CSRF + `StrictRequestModel`)
- Response (`200`): `{"plugin_id": str, "server_id": str, "tool_name": str, "ok": bool, "content": str, "truncated": bool, "elapsed_ms": float, "error": str | None}`
- Updates `docs/architecture/api_v1_contract.json`, `docs/architecture/API_V1_CONTRACT_MATRIX.md`, and `tests/api/test_api_v1_contract_matrix.py` (`63 → 64` routes).

### Additional Core Hardening
- **`portal_core/plugins/registry.py`:** Add `PluginRegistry.is_executable(plugin_id: str, *, hosted_mode: bool) -> tuple[bool, str]` returning explicit machine-readable reason codes (`PLUGIN_NOT_FOUND`, `PLUGIN_FORBIDDEN_IN_HOSTED_MODE`, `PLUGIN_MCP_SPEC_UNREGISTERED`, `INVALID_TRUST_TIER`) and `invoke_readonly_mcp_tool()` delegating solely to the internal `self._mcp_registry`.
- **Rate & Concurrency Cap:** Bound concurrent MCP invocations per operator (e.g., max `1` in-flight, reusing `McpServerSpec.timeout_seconds` capped at `30s` and `max_output_bytes` capped at `64 KiB`).
- **Workspace Confinement for Local Stdio (`git_readonly_mcp`):** Override working directory to the task's validated `workspace_root` (rejecting paths outside `workspaces_base_dir` / symlink escapes) and pass only read-only git flags.

---

## 5. Planned Test & Fault-Injection Matrix (When Approved for Implementation)
- **Default-off:** `mcp_readonly_execution_enabled=False` rejects both grant issuance and invocation (`403 MCP_EXECUTION_DISABLED`).
- **Missing spec:** `mcp_docs_connector` (no `mcp_spec`) fails closed (`403 PLUGIN_MCP_SPEC_UNREGISTERED`).
- **Hosted block:** `git_readonly_mcp` in `hosted_mode=True` fails closed (`403 PLUGIN_FORBIDDEN_IN_HOSTED_MODE`).
- **Disabled toggle:** Operator disables plugin after grant minting → invocation fails (`403 PLUGIN_DISABLED_BY_OPERATOR`).
- **Tool allowlist & mutating guard:** Disallowed tool or mutating token (`git_push`, `write_file`) rejected (`403 MCP_TOOL_NOT_ALLOWLISTED`).
- **Replay / tampered args:** Reusing a consumed grant or altering `arguments` fails (`403 GRANT_PAYLOAD_MISMATCH` / `GRANT_ALREADY_CONSUMED`).
- **Secret redaction & timeout:** Transport returning `sk-live-...` or exceeding timeout returns redacted content / clean timeout error without leaking secrets or stack traces.

---

## 6. Open Decisions Before Implementation
1. **Should `git_readonly_mcp` remain `hosted_allowed=False` initially?** *(Recommended: Yes — run first on local Profile A / isolated sandbox before considering hosted read-only container execution.)*
2. **Maximum `timeout_seconds` & `max_output_bytes` per call:** *(Recommended: `15s` timeout, `64 KiB` output cap, `1` concurrent MCP invocation per operator.)*
3. **Should `PluginsDrawerModal.vue` show an `"Executable (Grant Required)"` vs `"Preview Only"` badge derived from `mcp_spec != null`?** *(Recommended: Yes — exposes `executable: bool` in `GET /api/v1/plugins`.)*
