import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App.vue'
import { APP_SIGNUP_URL, APP_URL } from '@/data/content'

describe('Untethered Cohesive Obsidian Landing Page & /docs Route', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.history.replaceState({}, '', '/')
  })

  it('renders core positioning, real product surface screenshots, and anonymous signup CTAs', async () => {
    const wrapper = mount(App)
    expect(wrapper.text()).toContain('Beyond the prompt.')
    expect(wrapper.text()).toContain('Into the project.')
    expect(wrapper.text()).toContain('The model is replaceable.')
    expect(wrapper.text()).toContain('The engineering environment should not be.')

    const signupLinks = wrapper.findAll(`a[href="${APP_SIGNUP_URL}"]`)
    expect(signupLinks.length).toBeGreaterThanOrEqual(3)
    expect(wrapper.find(`a[href="${APP_URL}"]`).exists()).toBe(true)

    // Real product screenshot switcher in hero
    const heroImg = wrapper.get('[data-testid="hero-product-screenshot"]')
    expect(heroImg.attributes('alt')).toContain('Untethered IDE')
    await wrapper.get('[data-testid="hero-surface-tab-chat"]').trigger('click')
    expect(wrapper.get('[data-testid="hero-product-screenshot"]').attributes('alt')).toContain(
      'Untethered Chat',
    )
  })

  it('renders the 4-chapter engineering story in company voice and signed founder note in I voice', () => {
    const wrapper = mount(App)
    const chapters = wrapper.findAll('[data-testid="story-chapter-card"]')
    expect(chapters).toHaveLength(4)
    expect(wrapper.find('#story').text()).toContain('THE FRUSTRATION')
    expect(wrapper.find('#story').text()).toContain('THE EXPERIMENTATION')
    expect(wrapper.find('#story').text()).toContain('THE ENGINEERING REALIZATION')
    expect(wrapper.find('#story').text()).toContain('THE DECISION TO BUILD DIFFERENTLY')

    const founderCard = wrapper.get('[data-testid="founder-note-card"]')
    expect(founderCard.text()).toContain('I started experimenting with AI-assisted development')
    expect(founderCard.text()).toContain('— Founder, Untethered')
  })

  it('toggles mobile navigation drawer cleanly and closes on Escape', async () => {
    const wrapper = mount(App)
    expect(wrapper.find('[data-testid="mobile-nav-drawer"]').exists()).toBe(false)
    await wrapper.get('[data-testid="mobile-nav-toggle"]').trigger('click')
    expect(wrapper.find('[data-testid="mobile-nav-drawer"]').exists()).toBe(true)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('[data-testid="mobile-nav-drawer"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('wires dynamic scroll-motion cards, bento spotlight, scroll progress, and zero inline styles', () => {
    const wrapper = mount(App)
    expect(wrapper.find('[data-testid="header-scroll-progress"]').exists()).toBe(true)
    const motionCards = wrapper.findAll('[data-ut-motion="card"]')
    expect(motionCards.length).toBeGreaterThanOrEqual(20)
    const bentoCards = wrapper.findAll('.ut-bento-card')
    expect(bentoCards.length).toBeGreaterThanOrEqual(20)

    // Ensure AmbientBackdrop is non-interactive, aria-hidden, and zero-canvas
    const backdrop = wrapper.get('[data-testid="ambient-backdrop"]')
    expect(backdrop.attributes('aria-hidden')).toBe('true')
    expect(backdrop.classes()).toContain('pointer-events-none')
    expect(backdrop.findAll('canvas')).toHaveLength(0)

    // Ensure no inline style attributes remain in the landing DOM (strict style-src 'self' posture)
    const inlineStyled = wrapper.findAll('[style]')
    expect(inlineStyled).toHaveLength(0)
    wrapper.unmount()
  })

  it('applies bidirectional scroll-motion fallback classes when IntersectionObserver fires', async () => {
    const observers: Array<{ cb: IntersectionObserverCallback; targets: Set<Element> }> = []
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = ''
      readonly thresholds = [0]
      private readonly record: { cb: IntersectionObserverCallback; targets: Set<Element> }
      constructor(cb: IntersectionObserverCallback) {
        this.record = { cb, targets: new Set<Element>() }
        observers.push(this.record)
      }
      disconnect(): void {}
      observe(target: Element): void {
        this.record.targets.add(target)
      }
      takeRecords(): IntersectionObserverEntry[] {
        return []
      }
      unobserve(target: Element): void {
        this.record.targets.delete(target)
      }
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    const wrapper = mount(App)
    const card = wrapper.get('[data-testid="surface-card-chat"]').element as HTMLElement
    expect(card.classList.contains('ut-motion-fallback')).toBe(true)

    const motionObserver = observers.find((obs) => obs.targets.has(card))
    expect(motionObserver).toBeDefined()
    const motionCb = motionObserver!.cb
    motionCb(
      [
        {
          target: card,
          isIntersecting: true,
          boundingClientRect: { top: 100 } as DOMRectReadOnly,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    )
    expect(card.classList.contains('ut-motion-in')).toBe(true)

    // Simulate scrolling past the card (exiting top of viewport)
    motionCb(
      [
        {
          target: card,
          isIntersecting: false,
          boundingClientRect: { top: -120 } as DOMRectReadOnly,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    )
    expect(card.classList.contains('ut-motion-in')).toBe(false)
    expect(card.classList.contains('ut-motion-from-top')).toBe(true)

    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  it('includes Open Graph and Twitter card metadata in index.html', () => {
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf-8')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('property="og:image" content="https://untethered.pw/og-preview.webp"')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
  })

  it('communicates honest hosted beta boundaries and epistemic execution states without overclaiming', () => {
    const wrapper = mount(App)
    const expText = wrapper.find('#experience').text()
    expect(expText).toContain('Drafted / Read-Only')
    expect(expText).toContain('Staged / Review')
    expect(expText).toContain('Executed / Authorized')
    expect(expText).toContain('Verified')
    expect(expText).toContain('Unverified / Unavailable')

    const betaText = wrapper.find('#beta').text()
    expect(betaText).toContain('zero API proxy')
    expect(betaText).toContain('active hosted beta')
    expect(betaText).toContain('plaintext')
    expect(wrapper.find('a[href="/privacy"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/terms"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/aup"]').exists()).toBe(true)
  })

  it('navigates cleanly to on-site /docs engineering architecture reference and back', async () => {
    const wrapper = mount(App)
    await wrapper.get('[data-testid="story-docs-link"]').trigger('click')
    expect(wrapper.find('[data-testid="engineering-docs-view"]').exists()).toBe(true)
    expect(document.title).toBe('Engineering Docs — Untethered')
    expect(wrapper.text()).toContain('Behind the Engineering: Untethered & Untethered IDE')
    expect(wrapper.text()).toContain('Tree-sitter')
    expect(wrapper.text()).toContain('SHA-256')

    await wrapper.get('a[href="/"]').trigger('click')
    expect(wrapper.text()).toContain('Beyond the prompt.')
    expect(document.title).toBe('Untethered — Beyond the prompt. Into the project.')
  })

  it('renders honest Privacy, Terms, and AUP pages with client-side navigation and popstate', async () => {
    window.history.replaceState({}, '', '/privacy')
    const wrapper = mount(App)
    expect(wrapper.find('h1').text()).toBe('Privacy Policy')
    expect(document.title).toBe('Privacy Policy — Untethered')
    expect(wrapper.text()).toContain('plaintext')
    expect(wrapper.text()).toContain('Modal serverless vLLM')
    expect(wrapper.text()).toContain('Delete My Data')

    const termsLink = wrapper.find('nav[aria-label="Legal documents"] a[href="/terms"]')
    await termsLink.trigger('click')
    expect(wrapper.find('h1').text()).toBe('Terms of Service')
    expect(document.title).toBe('Terms of Service — Untethered')
    expect(wrapper.text()).toContain('spend cap')
    expect(wrapper.text()).toContain('HTTP 503')

    const aupLink = wrapper.find('nav[aria-label="Legal documents"] a[href="/aup"]')
    await aupLink.trigger('click')
    expect(wrapper.find('h1').text()).toBe('Acceptable Use Policy')
    expect(document.title).toBe('Acceptable Use Policy — Untethered')
    expect(wrapper.text()).toContain('CSAM')
    expect(wrapper.text()).toContain('sandbox')

    const homeLink = wrapper.find('a[href="/"]')
    await homeLink.trigger('click')
    expect(wrapper.text()).toContain('Beyond the prompt.')

    window.history.replaceState({}, '', '/docs')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await nextTick()
    expect(wrapper.find('[data-testid="engineering-docs-view"]').exists()).toBe(true)
    wrapper.unmount()
  })
})
