<script setup lang="ts">
import { ArrowRight, BookOpen, TerminalSquare } from 'lucide-vue-next'
import { FOUNDER_NOTE, STORY_CHAPTERS } from '@/data/content'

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
    id="story"
    class="ut-dot-canvas border-b border-[var(--ut-border-subtle)] py-16 sm:py-20 lg:py-28"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="max-w-3xl">
        <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-plan)] uppercase">
          04 · WHY UNTETHERED EXISTS
        </div>
        <h2
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
        >
          Built from an engineering problem, not a wrapper template.
        </h2>
        <p class="mt-3 text-base leading-relaxed text-[var(--ut-text-secondary)]">
          Untethered emerged from testing real inference stacks and coding agents against multi-file
          software projects—discovering where existing approaches failed and engineering the runtime
          boundaries needed to make agent-assisted work dependable.
        </p>
      </div>

      <!-- Four-Chapter Engineering Journey -->
      <div class="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
        <article
          v-for="(item, idx) in STORY_CHAPTERS"
          :key="item.num"
          data-testid="story-chapter-card"
          data-ut-motion="card"
          :class="`ut-bento-card ut-stagger-${(idx % 4) + 1}`"
          class="min-w-0 rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] p-6"
        >
          <div class="ut-mono flex items-center gap-2 text-xs text-[var(--ut-phase-plan)]">
            <span>CHAPTER {{ item.num }}</span>
            <span class="text-[var(--ut-text-muted)]">·</span>
            <span class="text-[var(--ut-text-secondary)]">{{ item.chapter }}</span>
          </div>
          <h3 class="mt-3 text-lg font-semibold tracking-[-0.015em] text-[var(--ut-text-primary)]">
            {{ item.title }}
          </h3>
          <p class="mt-2.5 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
            {{ item.body }}
          </p>
        </article>
      </div>

      <!-- Signed Founder Note Card + Technical Reviewer Deep-Dive Exit Ramp -->
      <div class="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside
          data-testid="founder-note-card"
          data-ut-motion="card"
          class="ut-bento-card ut-stagger-1 min-w-0 rounded-2xl border border-[var(--ut-phase-plan)]/40 bg-[var(--ut-bg-obsidian)] p-6 sm:p-8 lg:col-span-8"
        >
          <div class="ut-mono flex items-center gap-2 text-xs text-[var(--ut-phase-plan)] uppercase">
            <TerminalSquare class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>FOUNDER’S ENGINEERING NOTE</span>
          </div>

          <h3 class="mt-3 text-xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)]">
            {{ FOUNDER_NOTE.heading }}
          </h3>

          <div class="mt-4 space-y-3.5 text-sm leading-relaxed text-[var(--ut-text-secondary)] sm:text-base">
            <p v-for="(paragraph, idx) in FOUNDER_NOTE.paragraphs" :key="idx">
              {{ paragraph }}
            </p>
          </div>

          <div
            class="ut-mono mt-6 border-t border-[var(--ut-border-subtle)] pt-4 text-xs font-semibold tracking-wider text-[var(--ut-text-primary)]"
          >
            {{ FOUNDER_NOTE.signature }}
          </div>
        </aside>

        <!-- Behind the Engineering (/docs) Card for Collaborators & Technical Reviewers -->
        <div
          data-ut-motion="card"
          class="ut-bento-card ut-stagger-2 flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)] p-6 sm:p-8 lg:col-span-4"
        >
          <div>
            <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-auth)] uppercase">
              BEHIND THE ENGINEERING
            </div>
            <h3 class="mt-3 text-xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)]">
              Evaluating the systems depth behind Untethered?
            </h3>
            <p class="mt-3 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
              Read our on-site architectural reference covering provider-neutral inference, Modal
              serverless vLLM, zero-inbound SSM qualification, Tree-sitter + BM25 retrieval,
              tiered memory &amp; cross-provider handoff, prefix-cached Engineering Skill Tracks,
              transactional workspace confinement, ACID spend circuit breakers, and network-isolated
              multi-language Modal Sandbox verification with HMAC-signed ev2_ receipts.
            </p>
          </div>

          <a
            href="/docs"
            data-testid="story-docs-link"
            class="mt-6 inline-flex items-center justify-between gap-2 rounded-xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-obsidian)] px-4 py-3 text-sm font-semibold text-[var(--ut-text-primary)] transition-colors hover:border-[var(--ut-phase-plan)]"
            @click="handleSpaNav($event, '/docs')"
          >
            <span class="inline-flex items-center gap-2">
              <BookOpen class="h-4 w-4 text-[var(--ut-phase-plan)]" aria-hidden="true" />
              <span>Open Engineering Docs</span>
            </span>
            <ArrowRight class="h-4 w-4 text-[var(--ut-phase-plan)]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
