<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, BookOpen, Code2, MessageSquare } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import chatPreviewUrl from '@/assets/untethered-chat-preview.webp'
import idePreviewUrl from '@/assets/untethered-ide-preview.webp'
import { APP_SIGNUP_URL, HERO_METRICS, PRODUCT_SURFACES } from '@/data/content'

const emit = defineEmits<{
  navigate: [path: string]
}>()

const activeSurfaceId = ref<'ide' | 'chat'>('ide')

const activeSurface = computed(
  () => PRODUCT_SURFACES.find((s) => s.id === activeSurfaceId.value) ?? PRODUCT_SURFACES[0]!,
)

const activeImageUrl = computed(() =>
  activeSurfaceId.value === 'ide' ? idePreviewUrl : chatPreviewUrl,
)

function handleSpaNav(event: MouseEvent, path: string): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  emit('navigate', path)
}
</script>

<template>
  <section
    id="top"
    class="ut-arch-grid relative border-b border-[var(--ut-border-subtle)] pt-8 pb-16 sm:pt-12 lg:pt-14 lg:pb-24"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <!-- Top Operational Status Strip -->
      <div
        class="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ut-border-subtle)] pb-5 sm:mb-10"
      >
        <div
          class="ut-mono inline-flex min-w-0 items-center gap-2.5 text-[11px] tracking-[0.08em] text-[var(--ut-text-secondary)] uppercase sm:text-xs"
        >
          <span
            class="ut-live-dot h-2 w-2 shrink-0 rounded-full bg-[var(--ut-phase-verified)]"
            aria-hidden="true"
          />
          <span class="break-words">
            HOSTED BETA · ANONYMOUS ACCOUNT-KEY ACCESS · ZERO MODEL LOCK-IN
          </span>
        </div>
        <div
          class="ut-mono hidden items-center gap-2 text-xs text-[var(--ut-text-muted)] md:inline-flex"
        >
          <BrandMark :size="18" />
          <span>DRAFTED → STAGED → EXECUTED → VERIFIED</span>
        </div>
      </div>

      <!-- Opening Positioning Statement -->
      <div class="mx-auto max-w-4xl lg:mx-0">
        <div
          class="ut-mono mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] px-3 py-1 text-[11px] tracking-[0.1em] text-[var(--ut-phase-plan)] uppercase"
        >
          <span>01 · AGENT-FIRST ENGINEERING ENVIRONMENT</span>
        </div>

        <h1
          class="text-4xl leading-[1.06] font-semibold tracking-[-0.035em] text-[var(--ut-text-primary)] sm:text-5xl lg:text-[60px]"
        >
          Beyond the prompt.
          <span class="block text-[var(--ut-text-secondary)]">Into the project.</span>
        </h1>

        <p
          class="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ut-text-secondary)] sm:text-lg"
        >
          Untethered is an agent-first engineering environment designed to help AI understand, plan,
          and work through real software projects—combining an approachable chat workspace with
          <strong class="font-medium text-[var(--ut-text-primary)]">Untethered IDE</strong>, where
          models stay replaceable and every change stays inspectable.
        </p>

        <!-- Primary & Secondary CTAs -->
        <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a
            :href="APP_SIGNUP_URL"
            data-testid="hero-primary-cta"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ut-text-primary)] px-6 py-3 text-sm font-semibold text-[var(--ut-bg-obsidian)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ut-phase-plan)]"
          >
            <span>Start Anonymously — Generate Key</span>
            <ArrowRight class="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            href="#experience"
            class="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)] px-5 py-3 text-sm font-medium text-[var(--ut-text-primary)] transition-colors hover:border-[var(--ut-phase-plan)] hover:bg-[var(--ut-bg-surface)]"
          >
            <span>See Chat → IDE Flow</span>
          </a>

          <a
            href="/docs"
            data-testid="hero-docs-cta"
            class="ut-mono inline-flex items-center justify-center gap-1.5 px-2 py-2 text-xs tracking-wider text-[var(--ut-phase-plan)] uppercase transition-colors hover:text-[var(--ut-text-primary)]"
            @click="handleSpaNav($event, '/docs')"
          >
            <BookOpen class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Engineering Docs</span>
          </a>
        </div>

        <p class="ut-mono mt-4 text-xs text-[var(--ut-text-muted)]">
          No email required · One-time SHA-256 account key · 50,000 starter credits included
        </p>
      </div>

      <!-- Authentic Product Workstation Preview (Real High-DPI Captures) -->
      <div
        data-ut-motion="hero-frame"
        class="ut-bento-card mt-10 min-w-0 overflow-hidden rounded-2xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] shadow-[0_28px_80px_rgba(0,0,0,0.62)] sm:mt-12"
      >
        <!-- Workstation Frame Header & Surface Switcher -->
        <div
          class="flex flex-col gap-3 border-b border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-[#334155]" aria-hidden="true" />
            <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-[#334155]" aria-hidden="true" />
            <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-[#334155]" aria-hidden="true" />
            <span class="ut-mono ml-1 truncate text-xs text-[var(--ut-text-secondary)]">
              app.untethered.pw · {{ activeSurface.badge }}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview product surfaces"
            class="grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-obsidian)] p-1"
          >
            <button
              type="button"
              role="tab"
              data-testid="hero-surface-tab-ide"
              :aria-selected="activeSurfaceId === 'ide'"
              class="ut-mono inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors"
              :class="
                activeSurfaceId === 'ide'
                  ? 'bg-[var(--ut-bg-surface)] text-[var(--ut-phase-plan)]'
                  : 'text-[var(--ut-text-muted)] hover:text-[var(--ut-text-secondary)]'
              "
              @click="activeSurfaceId = 'ide'"
            >
              <Code2 class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Untethered IDE</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="hero-surface-tab-chat"
              :aria-selected="activeSurfaceId === 'chat'"
              class="ut-mono inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors"
              :class="
                activeSurfaceId === 'chat'
                  ? 'bg-[var(--ut-bg-surface)] text-[var(--ut-phase-plan)]'
                  : 'text-[var(--ut-text-muted)] hover:text-[var(--ut-text-secondary)]'
              "
              @click="activeSurfaceId = 'chat'"
            >
              <MessageSquare class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Untethered Chat</span>
            </button>
          </div>
        </div>

        <!-- Real High-DPI Product Screenshot -->
        <div class="bg-[#090c12] p-2 sm:p-3">
          <Transition name="ut-pane" mode="out-in">
            <img
              :key="activeSurfaceId"
              :src="activeImageUrl"
              :alt="activeSurface.imageAlt"
              width="1440"
              height="860"
              fetchpriority="high"
              decoding="async"
              data-testid="hero-product-screenshot"
              class="block h-auto w-full rounded-lg border border-[var(--ut-border-subtle)]"
            />
          </Transition>
        </div>

        <!-- Caption Footer -->
        <div
          class="flex flex-col gap-2 border-t border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] px-4 py-3 text-xs text-[var(--ut-text-secondary)] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{{ activeSurface.title }}</span>
          <span class="ut-mono shrink-0 text-[11px] text-[var(--ut-phase-plan)]">
            LIVE CAPTURE · MONACO + /API/V1 + SSE
          </span>
        </div>
      </div>

      <!-- Bottom Metrics Strip -->
      <dl
        class="mt-12 grid grid-cols-1 gap-4 border-t border-[var(--ut-border-subtle)] pt-8 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div
          v-for="(metric, idx) in HERO_METRICS"
          :key="metric.label"
          data-ut-motion="card"
          :class="`ut-bento-card ut-stagger-${idx + 1}`"
          class="min-w-0 rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-elevated)]/75 p-4"
        >
          <dt class="ut-mono text-[11px] tracking-wider text-[var(--ut-text-muted)] uppercase">
            {{ metric.label }}
          </dt>
          <dd class="mt-1 text-xl font-semibold tracking-tight text-[var(--ut-text-primary)]">
            {{ metric.value }}
          </dd>
          <p class="mt-0.5 text-xs text-[var(--ut-text-secondary)]">
            {{ metric.detail }}
          </p>
        </div>
      </dl>
    </div>
  </section>
</template>
