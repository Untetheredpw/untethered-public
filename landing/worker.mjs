/**
 * Dedicated thin Cloudflare Worker for untethered.pw & www.untethered.pw (WS-7A Option 1).
 *
 * Serves the static Vue 3 + Vite landing build from `env.ASSETS` (`landing/dist`)
 * with strict CSP, HSTS, `www` -> apex 301 redirect, and zero `/api/*` proxy.
 */

export const APEX_HOSTS = ['untethered.pw']

export const WWW_APEX_HOSTS = ['www.untethered.pw']

export const BLOCKED_PREFIXES = [
  '/api',
  '/openapi.json',
  '/redoc',
  '/token',
  '/gradio_api',
]

export const LEGAL_SPA_PATHS = ['/privacy', '/terms', '/aup']

export const SPA_PATHS = [...LEGAL_SPA_PATHS, '/docs']

export const LANDING_CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

export function buildLandingSecurityHeaders({ includeCsp = true } = {}) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }
  if (includeCsp) {
    headers['Content-Security-Policy'] = LANDING_CSP_POLICY
  }
  return headers
}

function isMalformedPath(rawPathname) {
  return rawPathname.includes('//') || rawPathname.includes('\\')
}

function isBlockedPath(pathname) {
  const lower = pathname.toLowerCase()
  return BLOCKED_PREFIXES.some((prefix) => lower === prefix || lower.startsWith(`${prefix}/`))
}

function isRoutedSpaPath(pathname) {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase()
  return SPA_PATHS.includes(normalized)
}

function jsonErrorResponse(status, code, message, extraHeaders = {}) {
  return new Response(
    JSON.stringify({
      ok: false,
      error: {
        code,
        category: 'security',
        message,
        retryable: false,
      },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...buildLandingSecurityHeaders({ includeCsp: false }),
        ...extraHeaders,
      },
    },
  )
}

function applyHeaders(resp, extraHeaders, method) {
  const outHeaders = new Headers(resp.headers)
  for (const [k, v] of Object.entries(extraHeaders)) {
    outHeaders.set(k, v)
  }
  return new Response(method === 'HEAD' ? null : resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers: outHeaders,
  })
}

export default {
  async fetch(request, env = {}) {
    const incomingUrl = new URL(request.url)

    if (isMalformedPath(incomingUrl.pathname)) {
      return jsonErrorResponse(400, 'MALFORMED_PATH', 'Malformed request path rejected at edge.')
    }

    const hostname = incomingUrl.hostname.toLowerCase()

    if (WWW_APEX_HOSTS.includes(hostname)) {
      return new Response(null, {
        status: 301,
        headers: {
          Location: `https://untethered.pw${incomingUrl.pathname}${incomingUrl.search}`,
          ...buildLandingSecurityHeaders({ includeCsp: false }),
          'Cache-Control': 'public, max-age=3600',
        },
      })
    }

    if (isBlockedPath(incomingUrl.pathname)) {
      return jsonErrorResponse(404, 'NOT_FOUND', 'Endpoint is not exposed on apex domain.')
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonErrorResponse(
        405,
        'METHOD_NOT_ALLOWED',
        'Only GET and HEAD are allowed on the landing site.',
        { Allow: 'GET, HEAD' },
      )
    }

    if (!env.ASSETS || typeof env.ASSETS.fetch !== 'function') {
      return jsonErrorResponse(503, 'ASSETS_UNAVAILABLE', 'Static landing asset binding is missing.')
    }

    const assetRequest = isRoutedSpaPath(incomingUrl.pathname)
      ? new Request(new URL('/', incomingUrl.origin), { method: request.method })
      : request
    const assetResp = await env.ASSETS.fetch(assetRequest)
    const isHashedAsset = incomingUrl.pathname.startsWith('/assets/')
    const extraHeaders = {
      ...buildLandingSecurityHeaders({ includeCsp: true }),
      'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
    }
    return applyHeaders(assetResp, extraHeaders, request.method)
  },
}
