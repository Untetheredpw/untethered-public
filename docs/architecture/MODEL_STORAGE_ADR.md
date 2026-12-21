# ADR-001: Hosted Model Weight Storage — Modal Volumes vs AWS EBS + EC2 GPU

- **Status:** **Accepted** (Operator-approved for Beta Phase 6)
- **Date:** 2026-12-10
- **Workstream:** Beta Phase 6 — `WS-6A` (Model Storage Architecture Decision)
- **Deciders:** Operator, Chief Technical Lead
- **Supersedes / Relates To:** Beta Phase 2A (`6f00f06`), Beta Phase 5 (`7fc16e2`), [`deployment/EC2_L40S_QWQ32B_QUALIFICATION.md`](../../deployment/EC2_L40S_QWQ32B_QUALIFICATION.md), [`deployment/modal_vllm_app.py`](../../deployment/modal_vllm_app.py)

---

## 1. Context & Problem Statement

In Beta Phase 5, `ai-coding-portal` transitioned to a live hosted deployment at `https://app.untethered.pw` backed by a lightweight AWS `t3.small` control-plane VPS (`<redacted-ec2-id>`, zero-ingress security group `<redacted-sg-id>`), PostgreSQL 16, Cloudflare Edge Worker + Tunnel, and an external OpenAI-compatible GPU inference tier.

Hosted coding inference requires storing and loading large open-weight model checkpoints—specifically the currently qualified `huihui-ai/Huihui-Qwen3-Coder-30B-A3B-Instruct-abliterated` (`61,084,257,013` bytes / `61.08 GB` across `87` files)—with predictable cost, reliable GPU availability, acceptable cold-start latency, and fail-closed security.

Two candidate architectures were evaluated through live qualification runs:

1. **Modal Volumes (`portal-vllm-weights`) + Modal Serverless L40S** (`deployment/modal_vllm_app.py`).
2. **AWS EBS `gp3` Persistent Volume + AWS EC2 `g6e.xlarge` (NVIDIA L40S)** (`deployment/EC2_L40S_QWQ32B_QUALIFICATION.md`).

This ADR records the decision, the `VERIFIED` and `CALCULATED` evidence supporting it (per `PROGRAMME.md §5`), the security and reachability trade-offs, the cold-start mitigation roadmap, and the quantitative triggers that would reopen the decision.

---

## 2. Decision

**Adopt Modal Volumes (`portal-vllm-weights`) + Modal Serverless L40S (`min_containers=0`, `max_containers=1`, `scaledown_window=60s`, `startup_timeout=600s`, CPU-only `seed_weights()` pre-seeding) as the primary hosted inference storage and compute architecture for `ai-coding-portal`.**

*(Note: `ModalVllmServerSpec` code defaults in `deployment/modal_vllm_app.py` are hardened to match the live cost-capped deployment profile: `min_containers=0`, `max_containers=1`, `scaledown_window_seconds=60`, `startup_timeout_seconds=600`.)*

**Retain AWS EBS `gp3` + EC2 GPU strictly as a deferred dedicated-capacity option.** It will only be revisited when **both**:
1. Sustained active GPU utilization exceeds **~35–40% of 24/7 hours** (`~250–290` active GPU-hours/month), **and**
2. AWS G-family vCPU quota (`L-DB2E81BA`) increases and Availability Zone capacity reservations (ODCR) are secured in advance.

---

## 3. Evidence Summary (`VERIFIED` vs `CALCULATED`)

All evidence classifications below follow `PROGRAMME.md §5` (`VERIFIED` = directly observed via source inspection, live deployment, or qualification execution; `CALCULATED` = transparently derived from measured inputs and published AWS/Modal pricing baselines).

### 3.1 Measured Model Footprint & Pre-Seeding (`VERIFIED`)

| Metric | Value | Classification | Source |
| :--- | :--- | :--- | :--- |
| Qualified Model Repo | `huihui-ai/Huihui-Qwen3-Coder-30B-A3B-Instruct-abliterated` | `VERIFIED` | `deployment/modal_vllm_app.py`, `PROGRAMME.md` |
| Exact Checkpoint Size | `61,084,257,013` bytes (`61.08 GB` decimal / `56.89 GiB` binary) | `VERIFIED` | Live `seed_weights()` commit receipt (`PROGRAMME.md`) |
| File Count | `87` files committed to Modal Volume `portal-vllm-weights` | `VERIFIED` | Live `seed_weights()` commit receipt (`PROGRAMME.md`) |
| Pre-Seeding Compute | CPU-only Modal function (`cpu=4.0`, `memory=8192 MiB`, `timeout=3600s`, `HF_HUB_ENABLE_HF_TRANSFER=1`) | `VERIFIED` | `deployment/modal_vllm_app.py` (`seed_weights()`) |
| GPU Seconds Spent Downloading Weights | `0s` (weights pre-seeded on CPU and committed to volume before GPU boot) | `VERIFIED` | `deployment/modal_vllm_app.py` (`seed_weights()` + `weights_vol.reload()`) |

### 3.2 Modal Serverless L40S Live Qualification (`VERIFIED`)

| Metric | Measured Result | Classification | Source |
| :--- | :--- | :--- | :--- |
| Qualification Verdict | `QUALIFIED` (`qualify_modal_model.py`) | `VERIFIED` | `PROGRAMME.md` (Beta Phase 5) |
| Modal Deploy Time | `4.267s` | `VERIFIED` | Beta Phase 5 live Modal deploy output |
| Cold-Start Latency (`cold_start_ms`) | `104,742.08 ms` (`104.74s`) | `VERIFIED` | `qualify_modal_model.py` (`PROGRAMME.md`) |
| Warm TTFT (`warm_ttft_ms`) | `1,014.67 ms` (`1.01s`) | `VERIFIED` | `qualify_modal_model.py` (`PROGRAMME.md`) |
| Decode Throughput (`tokens_per_second`) | `22.04 tok/s` | `VERIFIED` | `qualify_modal_model.py` (`PROGRAMME.md`) |
| Streaming Usage Accounting (`streaming_usage_supported`) | `true` | `VERIFIED` | `qualify_modal_model.py` (`PROGRAMME.md`) |
| Native Tool Calling (`native_tool_call_supported`) | `true` (`--tool-call-parser qwen3_coder`) | `VERIFIED` | `qualify_modal_model.py`, `deployment/modal_vllm_app.py` |
| Live E2E Chat + Billing Settlement | `25` `token.delta` frames on `https://app.untethered.pw`; PG16 credits `50000 -> 49837`, `reserved_credits=0`, `settle_ledger_count=1`, `purged=true` | `VERIFIED` | `PROGRAMME.md` (Beta Phase 5) |

### 3.3 AWS EC2 `g6e.xlarge` (L40S) + EBS Qualification Blockers (`VERIFIED`)

| Factor | Measured Result | Classification | Source |
| :--- | :--- | :--- | :--- |
| Target Hardware Spec | `g6e.xlarge` (`1x NVIDIA L40S` `45,776 MiB` / `44.70 GiB` VRAM, `4` vCPUs, `32 GiB` RAM, `250 GB` NVMe instance store) | `VERIFIED` | `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` (`ec2:DescribeInstanceTypes`) |
| `us-east-1` Launch Outcome | `BLOCKED` — `InsufficientInstanceCapacity` across **all 4** offered AZs (`us-east-1a`, `us-east-1b`, `us-east-1c`, `us-east-1d`) and un-pinned default VPC (`vpc-0c01aa1aed8b1a955`) | `VERIFIED` | `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` |
| `us-east-1` G-Family Quota (`L-DB2E81BA`) | `4.0` vCPUs (*Running On-Demand G and VT instances*; max 1 `g6e.xlarge` at a time, zero headroom for blue/green replacement) | `VERIFIED` | `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` |
| `us-west-2` Launch Outcome | `FAILED (VcpuLimitExceeded)` — `0.0` vCPU limit on `L-DB2E81BA` across `us-west-2a/2b/2c/2d` | `VERIFIED` | `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` |
| EBS Availability Zone Lock-In | AWS EBS volumes are bound to a single AZ; if GPU capacity shifts to another AZ, the volume cannot attach without snapshot-and-restore cross-AZ migration | `VERIFIED` | AWS EBS architecture & `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` |

### 3.4 Cost & Storage Throughput Comparison (`CALCULATED`)

| Dimension | Modal Volumes + Serverless L40S | AWS EBS `gp3` + EC2 `g6e.xlarge` | Classification |
| :--- | :--- | :--- | :--- |
| Idle GPU Cost | **`$0.00/hr`** (`min_containers=0`, scales to zero after `60s` idle) | **`~$1.86/hr`** (`~$1,340/mo` for 720h warm) if kept running; `$0/hr` only if stopped (exposing `InsufficientInstanceCapacity` on restart) | `CALCULATED` |
| Idle Storage Cost (`61.08 GB` weights) | Low per-GB volume storage for `~61.08 GB` committed checkpoint (no over-provisioned block volume minimum) | `100 GiB gp3` minimum practical volume for `61.08 GB` + headroom = **`~$8.00/mo`** (`$0.08/GiB-month` in `us-east-1`) billed 24/7 even when EC2 is stopped | `CALCULATED` |
| Baseline Cold Read Bottleneck (`61.08 GB`) | Parallel volume mount + `vllm` load measured end-to-end at **`104.74s`** (`VERIFIED` total cold start including container + engine init) | Baseline `gp3` (`125 MB/s`, `3,000 IOPS`): `61,084.26 MB ÷ 125 MB/s ≈` **`488.67s` (`~488s`, >8 min)** raw sequential read alone without paying extra for provisioned throughput | `CALCULATED` |
| Operational Break-Even | Optimal for bursty/beta/interactive workloads (`< 35–40%` 24/7 utilization) | Cost-competitive only above **`~35–40%`** sustained 24/7 GPU utilization (`~250–290` active GPU-hours/month) with Reserved/Savings Plan capacity | `CALCULATED` |

---

## 4. Security & Reachability Comparison

| Security Dimension | Modal Volumes + Serverless L40S (Adopted) | AWS EBS + EC2 GPU (Deferred) |
| :--- | :--- | :--- |
| **Network Exposure** | Managed HTTPS `@modal.web_server` endpoint; control-plane VPS (`t3.small`, zero-ingress `<redacted-sg-id>`) connects strictly via outbound TCP 443 TLS. | Private VPC instance with zero-ingress SG (`IpPermissions: []`, outbound TCP 443 only); no public IP required. |
| **Authentication & Fail-Closed Gate** | Bearer token `PORTAL_MODAL_API_KEY` injected via Modal Secret (`portal-modal-vllm-auth`) and enforced by `vllm serve --api-key`; `ModalVllmConnection` in `portal_api` fails closed when key/endpoint is missing or invalid. | AWS IAM + Systems Manager (`SSM`) `AWS-StartPortForwardingSession` (e.g., `SSMPortForward-8080-Policy` scoped to specific instance IDs, no `AWS-StartSSHSession`). |
| **Operational Blast Radius & Fragility** | Stateless HTTPS calls with pooled TLS (`_StatelessPooledHttpxClient`); zero persistent tunnel daemons or instance-ID IAM churn. | Requires long-lived SSM port-forwarding daemon/watchdog on the VPS; every EC2 replacement requires updating instance-ID-scoped IAM policies and remounting AZ-locked EBS volumes. |
| **Secret Hygiene** | `PORTAL_MODAL_API_KEY` stored only in Modal Secret + VPS env (`0600`), never persisted in SQLite/PG16, SSE frames, logs, or repo files (`PROGRAMME.md §4.4`). | IAM instance profile + KMS-encrypted EBS volume (`DeleteOnTermination=false`), plus manifest SHA-256 verification before `llama-server` startup. |

---

## 5. Rationale & Trade-Offs

### Why Modal Volumes + Serverless L40S Wins for Beta Phase 6

1. **Zero-Idle Economics:** Beta traffic is intermittent. Scale-to-zero (`min_containers=0`, `scaledown_window=60s`, `max_containers=1`) eliminates `~$1,340/mo` in idle GPU burn while capping worst-case concurrency spend.
2. **Capacity & Multi-AZ Resilience:** AWS `g6e.xlarge` was empirically `BLOCKED` across all 4 `us-east-1` AZs (`InsufficientInstanceCapacity`) and `us-west-2` (`VcpuLimitExceeded` with `0` quota). Modal schedules L40S containers without single-AZ EBS attachment lock-in.
3. **Storage Read Speed Without Provisioned-Throughput Tax:** Pre-seeding `61.08 GB` (`87` files) onto `portal-vllm-weights` on CPU (`seed_weights()`) avoids paying GPU rates for Hugging Face downloads and avoids the `~488s` baseline `gp3` (`125 MB/s`) read bottleneck.
4. **Simpler Control-Plane Reachability:** Direct HTTPS + bearer-token auth integrates cleanly with `portal_api`'s `ServerModelRegistry`, `ModalVllmConnection`, and cold-start SSE (`inference.cold_start`) without managing SSM tunnel lifecycles.

### Accepted Trade-Offs

- **Cold-Start Latency (`104.74s`):** The first request after `60s` of idle time incurs `~105s` of container boot + vLLM model initialization. This is surfaced transparently to users via the `inference.cold_start` SSE event (implemented in Beta Phase 2A), and warm requests respond in `1.01s` TTFT.
- **External Provider Dependency:** Inference compute runs on Modal rather than inside the operator's AWS VPC. Existing HuggingFace Router (`https://router.huggingface.co/v1`) fallback remains preserved per `PROGRAMME.md §4.3`.

---

## 6. Cold-Start Mitigation Roadmap (Modal)

To reduce the measured `104.74s` cold start without abandoning scale-to-zero economics:

1. **Completed — CPU-Only Volume Pre-Seeding (`seed_weights()`):** Weights are downloaded and committed on a `4`-vCPU CPU container (`portal-vllm-weights`), eliminating network download from GPU cold starts.
2. **Next — Pre-Quantized Smaller Checkpoints:** Evaluate pre-quantized FP8 / AWQ / GPTQ checkpoints for `Qwen3-Coder-30B-A3B` (reducing on-disk weight payload from `61.08 GB` toward `~16–32 GB`, proportionally cutting disk read and tensor initialization time).
3. **Planned — Modal GPU Memory Snapshots:** Enable Modal memory/GPU snapshotting once validated against the pinned `vllm>=0.8.0` + CUDA graph configuration to restore initialized GPU state instead of re-loading weights from scratch.
4. **Operational Override — Time-Boxed Pre-Warm (`min_containers=1`):** For scheduled live demos or load-test windows only, temporarily set `min_containers=1` before the window and revert to `min_containers=0` immediately afterward to prevent idle GPU spend.

---

## 7. Revisit Triggers (Re-Evaluating AWS EBS + EC2 GPU)

This ADR will remain in force unless **one or more** of the following quantitative triggers is met:

1. **Sustained Utilization Threshold:** Active Modal L40S GPU utilization exceeds **`35–40%` of 24/7 hours** (`> 250–290` active GPU-hours/month) for **two consecutive billing cycles**, making a dedicated Reserved/Savings-Plan EC2 GPU host cheaper than serverless per-second billing.
2. **Cold-Start SLO Breach:** Even after smaller quantized checkpoints and Modal GPU memory snapshots, cold-start frequency or latency breaches user-facing SLOs and would force permanent `min_containers=1` on Modal (eliminating the `$0/hr` idle advantage).
3. **AWS Capacity & Quota Readiness (Mandatory Prerequisite):** Before any EC2/EBS migration is attempted, the AWS account must have:
   - `L-DB2E81BA` G-family vCPU quota increased to **`>= 8–16` vCPUs** in the primary region (enabling blue/green replacement without downtime), **and**
   - Confirmed On-Demand Capacity Reservations (ODCR) or Savings Plan allocation in the target AZ so `InsufficientInstanceCapacity` cannot strand an AZ-locked EBS volume.
4. **Compliance / VPC-Only Data Residency:** A future enterprise or regulatory requirement mandates that inference traffic remain strictly inside the operator's AWS VPC with zero third-party inference providers.

---

## 8. Consequences

- **No AWS GPU/EBS Spend:** Zero orphaned GPU EBS volumes or idle `g6e.xlarge` instances remain in AWS; only the `t3.small` control-plane VPS (`<redacted-ec2-id>`, `30 GiB gp3`) remains active for Untethered.
- **Standardized Deployment Path:** All hosted model updates follow `seed_weights()` (CPU) → `modal deploy` (`~4.27s`) → `qualify_modal_model.py` (`QUALIFIED` gate) → `ServerModelRegistry` activation.
- **Preserved Fallback:** HuggingFace Router (`https://router.huggingface.co/v1`) remains available as the zero-cold-start fallback path, and `deployment/EC2_L40S_QWQ32B_QUALIFICATION.md` + systemd templates remain archived for future dedicated-capacity activation if revisit triggers fire.
