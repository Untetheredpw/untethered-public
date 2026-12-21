export type LegalRouteId = 'privacy' | 'terms' | 'aup'

export interface LegalSection {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface LegalDocument {
  id: LegalRouteId
  path: `/${LegalRouteId}`
  shortLabel: string
  badge: string
  title: string
  subtitle: string
  lastUpdated: string
  summaryCallout: string
  sections: LegalSection[]
}

export const LEGAL_DOCUMENTS: Record<LegalRouteId, LegalDocument> = {
  privacy: {
    id: 'privacy',
    path: '/privacy',
    shortLabel: 'Privacy Policy',
    badge: 'PRIVACY · DATA FLOW',
    title: 'Privacy Policy',
    subtitle:
      'An honest statement of what Untethered collects, what sees plaintext at request time, and how you can permanently delete your data.',
    lastUpdated: '2026-12-11',
    summaryCallout:
      'Plaintext disclosure: Prompts, code context, and tool outputs are processed in plaintext by the Untethered orchestrator and the active inference host (currently Modal serverless vLLM) to execute your request. Do not claim or assume end-to-end encryption against the orchestrator or inference provider.',
    sections: [
      {
        id: 'data-flow',
        heading: '1. Exact Request & Inference Data Flow',
        paragraphs: [
          'Traffic between your browser and Untethered is encrypted in transit with TLS via Cloudflare. The marketing domain (untethered.pw) is a static site with zero API proxy; authenticated sessions and API traffic operate exclusively on app.untethered.pw.',
          'When you submit a prompt or workspace task on app.untethered.pw, the Untethered orchestrator must read the request in plaintext to assemble context, enforce quotas, and dispatch model calls to the configured inference provider (currently Modal serverless vLLM). Both the orchestrator and the inference provider see plaintext prompts and responses at request time.',
        ],
      },
      {
        id: 'what-we-store',
        heading: '2. What Is Stored Server-Side',
        paragraphs: [
          'Untethered uses anonymous account keys with no email address or password required. Your raw account key is displayed once at account creation; only a cryptographic hash is stored server-side.',
        ],
        bullets: [
          'Hashed account key, account status, and per-account credit balance / quota ledger.',
          'Aggregated global daily and monthly spend counters used to enforce fail-closed budget caps.',
          'Session history, messages, checkpoints, and workspace files strictly scoped to your account ID (owner_id) so other users cannot access your data.',
          'Because only a hash of your account key is stored, losing your account key means permanently losing access to your account and stored history.',
        ],
      },
      {
        id: 'network-logging',
        heading: '3. Edge Metadata & Logging Boundaries',
        paragraphs: [
          'Cloudflare sits in front of untethered.pw and app.untethered.pw for DNS, TLS termination, WAF, rate limiting, and Turnstile signup abuse protection. Cloudflare processes client IP addresses and standard edge request metadata under Cloudflare terms.',
          'Untethered disables application-level prompt/response body logging where possible and scrubs secrets (API keys, raw tokens, passphrases) from audit events and telemetry.',
        ],
      },
      {
        id: 'sandbox-execution',
        heading: '4. Cloud Sandbox Execution',
        paragraphs: [
          'User code and verification commands in hosted beta execute inside network-isolated cloud sandboxes (Modal Sandbox with network egress disabled) rather than on the orchestrator VPS or your local machine.',
        ],
      },
      {
        id: 'deletion-and-beta-warning',
        heading: '5. Permanent Deletion & Hosted Beta Warning',
        paragraphs: [
          'You can permanently delete your account and all associated sessions, messages, checkpoints, and workspace files at any time using the "Delete My Data" control inside app.untethered.pw. Automated database backups rotate on a 30-day lifecycle in private encrypted storage.',
          'Untethered is in active hosted beta and does not hold third-party compliance certifications (such as SOC 2 or HIPAA). Do not submit regulated data, personal data of third parties, or production secrets to hosted beta workspaces.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    path: '/terms',
    shortLabel: 'Terms of Service',
    badge: 'TERMS · HOSTED BETA',
    title: 'Terms of Service',
    subtitle:
      'Conditions governing access to the Untethered hosted beta at untethered.pw and app.untethered.pw.',
    lastUpdated: '2026-12-11',
    summaryCallout:
      'Hosted beta status: Untethered is provided free of charge with small evaluation quotas, no uptime SLA, and automatic fail-closed spend caps. Verification badges are best-effort.',
    sections: [
      {
        id: 'beta-service',
        heading: '1. Hosted Beta Scope & Availability',
        paragraphs: [
          'Untethered is an experimental hosted beta intended for small-scale evaluation. The service is provided "as is" and "as available" without warranties of uptime, durability, or fitness for a particular purpose.',
          'Beta access is currently free with small cost-weighted credit quotas. Paid tiers and billing are out of scope for this beta.',
        ],
      },
      {
        id: 'account-keys',
        heading: '2. Anonymous Account Keys',
        paragraphs: [
          'Access to app.untethered.pw is authenticated via a high-entropy anonymous account key shown once at signup. You are solely responsible for safeguarding your account key. Lost keys cannot be recovered by Untethered operators.',
        ],
      },
      {
        id: 'quotas-and-kill-switch',
        heading: '3. Quotas, Rate Limits & Spend-Cap Kill Switch',
        paragraphs: [
          'To protect shared GPU and sandbox infrastructure, Untethered enforces per-account credit quotas, per-IP signup/auth rate limits, Cloudflare Turnstile challenges, and hard global daily and monthly spend caps.',
          'When a global spend cap is reached, the service fails closed and pauses new inference tasks (HTTP 503) until capacity is restored. Untethered may adjust quotas, model availability, or rate limits at any time without notice.',
        ],
      },
      {
        id: 'verification-disclaimer',
        heading: '4. Best-Effort Verification & User Responsibility',
        paragraphs: [
          'AI-generated code, diffs, and verification receipts are best-effort signals and may contain errors, security vulnerabilities, or incomplete test coverage. You remain solely responsible for reviewing, testing, and validating any code before using it outside Untethered.',
        ],
      },
      {
        id: 'suspension',
        heading: '5. Suspension & Termination',
        paragraphs: [
          'Untethered may suspend or revoke account keys without prior notice if we detect violations of the Acceptable Use Policy, automated key farming, sandbox escape attempts, or abusive load patterns. You may stop using the service and purge your data at any time.',
        ],
      },
    ],
  },
  aup: {
    id: 'aup',
    path: '/aup',
    shortLabel: 'Acceptable Use',
    badge: 'AUP · SAFETY & ILLEGAL CONTENT',
    title: 'Acceptable Use Policy',
    subtitle:
      'Minimum illegal-content rules, sandbox boundaries, and abuse prohibitions required to keep the hosted beta online.',
    lastUpdated: '2026-12-11',
    summaryCallout:
      'Zero tolerance for illegal content and infrastructure abuse: Violations result in immediate account revocation and may be reported where required by law or upstream provider terms.',
    sections: [
      {
        id: 'prohibited-illegal-content',
        heading: '1. Strictly Prohibited Illegal Content & Harm',
        paragraphs: [
          'You may not use Untethered to generate, store, process, or facilitate any of the following:',
        ],
        bullets: [
          'Child sexual abuse material (CSAM) or child sexual exploitation and abuse (CSAE) in any form.',
          'Non-consensual sexual content or exploitation.',
          'Terrorism, violent extremism, or actionable instructions for weapons of mass destruction or imminent real-world physical harm.',
          'Fraud, phishing, identity theft, or unauthorized harvesting of credentials or payment data.',
          'Cyberattacks, unauthorized intrusion, ransomware, or malware targeting systems you do not own or have explicit written authorization to test.',
        ],
      },
      {
        id: 'sandbox-and-infra',
        heading: '2. Sandbox & Infrastructure Integrity',
        paragraphs: [
          'Hosted execution runs inside network-isolated cloud sandboxes. You must not attempt to:',
        ],
        bullets: [
          'Escape sandbox isolation, probe host metadata endpoints, or access another user’s sessions, workspaces, or data.',
          'Mine cryptocurrency, run denial-of-service traffic, or abuse GPU/CPU resources outside normal software engineering tasks.',
          'Bypass Turnstile challenges, rate limits, credit quotas, or engage in automated account-key farming.',
        ],
      },
      {
        id: 'upstream-providers',
        heading: '3. Upstream Infrastructure Compliance',
        paragraphs: [
          'Because hosted beta requests traverse third-party infrastructure providers (including Cloudflare, Modal, and AWS), your use of Untethered must also comply with the acceptable-use policies of those providers. Activity that jeopardizes upstream infrastructure standing will be blocked immediately.',
        ],
      },
      {
        id: 'enforcement',
        heading: '4. Enforcement',
        paragraphs: [
          'Untethered enforces this policy through automated edge/application controls (Turnstile, IP rate limiting, credit quotas, spend caps, and network-disabled sandboxes) and immediate account revocation upon detected abuse.',
        ],
      },
    ],
  },
}

export const LEGAL_ROUTE_LIST: LegalDocument[] = [
  LEGAL_DOCUMENTS.privacy,
  LEGAL_DOCUMENTS.terms,
  LEGAL_DOCUMENTS.aup,
]

export function resolveLegalRoute(pathname: string): LegalRouteId | null {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase()
  if (normalized === '/privacy') return 'privacy'
  if (normalized === '/terms') return 'terms'
  if (normalized === '/aup') return 'aup'
  return null
}
