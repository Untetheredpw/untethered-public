export type PhaseKey = 'plan' | 'review' | 'auth' | 'verified' | 'failure' | 'unknown'

export interface ProductSurface {
  id: 'ide' | 'chat'
  badge: string
  tabLabel: string
  title: string
  subtitle: string
  imageAlt: string
  highlights: string[]
}

export interface EpistemicStateItem {
  key: PhaseKey
  label: string
  colorHex: string
  meaning: string
}

export interface BrandPillar {
  num: string
  title: string
  description: string
}

export interface CapabilityTranslation {
  outcome: string
  userBenefit: string
  underTheHood: string
}

export interface MemorySkillsFeature {
  badge: string
  title: string
  description: string
  highlights: string[]
  underTheHood: string
}

export interface StoryChapter {
  num: string
  chapter: string
  title: string
  body: string
}

export interface BetaExpectation {
  id: string
  accent: 'plan' | 'verified' | 'review'
  title: string
  body: string
  linkLabel?: string
  linkPath?: string
}

export const APP_URL = 'https://app.untethered.pw'
export const APP_SIGNUP_URL = 'https://app.untethered.pw/login?mode=signup'
export const APP_LOGIN_URL = 'https://app.untethered.pw/login'

export const HERO_METRICS = [
  {
    label: 'Model Lock-In',
    value: '00',
    detail: 'Provider-neutral runtime',
  },
  {
    label: 'Entry Friction',
    value: 'Anonymous Key',
    detail: 'No email · 50,000 starter credits',
  },
  {
    label: 'Connected Surfaces',
    value: 'Chat → IDE',
    detail: 'One promoted session thread',
  },
  {
    label: 'Execution States',
    value: 'Explicit',
    detail: 'Drafted · Staged · Executed · Verified',
  },
]

export const PRODUCT_SURFACES: ProductSurface[] = [
  {
    id: 'ide',
    badge: 'UNTETHERED IDE · ENGINEERING WORKBENCH',
    tabLabel: '02 · Untethered IDE',
    title: 'Step into the codebase when conversation turns into engineering.',
    subtitle:
      'One click on Open in IDE promotes your active chat session onto a workspace—preserving conversation history while opening Monaco, project trees, staged diff inspection, and explicit execution states.',
    imageAlt:
      'Untethered IDE showing real Monaco editor inspecting portal_api/security.py, project explorer tree, promoted agent conversation dock, and authoritative Planning Read-Only status.',
    highlights: [
      'Code-first Monaco editor and side-by-side diff review',
      'Root-confined project explorer and folder/.zip workspace upload',
      'Authoritative backend phase badges (never model self-grading)',
      'Crash-safe checkpoints and session telemetry in real time',
    ],
  },
  {
    id: 'chat',
    badge: 'UNTETHERED · CONVERSATIONAL FRONT DOOR',
    tabLabel: '01 · Untethered Chat',
    title: 'Start with an approachable conversation—no configuration ceremony.',
    subtitle:
      'Open Untethered to reason through architecture, debug errors, switch hosted models or specialist profiles (Auto, Chat, Coder, Reviewer, Researcher), and map out a plan before touching a single file.',
    imageAlt:
      'Untethered Chat showing model selector, specialist Coder profile, starter credit meter, Open in IDE button, multi-turn architectural planning conversation, and live TTFT/throughput telemetry.',
    highlights: [
      'Familiar, uncluttered chat workspace ready in seconds',
      'Live model selector and specialist agent profile routing',
      'Transparent starter credit meter and real TTFT / tok/s telemetry',
      'Seamless Open in IDE promotion without losing your thread',
    ],
  },
]

export const EPISTEMIC_STATES: EpistemicStateItem[] = [
  {
    key: 'plan',
    label: 'Drafted / Read-Only',
    colorHex: '#06b6d4',
    meaning: 'Repository exploration, symbol retrieval, and read-only architecture planning.',
  },
  {
    key: 'review',
    label: 'Staged / Review',
    colorHex: '#f59e0b',
    meaning: 'Proposed file diff staged in memory; awaiting explicit operator inspection.',
  },
  {
    key: 'auth',
    label: 'Executed / Authorized',
    colorHex: '#8b5cf6',
    meaning: 'Permitted workspace or tool operation executed within scoped boundaries.',
  },
  {
    key: 'verified',
    label: 'Verified',
    colorHex: '#10b981',
    meaning: 'Applicable syntax, lint, typecheck, or test checks returned passing receipts.',
  },
  {
    key: 'failure',
    label: 'Failed / Conflict',
    colorHex: '#ef4444',
    meaning: 'Check failed, stale file hash detected, or mutation cleanly rolled back.',
  },
  {
    key: 'unknown',
    label: 'Unverified / Unavailable',
    colorHex: '#64748b',
    meaning: 'Model prose only, check waived, or sandbox runner not yet executed.',
  },
]

export const BRAND_PILLARS: BrandPillar[] = [
  {
    num: '01',
    title: 'Model independence',
    description:
      'We decouple the development environment from any single AI vendor so you can move across hosted open-weight models, external APIs, or local runtimes without rebuilding your workflow.',
  },
  {
    num: '02',
    title: 'Engineering context',
    description:
      'We index real repository structure, symbols, and dependencies so the agent reasons over your actual project rather than treating every prompt as an isolated snippet.',
  },
  {
    num: '03',
    title: 'Controlled execution',
    description:
      'Tools, path confinement, staged approvals, and workspace boundaries are enforced by the environment itself—never left to prompt obedience.',
  },
  {
    num: '04',
    title: 'Operational transparency',
    description:
      'Every state transition distinguishes generated prose, staged diffs, executed operations, and verified checks so you always know what actually ran.',
  },
  {
    num: '05',
    title: 'Human-directed engineering',
    description:
      'AI should amplify engineering judgement, not remove the developer from consequential architectural and mutation decisions.',
  },
]

export const CAPABILITY_TRANSLATIONS: CapabilityTranslation[] = [
  {
    outcome: 'Understands your project context',
    userBenefit:
      'Locates relevant modules, call paths, and tests before proposing edits instead of guessing filenames.',
    underTheHood: 'Hybrid BM25 + Tree-sitter AST retrieval & bounded ContextAssembler',
  },
  {
    outcome: 'Works across different AI models',
    userBenefit:
      'Switch models or providers as capabilities and unit economics evolve without losing sessions or tools.',
    underTheHood: 'Provider-neutral InferenceAdapter + Modal serverless vLLM & local runtimes',
  },
  {
    outcome: 'Interacts safely with project files',
    userBenefit:
      'Reads, searches, and stages changes strictly inside your workspace root with sanitized archive uploads.',
    underTheHood: 'Root-confined WorkspaceFilesystem & deterministic .zip upload guardrails',
  },
  {
    outcome: 'Inspects and recovers changes cleanly',
    userBenefit:
      'Review unified and side-by-side diffs before mutations land, with hash checks against stale overwrites.',
    underTheHood: 'SHA-256 precondition ledger, operation journal & transactional rollback',
  },
  {
    outcome: 'Separates claims from real checks',
    userBenefit:
      'Executes real verification across Python (pytest, ruff, mypy), Node/TypeScript (node, tsc, vitest), Shell (shellcheck), and PowerShell (pwsh) inside network-isolated sandboxes with signed provenance receipts.',
    underTheHood:
      'Modal Sandbox (block_network=True), HMAC-signed ev2_ provenance receipts & fail-closed TaskCompletionGate',
  },
  {
    outcome: 'Continues complex work across limits',
    userBenefit:
      'Multi-step tasks survive refreshes, interruptions, and context-window compaction without starting over.',
    underTheHood: 'Crash-safe SQLite/PostgreSQL 16 checkpoints & SSE event replay',
  },
]

export const NATIVE_MEMORY_SKILLS_FEATURE: MemorySkillsFeature = {
  badge: 'NATIVE MEMORY & ENGINEERING SKILLS',
  title: 'Tiered Memory, Cross-Provider Handoff & Prefix-Cached Engineering Skill Tracks',
  description:
    'Bring your working context from ChatGPT, Claude, or Gemini in seconds—zero prompt-engineering required. Untethered stores durable context in anonymous-first, secret-scrubbed memory tiers and activates curated Engineering Skill Tracks with KV-cache prefix stability.',
  highlights: [
    'Cross-Provider Memory Handoff: import project context and working preferences directly from ChatGPT, Claude, or Gemini',
    'Prefix-Cached Engineering Skill Tracks: zero prompt-engineering required for structured review, debugging, and systems workflows',
    'Anonymous-first & secret-scrubbed: credentials and tokens are redacted before tiered memory persistence',
    'KV-cache prefix-stable assembly: deterministic prompt prefixes keep multi-turn latency and token overhead low',
  ],
  underTheHood:
    'Tiered Session & Project Memory · Cross-Provider Handoff Importer · Secret-Scrubbed Storage · KV-Cache Prefix-Stable Skill Tracks',
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    num: '01',
    chapter: 'THE FRUSTRATION',
    title: 'Chatbots could write snippets, not carry engineering work.',
    body: 'Conventional chat interfaces were great at answering isolated programming questions, yet broke down when asked to navigate an existing repository, respect module boundaries, and carry multi-file changes safely to completion.',
  },
  {
    num: '02',
    chapter: 'THE EXPERIMENTATION',
    title: 'Models and endpoints alone did not make a reliable workspace.',
    body: 'Testing hosted inference providers, Hugging Face, AWS SageMaker, zero-inbound EC2 llama.cpp servers, and agentic extensions like Cline and Kilo Code exposed a deeper truth: raw model availability does not automatically produce dependable file operations or continuity.',
  },
  {
    num: '03',
    chapter: 'THE ENGINEERING REALIZATION',
    title: 'Generating code was only 20% of the problem.',
    body: 'The hardest failures came from everything around the model—preserving context across long sessions, confining tool permissions, preventing silent file corruption, recovering from interrupted runs, and verifying whether generated changes actually worked.',
  },
  {
    num: '04',
    chapter: 'THE DECISION TO BUILD DIFFERENTLY',
    title: 'Separate the environment from the model.',
    body: 'Instead of tethering the product to one model checkpoint or provider API, we separated the inference adapter, agent orchestrator, workspace transaction layer, verification broker, and Untethered IDE into independent, auditable components.',
  },
]

export const FOUNDER_NOTE = {
  heading: 'A note on why Untethered exists',
  paragraphs: [
    'I started experimenting with AI-assisted development because I wanted something more capable than a chatbot that could write code. I wanted an AI that could understand an existing project, navigate its structure, reason about its architecture, and help carry engineering tasks through to completion.',
    'The more I experimented with models, inference infrastructure, and existing coding agents, the more I realized that generating code was only a small part of the problem. Reliable AI-assisted engineering requires context discipline, controlled tools, permissions, execution boundaries, recovery, and honest verification.',
    'So I started building the environment I wanted to work in. Untethered is the result of that journey.',
  ],
  signature: '— Founder, Untethered',
}

export const BETA_EXPECTATIONS: BetaExpectation[] = [
  {
    id: 'anonymous-keys',
    accent: 'plan',
    title: 'Anonymous Account Keys (Zero Email Friction)',
    body: 'Generate a high-entropy one-time key (pak_...) gated by Cloudflare Turnstile. Only its SHA-256 hash is stored server-side, pre-loaded with 50,000 starter credits so you can test Untethered Chat and Untethered IDE immediately.',
  },
  {
    id: 'data-boundaries',
    accent: 'verified',
    title: 'Transparent Request-Time Data Handling',
    body: 'untethered.pw is a static edge site with zero API proxy. On app.untethered.pw, prompts and active code context are processed in plaintext at request time by our orchestrator and inference runtime—with one-click Delete My Data purge at any time.',
    linkLabel: 'Read Privacy Policy',
    linkPath: '/privacy',
  },
  {
    id: 'honest-beta',
    accent: 'review',
    title: 'Honest Beta Status & Multi-Language Verification',
    body: 'Untethered is in active hosted beta with a Phase 2-verified, network-isolated (block_network=True) Modal Sandbox Verification Broker spanning Python (pytest, ruff, mypy), Node/TypeScript (node, tsc, vitest), Shell (shellcheck), and PowerShell (pwsh) with HMAC-signed ev2_ receipts—and still labels unexecuted work as Drafted, Staged, or Unverified rather than faking green status.',
    linkLabel: 'Explore Engineering Docs',
    linkPath: '/docs',
  },
]
