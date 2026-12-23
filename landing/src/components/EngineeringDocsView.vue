<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, Cpu } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import { APP_SIGNUP_URL, APP_URL } from '@/data/content'
import { ENGINEERING_DOCS_META, ENGINEERING_DOCS_SECTIONS } from '@/data/docs'

const emit = defineEmits<{
  navigate: [path: string]
}>()

function handleNavClick(event: MouseEvent, path: string): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  emit('navigate', path)
}
</script>

<template>
  <div
    data-testid="engineering-docs-view"
    class="ut-arch-grid min-h-screen bg-[var(--ut-bg-obsidian)] text-[var(--ut-text-primary)]"
  >
    <header
      class="sticky top-0 z-30 border-b border-[var(--ut-border-subtle)] bg-[#0b0e14]/92 backdrop-blur-md"
    >
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href="/"
          class="inline-flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ut-text-primary)] no-underline"
          @click="handleNavClick($event, '/')"
        >
          <BrandMark :size="26" />
          <span>Untethered</span>
          <span class="ut-mono hidden text-xs text-[var(--ut-text-muted)] sm:inline">/ docs</span>
        </a>

        <div class="flex items-center gap-3 sm:gap-4">
          <a
            href="/"
            class="ut-mono inline-flex items-center gap-1.5 text-xs tracking-wider text-[var(--ut-text-secondary)] uppercase transition-colors hover:text-[var(--ut-text-primary)]"
            @click="handleNavClick($event, '/')"
          >
            <ArrowLeft class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span class="hidden sm:inline">Back to Home</span>
            <span class="sm:hidden">Home</span>
          </a>
          <a
            :href="APP_SIGNUP_URL"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ut-text-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--ut-bg-obsidian)] transition-opacity hover:opacity-90 sm:px-4"
          >
            <span>Start Anonymously</span>
            <ArrowUpRight class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-18">
      <!-- Docs Hero Header -->
      <div class="max-w-3xl">
        <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-plan)] uppercase">
          {{ ENGINEERING_DOCS_META.badge }} · UPDATED {{ ENGINEERING_DOCS_META.lastUpdated }}
        </div>
        <h1
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl lg:text-5xl"
        >
          {{ ENGINEERING_DOCS_META.title }}
        </h1>
        <p class="mt-4 text-base leading-relaxed text-[var(--ut-text-secondary)] sm:text-lg">
          {{ ENGINEERING_DOCS_META.subtitle }}
        </p>
      </div>

      <!-- Axiom Callout -->
      <aside
        class="mt-8 flex items-start gap-3 rounded-xl border border-[var(--ut-phase-plan)]/40 bg-[var(--ut-bg-elevated)] p-5"
      >
        <Cpu class="mt-0.5 h-5 w-5 shrink-0 text-[var(--ut-phase-plan)]" aria-hidden="true" />
        <div class="min-w-0">
          <div class="ut-mono text-[11px] tracking-wider text-[var(--ut-phase-plan)] uppercase">
            CENTRAL ARCHITECTURAL INVARIANT
          </div>
          <p class="mt-1 text-sm font-medium leading-relaxed text-[var(--ut-text-primary)]">
            “{{ ENGINEERING_DOCS_META.axiom }}”
          </p>
        </div>
      </aside>

      <!-- Mobile Quick-Jump Pills -->
      <nav
        aria-label="Documentation sections"
        class="mt-8 flex flex-wrap gap-2 lg:hidden"
      >
        <a
          v-for="sec in ENGINEERING_DOCS_SECTIONS"
          :key="sec.id"
          :href="`#${sec.id}`"
          class="ut-mono rounded-full border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] px-3 py-1.5 text-[11px] tracking-wider text-[var(--ut-text-secondary)] uppercase hover:border-[var(--ut-phase-plan)] hover:text-[var(--ut-text-primary)]"
        >
          {{ sec.num }} · {{ sec.shortTitle }}
        </a>
      </nav>

      <!-- Two-Column Docs Layout (Sticky Sidebar TOC + Content) -->
      <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside class="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Architecture table of contents"
            class="sticky top-24 space-y-1 rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] p-4"
          >
            <div
              class="ut-mono mb-3 text-[11px] tracking-wider text-[var(--ut-text-muted)] uppercase"
            >
              ARCHITECTURE REFERENCE
            </div>
            <a
              v-for="sec in ENGINEERING_DOCS_SECTIONS"
              :key="sec.id"
              :href="`#${sec.id}`"
              class="ut-mono block rounded-lg px-3 py-2 text-xs text-[var(--ut-text-secondary)] transition-colors hover:bg-[var(--ut-bg-elevated)] hover:text-[var(--ut-text-primary)]"
            >
              <span class="text-[var(--ut-phase-plan)]">{{ sec.num }}</span>
              <span class="ml-2">{{ sec.shortTitle }}</span>
            </a>
          </nav>
        </aside>

        <div class="min-w-0 space-y-8 lg:col-span-9">
          <section
            v-for="sec in ENGINEERING_DOCS_SECTIONS"
            :id="sec.id"
            :key="sec.id"
            class="min-w-0 scroll-mt-24 rounded-2xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] p-6 sm:p-8"
          >
            <div class="ut-mono text-xs tracking-[0.1em] text-[var(--ut-phase-plan)] uppercase">
              SECTION {{ sec.num }} · {{ sec.shortTitle }}
            </div>
            <h2
              class="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[var(--ut-text-primary)]"
            >
              {{ sec.title }}
            </h2>
            <p class="mt-2 text-sm font-medium leading-relaxed text-[var(--ut-text-primary)]">
              {{ sec.lead }}
            </p>

            <div class="mt-4 space-y-3 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
              <p v-for="(paragraph, idx) in sec.paragraphs" :key="idx">
                {{ paragraph }}
              </p>
            </div>

            <!-- Contained Topology / Schematic Block -->
            <div
              v-if="sec.codeBlock"
              class="mt-5 overflow-hidden rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-obsidian)]"
            >
              <div
                class="ut-mono border-b border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] px-4 py-2 text-[11px] text-[var(--ut-text-muted)] uppercase"
              >
                {{ sec.codeBlock.caption }}
              </div>
              <pre
                class="ut-mono overflow-x-auto p-4 text-xs leading-relaxed text-[var(--ut-text-primary)]"
              ><code>{{ sec.codeBlock.lines.join('\n') }}</code></pre>
            </div>

            <!-- Key Architectural Guarantees -->
            <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div
                v-for="pt in sec.architecturePoints"
                :key="pt.label"
                class="min-w-0 rounded-xl border border-[var(--ut-border-subtle)] bg-[var(--ut-bg-canvas)] p-4"
              >
                <div class="text-xs font-semibold text-[var(--ut-text-primary)]">
                  {{ pt.label }}
                </div>
                <p class="mt-1.5 text-xs leading-relaxed text-[var(--ut-text-secondary)]">
                  {{ pt.detail }}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer
        class="ut-mono mt-14 flex flex-col gap-4 border-t border-[var(--ut-border-subtle)] pt-8 text-xs text-[var(--ut-text-muted)]"
      >
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div class="inline-flex items-center gap-2.5">
            <BrandMark :size="18" />
            <span>UNTETHERED · ARCHITECTURE DOCS · UNTETHERED.PW/DOCS</span>
          </div>
          <div class="flex flex-wrap items-center gap-5">
            <a
              href="/"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/')"
            >
              Home
            </a>
            <a
              href="/privacy"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/privacy')"
            >
              Privacy
            </a>
            <a
              href="/terms"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/terms')"
            >
              Terms
            </a>
            <a
              href="/aup"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/aup')"
            >
              Acceptable Use
            </a>
            <a :href="APP_URL" class="text-[var(--ut-phase-plan)] hover:underline">
              app.untethered.pw
            </a>
          </div>
        </div>
        <p class="text-[11px] opacity-80">
          © 2026 Cuebitdigital LLC. UNTethered AI is a product of Cuebitdigital LLC. All rights reserved.
        </p>
      </footer>
    </main>
  </div>
</template>
