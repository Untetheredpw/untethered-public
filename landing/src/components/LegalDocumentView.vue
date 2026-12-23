<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowUpRight, ShieldAlert } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import { APP_SIGNUP_URL, APP_URL } from '@/data/content'
import { LEGAL_DOCUMENTS, LEGAL_ROUTE_LIST, type LegalRouteId } from '@/data/legal'

const props = defineProps<{
  routeId: LegalRouteId
}>()

const emit = defineEmits<{
  navigate: [path: string]
}>()

const doc = computed(() => LEGAL_DOCUMENTS[props.routeId])

function handleNavClick(event: MouseEvent, path: string): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  emit('navigate', path)
}
</script>

<template>
  <div class="ut-arch-grid min-h-screen bg-[var(--ut-bg-obsidian)] text-[var(--ut-text-primary)]">
    <header
      class="sticky top-0 z-30 border-b border-[var(--ut-border-subtle)] bg-[#0b0e14]/90 backdrop-blur-md"
    >
      <div class="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
        <a
          href="/"
          class="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ut-text-primary)] no-underline"
          @click="handleNavClick($event, '/')"
        >
          <BrandMark :size="26" />
          <span>Untethered</span>
        </a>

        <div class="flex items-center gap-4">
          <a
            href="/"
            class="ut-mono inline-flex items-center gap-1.5 text-xs tracking-wider text-[var(--ut-text-secondary)] uppercase transition-colors hover:text-[var(--ut-text-primary)]"
            @click="handleNavClick($event, '/')"
          >
            <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
          <a
            :href="APP_SIGNUP_URL"
            class="inline-flex items-center gap-1.5 rounded-full bg-[var(--ut-text-primary)] px-4 py-2 text-xs font-semibold text-[var(--ut-bg-obsidian)] transition-opacity hover:opacity-90"
          >
            <span>Start Anonymously</span>
            <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-4xl px-6 py-14 lg:py-20">
      <nav aria-label="Legal documents" class="flex flex-wrap gap-2">
        <a
          v-for="item in LEGAL_ROUTE_LIST"
          :key="item.id"
          :href="item.path"
          :aria-current="item.id === doc.id ? 'page' : undefined"
          class="ut-mono rounded-full border px-3.5 py-1.5 text-xs tracking-wider uppercase transition-colors"
          :class="
            item.id === doc.id
              ? 'border-[var(--ut-phase-plan)] bg-[var(--ut-bg-elevated)] text-[var(--ut-text-primary)]'
              : 'border-[var(--ut-border-default)] text-[var(--ut-text-secondary)] hover:border-[var(--ut-border-strong)] hover:text-[var(--ut-text-primary)]'
          "
          @click="handleNavClick($event, item.path)"
        >
          {{ item.shortLabel }}
        </a>
      </nav>

      <div class="mt-8">
        <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-review)] uppercase">
          {{ doc.badge }} · UPDATED {{ doc.lastUpdated }}
        </div>
        <h1
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
        >
          {{ doc.title }}
        </h1>
        <p class="mt-3 max-w-2xl text-base leading-relaxed text-[var(--ut-text-secondary)]">
          {{ doc.subtitle }}
        </p>
      </div>

      <aside
        class="mt-8 flex items-start gap-3 rounded-xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)] p-5"
      >
        <ShieldAlert
          class="mt-0.5 h-5 w-5 shrink-0 text-[var(--ut-phase-review)]"
          aria-hidden="true"
        />
        <p class="text-sm leading-relaxed text-[var(--ut-text-primary)]">
          {{ doc.summaryCallout }}
        </p>
      </aside>

      <div class="mt-10 space-y-6">
        <section
          v-for="section in doc.sections"
          :id="section.id"
          :key="section.id"
          class="rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] p-6"
        >
          <h2 class="text-lg font-semibold tracking-[-0.01em] text-[var(--ut-text-primary)]">
            {{ section.heading }}
          </h2>
          <p
            v-for="(paragraph, idx) in section.paragraphs"
            :key="idx"
            class="mt-3 text-sm leading-relaxed text-[var(--ut-text-secondary)]"
          >
            {{ paragraph }}
          </p>
          <ul
            v-if="section.bullets && section.bullets.length > 0"
            class="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ut-text-secondary)]"
          >
            <li v-for="(bullet, idx) in section.bullets" :key="idx">
              {{ bullet }}
            </li>
          </ul>
        </section>
      </div>

      <footer
        class="ut-mono mt-14 flex flex-col gap-4 border-t border-[var(--ut-border-subtle)] pt-8 text-xs text-[var(--ut-text-muted)]"
      >
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="inline-flex items-center gap-2.5">
            <BrandMark :size="18" />
            <span>UNTETHERED · HOSTED BETA · UNTETHERED.PW</span>
          </div>
          <div class="flex flex-wrap items-center gap-6">
            <a
              href="/"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/')"
            >
              Home
            </a>
            <a
              href="/docs"
              class="text-[var(--ut-phase-plan)] hover:text-[var(--ut-text-primary)]"
              @click="handleNavClick($event, '/docs')"
            >
              Docs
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
