import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const LANDING_ROOT = resolve(__dirname, '..')

describe('Cloudflare Pages security headers & apex isolation (WS-7A)', () => {
  it('enforces strict CSP, HSTS, nosniff, and DENY framing in public/_headers', () => {
    const headers = readFileSync(resolve(LANDING_ROOT, 'public/_headers'), 'utf-8')
    expect(headers).toContain("default-src 'self'")
    expect(headers).toContain("script-src 'self'")
    expect(headers).toContain("object-src 'none'")
    expect(headers).toContain("frame-ancestors 'none'")
    expect(headers).toContain("base-uri 'none'")
    expect(headers).toContain("form-action 'none'")
    expect(headers).toContain("connect-src 'none'")
    expect(headers).not.toContain('unsafe-eval')
    expect(headers).not.toContain('https://')
    expect(headers).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains')
    expect(headers).toContain('X-Content-Type-Options: nosniff')
    expect(headers).toContain('X-Frame-Options: DENY')
  })

  it('has no SPA 200 catch-all or /api/* proxy in public/_redirects and ships a static 404.html', () => {
    const redirects = readFileSync(resolve(LANDING_ROOT, 'public/_redirects'), 'utf-8')
    const activeLines = redirects
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'))
    expect(activeLines).toEqual([])

    const notFoundHtml = readFileSync(resolve(LANDING_ROOT, 'public/404.html'), 'utf-8')
    expect(notFoundHtml).toContain('404 — Not Found')
    expect(notFoundHtml).not.toContain('<script')
    expect(notFoundHtml).not.toContain('<style')
  })

  it('keeps index.html free of external CDN scripts/fonts and inline scripts', () => {
    const html = readFileSync(resolve(LANDING_ROOT, 'index.html'), 'utf-8')
    expect(html).not.toContain('https://fonts.googleapis.com')
    expect(html).not.toContain('cdn.jsdelivr.net')
    expect(html).not.toContain('unpkg.com')
    expect(html).toContain('<script type="module" src="/src/main.ts"></script>')
  })
})
