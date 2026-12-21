<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowUpRight, Menu, X } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import { APP_LOGIN_URL, APP_SIGNUP_URL } from '@/data/content'

const emit = defineEmits<{
  navigate: [path: string]
}>()

const SECTION_IDS = ['experience', 'pillars', 'story', 'beta'] as const
type SectionId = (typeof SECTION_IDS)[number]

const mobileMenuOpen = ref(false)
const activeSection = ref<SectionId | null>(null)
const progressBarRef = ref<HTMLElement | null>(null)

let sectionObserver: IntersectionObserver | null = null
let scrollRafId: number | null = null
let useJsScrollProgress = false

function handleSpaNav(event: MouseEvent, path: string): void {
  mobileMenuOpen.value = false
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  emit('navigate', path)
}

function closeMobileMenu(): void {
  mobileMenuOpen.value = false
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && mobileMenuOpen.value) {
    mobileMenuOpen.value = false
  }
}

function updateScrollProgress(): void {
  scrollRafId = null
  if (!progressBarRef.value || typeof document === 'undefined') return
  const docEl = document.documentElement
  const scrollable = docEl.scrollHeight - window.innerHeight
  const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0
  progressBarRef.value.style.transform = `scaleX(${ratio})`
}

function handleScroll(): void {
  if (!useJsScrollProgress || scrollRafId !== null) return
  scrollRafId = window.requestAnimationFrame(updateScrollProgress)
}

onMounted(() => {
  if (typeof window === 'undefined') return
  window.addEventListener('keydown', handleKeydown)

  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const nativeScrollTimeline =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline', 'scroll()')

  if (!reduced && !nativeScrollTimeline) {
    useJsScrollProgress = true
    window.addEventListener('scroll', handleScroll, { passive: true })
    if (window.scrollY > 0) {
      updateScrollProgress()
    }
  }

  if (typeof IntersectionObserver !== 'undefined') {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const topEntry = visible[0]
        if (topEntry) {
          const id = topEntry.target.id as SectionId
          if (SECTION_IDS.includes(id)) {
            activeSection.value = id
          }
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    )

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (el) sectionObserver.observe(el)
    }
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
    if (useJsScrollProgress) {
      window.removeEventListener('scroll', handleScroll)
    }
    if (scrollRafId !== null) {
      window.cancelAnimationFrame(scrollRafId)
      scrollRafId = null
    }
  }
  sectionObserver?.disconnect()
  sectionObserver = null
})
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-[var(--ut-border-subtle)] bg-[#0b0e14]/92 backdrop-blur-md"
  >
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
      <a
        href="#top"
        class="inline-flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ut-text-primary)] no-underline"
        @click="closeMobileMenu"
      >
        <BrandMark :size="26" />
        <span>Untethered</span>
      </a>

      <nav aria-label="Primary navigation" class="flex items-center gap-2 sm:gap-5">
        <a
          href="#experience"
          :aria-current="activeSection === 'experience' ? 'location' : undefined"
          class="ut-mono hidden text-xs tracking-wider uppercase transition-colors hover:text-[var(--ut-text-primary)] md:inline"
          :class="
            activeSection === 'experience'
              ? 'text-[var(--ut-phase-plan)]'
              : 'text-[var(--ut-text-secondary)]'
          "
        >
          Experience
        </a>
        <a
          href="#pillars"
          :aria-current="activeSection === 'pillars' ? 'location' : undefined"
          class="ut-mono hidden text-xs tracking-wider uppercase transition-colors hover:text-[var(--ut-text-primary)] md:inline"
          :class="
            activeSection === 'pillars'
              ? 'text-[var(--ut-phase-plan)]'
              : 'text-[var(--ut-text-secondary)]'
          "
        >
          Why Untethered
        </a>
        <a
          href="#story"
          :aria-current="activeSection === 'story' ? 'location' : undefined"
          class="ut-mono hidden text-xs tracking-wider uppercase transition-colors hover:text-[var(--ut-text-primary)] md:inline"
          :class="
            activeSection === 'story'
              ? 'text-[var(--ut-phase-plan)]'
              : 'text-[var(--ut-text-secondary)]'
          "
        >
          Our Story
        </a>
        <a
          href="/docs"
          data-testid="nav-docs-link"
          class="ut-mono hidden text-xs tracking-wider text-[var(--ut-phase-plan)] uppercase transition-colors hover:text-[var(--ut-text-primary)] md:inline"
          @click="handleSpaNav($event, '/docs')"
        >
          Docs
        </a>
        <a
          href="#beta"
          :aria-current="activeSection === 'beta' ? 'location' : undefined"
          class="ut-mono hidden text-xs tracking-wider uppercase transition-colors hover:text-[var(--ut-text-primary)] lg:inline"
          :class="
            activeSection === 'beta'
              ? 'text-[var(--ut-phase-plan)]'
              : 'text-[var(--ut-text-secondary)]'
          "
        >
          Beta &amp; Trust
        </a>

        <a
          :href="APP_LOGIN_URL"
          class="ut-mono hidden text-xs tracking-wider text-[var(--ut-text-secondary)] uppercase transition-colors hover:text-[var(--ut-text-primary)] sm:inline"
        >
          Sign In
        </a>

        <a
          :href="APP_SIGNUP_URL"
          data-testid="header-primary-cta"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ut-text-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--ut-bg-obsidian)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ut-phase-plan)] sm:px-4"
        >
          <span>Start Anonymously</span>
          <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <button
          type="button"
          class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] text-[var(--ut-text-primary)] md:hidden"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle navigation menu"
          data-testid="mobile-nav-toggle"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="h-4 w-4" aria-hidden="true" />
          <Menu v-else class="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>

    <!-- Top Scroll Progress Hairline -->
    <div
      ref="progressBarRef"
      data-testid="header-scroll-progress"
      class="ut-scroll-progress"
      aria-hidden="true"
    />

    <!-- Mobile Navigation Drawer -->
    <Transition name="ut-drawer">
      <div
        v-if="mobileMenuOpen"
        data-testid="mobile-nav-drawer"
        class="border-t border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] px-4 py-4 md:hidden"
      >
        <div class="ut-mono flex flex-col gap-3 text-xs tracking-wider uppercase">
          <a
            href="#experience"
            class="py-1 transition-colors hover:text-[var(--ut-text-primary)]"
            :class="
              activeSection === 'experience'
                ? 'text-[var(--ut-phase-plan)]'
                : 'text-[var(--ut-text-secondary)]'
            "
            @click="closeMobileMenu"
          >
            02 · Experience (Chat → IDE)
          </a>
          <a
            href="#pillars"
            class="py-1 transition-colors hover:text-[var(--ut-text-primary)]"
            :class="
              activeSection === 'pillars'
                ? 'text-[var(--ut-phase-plan)]'
                : 'text-[var(--ut-text-secondary)]'
            "
            @click="closeMobileMenu"
          >
            03 · Why Untethered
          </a>
          <a
            href="#story"
            class="py-1 transition-colors hover:text-[var(--ut-text-primary)]"
            :class="
              activeSection === 'story'
                ? 'text-[var(--ut-phase-plan)]'
                : 'text-[var(--ut-text-secondary)]'
            "
            @click="closeMobileMenu"
          >
            04 · Engineering Story
          </a>
          <a
            href="/docs"
            class="py-1 text-[var(--ut-phase-plan)] hover:text-[var(--ut-text-primary)]"
            @click="handleSpaNav($event, '/docs')"
          >
            Engineering Docs (/docs)
          </a>
          <a
            href="#beta"
            class="py-1 transition-colors hover:text-[var(--ut-text-primary)]"
            :class="
              activeSection === 'beta'
                ? 'text-[var(--ut-phase-plan)]'
                : 'text-[var(--ut-text-secondary)]'
            "
            @click="closeMobileMenu"
          >
            05 · Beta &amp; Trust
          </a>
          <a
            :href="APP_LOGIN_URL"
            class="border-t border-[var(--ut-border-subtle)] pt-3 text-[var(--ut-text-primary)]"
            @click="closeMobileMenu"
          >
            Sign In with Account Key →
          </a>
        </div>
      </div>
    </Transition>
  </header>
</template>
