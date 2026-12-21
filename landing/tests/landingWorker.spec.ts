import { describe, expect, it } from 'vitest'
// @ts-expect-error ESM Worker module
import worker, { LANDING_CSP_POLICY } from '../worker.mjs'

describe('Dedicated Untethered Landing Worker (WS-7A Option 1)', () => {
  it('redirects https://www.untethered.pw/workflow?a=1 to https://untethered.pw/workflow?a=1 with 301 and HSTS', async () => {
    const resp = await worker.fetch(new Request('https://www.untethered.pw/workflow?a=1'), {})
    expect(resp.status).toBe(301)
    expect(resp.headers.get('location')).toBe('https://untethered.pw/workflow?a=1')
    expect(resp.headers.get('strict-transport-security')).toContain('max-age=31536000')
    expect(resp.headers.get('x-frame-options')).toBe('DENY')
  })

  it('serves static landing assets with strict CSP, HSTS, and cache headers on GET and HEAD', async () => {
    const env = {
      ASSETS: {
        fetch: async (req: Request) => {
          const path = new URL(req.url).pathname
          if (path === '/' || path === '/index.html') {
            return new Response('<!doctype html><div id="app"></div>', {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          }
          if (path === '/assets/index-abc.js') {
            return new Response('console.log(1)', {
              status: 200,
              headers: { 'Content-Type': 'application/javascript' },
            })
          }
          return new Response('Not Found', { status: 404 })
        },
      },
    }

    const resp = await worker.fetch(new Request('https://untethered.pw/'), env)
    expect(resp.status).toBe(200)
    expect(resp.headers.get('content-security-policy')).toBe(LANDING_CSP_POLICY)
    expect(resp.headers.get('content-security-policy')).toContain("object-src 'none'")
    expect(resp.headers.get('content-security-policy')).toContain("frame-ancestors 'none'")
    expect(resp.headers.get('cache-control')).toBe('public, max-age=300')

    const headResp = await worker.fetch(
      new Request('https://untethered.pw/', { method: 'HEAD' }),
      env,
    )
    expect(headResp.status).toBe(200)
    expect(await headResp.text()).toBe('')

    const assetResp = await worker.fetch(
      new Request('https://untethered.pw/assets/index-abc.js'),
      env,
    )
    expect(assetResp.status).toBe(200)
    expect(assetResp.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
  })

  it('blocks /api/* and probe endpoints with 404 without touching ASSETS', async () => {
    let assetsCalled = false
    const env = {
      ASSETS: {
        fetch: async () => {
          assetsCalled = true
          return new Response('should not be called', { status: 200 })
        },
      },
    }

    for (const path of ['/api', '/api/v1/sessions', '/openapi.json', '/redoc', '/gradio_api/info']) {
      const resp = await worker.fetch(new Request(`https://untethered.pw${path}`), env)
      expect(resp.status).toBe(404)
    }
    expect(assetsCalled).toBe(false)
  })

  it('rejects POST with 405 and malformed paths with 400', async () => {
    const postResp = await worker.fetch(
      new Request('https://untethered.pw/', { method: 'POST' }),
      {},
    )
    expect(postResp.status).toBe(405)
    expect(postResp.headers.get('allow')).toBe('GET, HEAD')

    const badResp = await worker.fetch(new Request('https://untethered.pw//bad'), {})
    expect(badResp.status).toBe(400)
  })

  it('serves /privacy, /terms, and /aup via / (avoiding CF Assets /index.html 307 redirect) with strict CSP while keeping unknown paths 404', async () => {
    const requestedPaths: string[] = []
    const env = {
      ASSETS: {
        fetch: async (req: Request) => {
          const path = new URL(req.url).pathname
          requestedPaths.push(path)
          if (path === '/index.html') {
            return new Response(null, { status: 307, headers: { Location: '/' } })
          }
          if (path === '/') {
            return new Response('<!doctype html><div id="app"></div>', {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          }
          return new Response('Not Found', { status: 404 })
        },
      },
    }

    for (const spaPath of ['/docs', '/docs/', '/privacy', '/terms', '/aup', '/privacy/', '/PRIVACY']) {
      const resp = await worker.fetch(new Request(`https://untethered.pw${spaPath}`), env)
      expect(resp.status).toBe(200)
      expect(resp.headers.get('content-security-policy')).toBe(LANDING_CSP_POLICY)
      expect(resp.headers.get('cache-control')).toBe('public, max-age=300')
    }
    expect(requestedPaths).toEqual(['/', '/', '/', '/', '/', '/', '/'])

    const headLegalResp = await worker.fetch(
      new Request('https://untethered.pw/privacy', { method: 'HEAD' }),
      env,
    )
    expect(headLegalResp.status).toBe(200)
    expect(await headLegalResp.text()).toBe('')
    expect(headLegalResp.headers.get('content-security-policy')).toBe(LANDING_CSP_POLICY)

    const traversalResp = await worker.fetch(
      new Request('https://untethered.pw/privacy/../api/v1/sessions'),
      env,
    )
    expect(traversalResp.status).toBe(404)

    const doubleSlashResp = await worker.fetch(new Request('https://untethered.pw//privacy'), env)
    expect(doubleSlashResp.status).toBe(400)

    const notFoundResp = await worker.fetch(new Request('https://untethered.pw/nonexistent'), env)
    expect(notFoundResp.status).toBe(404)
  })
})
