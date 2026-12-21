<script setup lang="ts">
import { onBeforeUnmount, onMounted, nextTick, ref } from 'vue'
import { ArrowRight, Check, Code2, MessageSquare } from 'lucide-vue-next'
import chatPreviewUrl from '@/assets/untethered-chat-preview.webp'
import idePreviewUrl from '@/assets/untethered-ide-preview.webp'
import { EPISTEMIC_STATES, PRODUCT_SURFACES, type PhaseKey } from '@/data/content'

type SurfaceKey = 'chat' | 'ide'

const chatSurface = PRODUCT_SURFACES.find((s) => s.id === 'chat')!
const ideSurface = PRODUCT_SURFACES.find((s) => s.id === 'ide')!

const DEMO_SOURCES: Record<SurfaceKey, { webm: string; mp4: string }> = {
  chat: {
    webm: '/demos/untethered-chat-demo.webm',
    mp4: '/demos/untethered-chat-demo.mp4',
  },
  ide: {
    webm: '/demos/untethered-ide-demo.webm',
    mp4: '/demos/untethered-ide-demo.mp4',
  },
}

const PHASE_DOT_CLASS: Record<PhaseKey, string> = {
  plan: 'bg-[var(--ut-phase-plan)]',
  review: 'bg-[var(--ut-phase-review)]',
  auth: 'bg-[var(--ut-phase-auth)]',
  verified: 'bg-[var(--ut-phase-verified)]',
  failure: 'bg-[var(--ut-phase-failure)]',
  unknown: 'bg-[var(--ut-phase-unknown)]',
}

const prefersReducedMotion = ref(
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false,
)

const chatMediaContainer = ref<HTMLElement | null>(null)
const ideMediaContainer = ref<HTMLElement | null>(null)
const chatVideoEl = ref<HTMLVideoElement | null>(null)
const ideVideoEl = ref<HTMLVideoElement | null>(null)

const videoLoaded = ref<Record<SurfaceKey, boolean>>({ chat: false, ide: false })
const videoError = ref<Record<SurfaceKey, boolean>>({ chat: false, ide: false })

let mediaObserver: IntersectionObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null

function getVideoElement(surface: SurfaceKey): HTMLVideoElement | null {
  return surface === 'chat' ? chatVideoEl.value : ideVideoEl.value
}

function safePlay(video: HTMLVideoElement | null): void {
  if (!video) return
  try {
    const result = video.play?.()
    if (result && typeof result.catch === 'function') {
      result.catch(() => {})
    }
  } catch {
    // Ignore autoplay rejections in headless or restricted environments
  }
}

function safePause(video: HTMLVideoElement | null): void {
  if (!video || video.paused) return
  try {
    video.pause?.()
  } catch {
    // Ignore pause errors
  }
}

function onVideoError(surface: SurfaceKey): void {
  videoError.value[surface] = true
  safePause(getVideoElement(surface))
}

async function activateVideo(surface: SurfaceKey): Promise<void> {
  if (prefersReducedMotion.value || videoError.value[surface]) return
  if (!videoLoaded.value[surface]) {
    videoLoaded.value[surface] = true
    await nextTick()
    const el = getVideoElement(surface)
    if (el) {
      el.load?.()
      safePlay(el)
    }
    return
  }
  safePlay(getVideoElement(surface))
}

function handleReducedMotionChange(event: MediaQueryListEvent): void {
  prefersReducedMotion.value = event.matches
  if (event.matches) {
    safePause(chatVideoEl.value)
    safePause(ideVideoEl.value)
  }
}

onMounted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReducedMotion.value = reducedMotionQuery.matches
    reducedMotionQuery.addEventListener?.('change', handleReducedMotionChange)
  }

  if (typeof IntersectionObserver !== 'undefined') {
    mediaObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const surface: SurfaceKey | null =
            entry.target === chatMediaContainer.value
              ? 'chat'
              : entry.target === ideMediaContainer.value
                ? 'ide'
                : null
          if (!surface) continue
          if (entry.isIntersecting) {
            void activateVideo(surface)
          } else {
            safePause(getVideoElement(surface))
          }
        }
      },
      { threshold: 0.25 },
    )

    if (chatMediaContainer.value) mediaObserver.observe(chatMediaContainer.value)
    if (ideMediaContainer.value) mediaObserver.observe(ideMediaContainer.value)
  }
})

onBeforeUnmount(() => {
  mediaObserver?.disconnect()
  mediaObserver = null
  reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange)
  reducedMotionQuery = null
  if (videoLoaded.value.chat) safePause(chatVideoEl.value)
  if (videoLoaded.value.ide) safePause(ideVideoEl.value)
})
</script>

<template>
  <section
    id="experience"
    class="ut-dot-canvas border-b border-[var(--ut-border-subtle)] py-16 sm:py-20 lg:py-28"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="max-w-3xl">
        <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-plan)] uppercase">
          02 · WHAT YOU CAN DO WITH UNTETHERED
        </div>
        <h2
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
        >
          Start with a conversation. Step into the codebase when it gets real.
        </h2>
        <p class="mt-3 text-base leading-relaxed text-[var(--ut-text-secondary)]">
          Chat is where you explore ideas and plan with AI.
          <strong class="font-medium text-[var(--ut-text-primary)]">Untethered IDE</strong> is where
          AI participates in your engineering workflow—sharing the same visual language, session
          history, and model context rather than behaving like two disconnected tools.
        </p>
      </div>

      <!-- Two Connected Product Surfaces -->
      <div class="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <!-- Surface A: Untethered Chat -->
        <article
          data-testid="surface-card-chat"
          data-ut-motion="card"
          class="ut-bento-card ut-stagger-1 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)]"
        >
          <div
            class="flex items-center justify-between gap-2 border-b border-[var(--ut-border-subtle)] bg-[var(--ut-bg-obsidian)] px-5 py-3.5"
          >
            <div class="ut-mono inline-flex items-center gap-2 text-xs text-[var(--ut-phase-plan)]">
              <MessageSquare class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{{ chatSurface.tabLabel }}</span>
            </div>
            <span
              class="ut-mono rounded-full border border-[var(--ut-border-default)] bg-[var(--ut-bg-surface)] px-2.5 py-0.5 text-[10px] tracking-wider text-[var(--ut-text-secondary)] uppercase"
            >
              APPROACHABLE ENTRY
            </span>
          </div>

          <div
            ref="chatMediaContainer"
            class="border-b border-[var(--ut-border-subtle)] bg-[#090c12] p-2.5"
          >
            <img
              v-if="prefersReducedMotion || videoError.chat"
              :src="chatPreviewUrl"
              :alt="chatSurface.imageAlt"
              width="1440"
              height="860"
              loading="lazy"
              decoding="async"
              class="block h-auto w-full rounded-lg border border-[var(--ut-border-subtle)]"
            />
            <video
              v-else
              ref="chatVideoEl"
              data-testid="surface-video-chat"
              :poster="chatPreviewUrl"
              :aria-label="chatSurface.imageAlt"
              width="1440"
              height="860"
              preload="none"
              muted
              loop
              playsinline
              class="block h-auto w-full rounded-lg border border-[var(--ut-border-subtle)]"
              @error="onVideoError('chat')"
            >
              <template v-if="videoLoaded.chat">
                <source :src="DEMO_SOURCES.chat.webm" type="video/webm" />
                <source
                  :src="DEMO_SOURCES.chat.mp4"
                  type="video/mp4"
                  @error="onVideoError('chat')"
                />
              </template>
            </video>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <h3 class="text-xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)]">
              {{ chatSurface.title }}
            </h3>
            <p class="mt-2.5 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
              {{ chatSurface.subtitle }}
            </p>
            <ul class="mt-5 space-y-2.5 text-sm text-[var(--ut-text-primary)]">
              <li
                v-for="item in chatSurface.highlights"
                :key="item"
                class="flex items-start gap-2.5"
              >
                <Check
                  class="mt-0.5 h-4 w-4 shrink-0 text-[var(--ut-phase-plan)]"
                  aria-hidden="true"
                />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </article>

        <!-- Surface B: Untethered IDE -->
        <article
          data-testid="surface-card-ide"
          data-ut-motion="card"
          class="ut-bento-card ut-stagger-2 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)]"
        >
          <div
            class="flex items-center justify-between gap-2 border-b border-[var(--ut-border-subtle)] bg-[var(--ut-bg-obsidian)] px-5 py-3.5"
          >
            <div
              class="ut-mono inline-flex items-center gap-2 text-xs text-[var(--ut-phase-auth)]"
            >
              <Code2 class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{{ ideSurface.tabLabel }}</span>
            </div>
            <span
              class="ut-mono inline-flex items-center gap-1 rounded-full border border-[var(--ut-phase-plan)]/40 bg-[var(--ut-phase-plan)]/10 px-2.5 py-0.5 text-[10px] tracking-wider text-[var(--ut-phase-plan)] uppercase"
            >
              <span>PROMOTED VIA OPEN IN IDE</span>
              <ArrowRight class="h-3 w-3" aria-hidden="true" />
            </span>
          </div>

          <div
            ref="ideMediaContainer"
            class="border-b border-[var(--ut-border-subtle)] bg-[#090c12] p-2.5"
          >
            <img
              v-if="prefersReducedMotion || videoError.ide"
              :src="idePreviewUrl"
              :alt="ideSurface.imageAlt"
              width="1440"
              height="860"
              loading="lazy"
              decoding="async"
              class="block h-auto w-full rounded-lg border border-[var(--ut-border-subtle)]"
            />
            <video
              v-else
              ref="ideVideoEl"
              data-testid="surface-video-ide"
              :poster="idePreviewUrl"
              :aria-label="ideSurface.imageAlt"
              width="1440"
              height="860"
              preload="none"
              muted
              loop
              playsinline
              class="block h-auto w-full rounded-lg border border-[var(--ut-border-subtle)]"
              @error="onVideoError('ide')"
            >
              <template v-if="videoLoaded.ide">
                <source :src="DEMO_SOURCES.ide.webm" type="video/webm" />
                <source
                  :src="DEMO_SOURCES.ide.mp4"
                  type="video/mp4"
                  @error="onVideoError('ide')"
                />
              </template>
            </video>
          </div>

          <div class="flex flex-1 flex-col p-6">
            <h3 class="text-xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)]">
              {{ ideSurface.title }}
            </h3>
            <p class="mt-2.5 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
              {{ ideSurface.subtitle }}
            </p>
            <ul class="mt-5 space-y-2.5 text-sm text-[var(--ut-text-primary)]">
              <li
                v-for="item in ideSurface.highlights"
                :key="item"
                class="flex items-start gap-2.5"
              >
                <Check
                  class="mt-0.5 h-4 w-4 shrink-0 text-[var(--ut-phase-verified)]"
                  aria-hidden="true"
                />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </article>
      </div>

      <!-- Epistemic Execution-State Colour System -->
      <div
        class="mt-12 rounded-2xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-obsidian)] p-6 sm:p-8"
      >
        <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-review)] uppercase">
              AUTHORITATIVE EXECUTION STATES
            </div>
            <h3 class="mt-1.5 text-lg font-semibold text-[var(--ut-text-primary)]">
              Untethered never lets a model grade its own homework.
            </h3>
          </div>
          <p class="max-w-md text-xs leading-relaxed text-[var(--ut-text-secondary)]">
            Accent colours reflect backend system state—distinguishing generated drafts, staged
            diffs, executed operations, and verified checks.
          </p>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="(state, idx) in EPISTEMIC_STATES"
            :key="state.key"
            data-ut-motion="card"
            :class="`ut-bento-card ut-stagger-${(idx % 6) + 1}`"
            class="min-w-0 rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-elevated)] p-4"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ut-text-primary)]">
                <span
                  class="h-2.5 w-2.5 shrink-0 rounded-full"
                  :class="PHASE_DOT_CLASS[state.key]"
                  aria-hidden="true"
                />
                <span>{{ state.label }}</span>
              </span>
              <span class="ut-mono text-[11px] text-[var(--ut-text-muted)] uppercase">
                {{ state.colorHex }}
              </span>
            </div>
            <p class="mt-2 text-xs leading-relaxed text-[var(--ut-text-secondary)]">
              {{ state.meaning }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
