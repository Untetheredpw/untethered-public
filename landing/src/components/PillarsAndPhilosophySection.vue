<script setup lang="ts">
import { ArrowRight, Check, Layers } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import {
  BRAND_PILLARS,
  CAPABILITY_TRANSLATIONS,
  NATIVE_MEMORY_SKILLS_FEATURE,
} from '@/data/content'

const emit = defineEmits<{
  navigate: [path: string]
}>()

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
    id="pillars"
    class="ut-arch-grid border-b border-[var(--ut-border-subtle)] py-16 sm:py-20 lg:py-28"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <!-- Core Engineering Philosophy Callout -->
      <div
        data-ut-motion="card"
        class="ut-bento-card ut-stagger-1 rounded-2xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)] p-6 sm:p-10"
      >
        <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div class="min-w-0 max-w-3xl">
            <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-plan)] uppercase">
              03 · WHY UNTETHERED IS DIFFERENT
            </div>
            <h2
              class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
            >
              The model is replaceable.
              <span class="block text-[var(--ut-text-secondary)]">
                The engineering environment should not be.
              </span>
            </h2>
            <p class="mt-4 text-base leading-relaxed text-[var(--ut-text-secondary)]">
              We follow one central engineering principle:
              <strong class="font-medium text-[var(--ut-text-primary)]">
                build a reliable engineering environment around the model instead of relying on the
                model to behave reliably.
              </strong>
              Untethered frees your workflow from vendor lock-in, opaque black-box mutations, and
              stateless chat windows.
            </p>
          </div>

          <div
            class="flex shrink-0 items-center gap-3 self-start rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-obsidian)] px-4 py-3 lg:self-center"
          >
            <BrandMark :size="30" />
            <div class="ut-mono text-xs">
              <div class="font-semibold text-[var(--ut-text-primary)]">UNTETHERED RUNTIME</div>
              <div class="text-[var(--ut-text-muted)]">MODEL-INDEPENDENT CORE</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Five Brand Pillars -->
      <div class="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
        <article
          v-for="(pillar, idx) in BRAND_PILLARS"
          :key="pillar.num"
          data-ut-motion="card"
          :class="`ut-bento-card ut-stagger-${(idx % 5) + 1}`"
          class="flex min-w-0 flex-col rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] p-5"
        >
          <span class="ut-mono text-xs font-medium text-[var(--ut-phase-plan)]">
            PILLAR {{ pillar.num }}
          </span>
          <h3 class="mt-2.5 text-base font-semibold tracking-[-0.01em] text-[var(--ut-text-primary)]">
            {{ pillar.title }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
            {{ pillar.description }}
          </p>
        </article>
      </div>

      <!-- Capability Translation Grid (User Outcome First, Engineering Credibility Second) -->
      <div class="mt-16 border-t border-[var(--ut-border-subtle)] pt-14">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl">
            <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-auth)] uppercase">
              CAPABILITIES IN PRACTICE
            </div>
            <h3
              class="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[var(--ut-text-primary)] sm:text-3xl"
            >
              Serious systems architecture, translated into daily usefulness.
            </h3>
          </div>

          <a
            href="/docs"
            class="ut-mono inline-flex shrink-0 items-center gap-1.5 text-xs tracking-wider text-[var(--ut-phase-plan)] uppercase transition-colors hover:text-[var(--ut-text-primary)]"
            @click="handleSpaNav($event, '/docs')"
          >
            <span>Inspect full architecture in /docs</span>
            <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div class="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="(cap, idx) in CAPABILITY_TRANSLATIONS"
            :key="cap.outcome"
            data-ut-motion="card"
            :class="`ut-bento-card ut-stagger-${(idx % 6) + 1}`"
            class="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-canvas)] p-6"
          >
            <div>
              <h4 class="text-base font-semibold text-[var(--ut-text-primary)]">
                {{ cap.outcome }}
              </h4>
              <p class="mt-2 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
                {{ cap.userBenefit }}
              </p>
            </div>
            <div
              class="ut-mono mt-5 border-t border-[var(--ut-border-subtle)] pt-3 text-[11px] leading-snug text-[var(--ut-text-muted)]"
            >
              {{ cap.underTheHood }}
            </div>
          </article>
        </div>

        <!-- Dedicated Native Memory & Engineering Skills Feature Card -->
        <article
          data-testid="memory-skills-feature-card"
          data-ut-motion="card"
          class="ut-bento-card ut-stagger-2 mt-6 rounded-2xl border border-[var(--ut-phase-plan)]/40 bg-[var(--ut-bg-obsidian)] p-6 sm:p-8"
        >
          <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div class="min-w-0 max-w-3xl">
              <div
                class="ut-mono inline-flex items-center gap-2 text-xs tracking-[0.12em] text-[var(--ut-phase-plan)] uppercase"
              >
                <Layers class="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{{ NATIVE_MEMORY_SKILLS_FEATURE.badge }}</span>
              </div>
              <h4
                class="mt-3 text-xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)] sm:text-2xl"
              >
                {{ NATIVE_MEMORY_SKILLS_FEATURE.title }}
              </h4>
              <p class="mt-2.5 text-sm leading-relaxed text-[var(--ut-text-secondary)] sm:text-base">
                {{ NATIVE_MEMORY_SKILLS_FEATURE.description }}
              </p>
            </div>
          </div>

          <ul class="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            <li
              v-for="item in NATIVE_MEMORY_SKILLS_FEATURE.highlights"
              :key="item"
              class="flex items-start gap-2.5 rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-elevated)] p-3.5 text-sm text-[var(--ut-text-primary)]"
            >
              <Check
                class="mt-0.5 h-4 w-4 shrink-0 text-[var(--ut-phase-verified)]"
                aria-hidden="true"
              />
              <span>{{ item }}</span>
            </li>
          </ul>

          <div
            class="ut-mono mt-6 border-t border-[var(--ut-border-subtle)] pt-3.5 text-[11px] leading-snug text-[var(--ut-text-muted)]"
          >
            {{ NATIVE_MEMORY_SKILLS_FEATURE.underTheHood }}
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
