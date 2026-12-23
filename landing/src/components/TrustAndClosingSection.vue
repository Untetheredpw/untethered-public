<script setup lang="ts">
import { ArrowRight, KeyRound, Lock, ShieldAlert } from 'lucide-vue-next'
import BrandMark from '@/components/BrandMark.vue'
import { APP_LOGIN_URL, APP_SIGNUP_URL, APP_URL, BETA_EXPECTATIONS } from '@/data/content'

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
  <section id="beta" class="ut-arch-grid py-16 sm:py-20 lg:py-28">
    <div id="trust" class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="max-w-2xl">
        <div class="ut-mono text-xs tracking-[0.12em] text-[var(--ut-phase-review)] uppercase">
          05 · GET STARTED &amp; BETA TRANSPARENCY
        </div>
        <h2
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
        >
          Private by design. Open to test right now.
        </h2>
        <p class="mt-3 text-base leading-relaxed text-[var(--ut-text-secondary)]">
          We prefer stating exact technical and operational boundaries over inflated marketing
          promises.
        </p>
      </div>

      <!-- Three Expectation & Trust Cards -->
      <div class="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        <article
          v-for="(card, idx) in BETA_EXPECTATIONS"
          :key="card.id"
          data-ut-motion="card"
          :class="`ut-bento-card ut-stagger-${(idx % 3) + 1}`"
          class="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--ut-border-default)] bg-[var(--ut-bg-elevated)] p-6"
        >
          <div>
            <KeyRound
              v-if="card.id === 'anonymous-keys'"
              class="h-5 w-5 text-[var(--ut-phase-plan)]"
              aria-hidden="true"
            />
            <Lock
              v-else-if="card.id === 'data-boundaries'"
              class="h-5 w-5 text-[var(--ut-phase-verified)]"
              aria-hidden="true"
            />
            <ShieldAlert
              v-else
              class="h-5 w-5 text-[var(--ut-phase-review)]"
              aria-hidden="true"
            />

            <h3 class="mt-4 text-base font-semibold text-[var(--ut-text-primary)]">
              {{ card.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-[var(--ut-text-secondary)]">
              {{ card.body }}
            </p>
          </div>

          <div v-if="card.linkLabel && card.linkPath" class="mt-4 pt-2">
            <a
              :href="card.linkPath"
              class="ut-mono inline-flex items-center gap-1.5 text-xs tracking-wider text-[var(--ut-phase-plan)] uppercase hover:underline"
              @click="handleSpaNav($event, card.linkPath)"
            >
              <span>{{ card.linkLabel }}</span>
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>

      <!-- Final Closing CTA Card -->
      <div
        data-ut-motion="card"
        class="ut-bento-card ut-stagger-1 mt-16 rounded-2xl border border-[var(--ut-border-strong)] bg-[var(--ut-bg-elevated)] px-6 py-12 text-center sm:px-12 sm:py-16"
      >
        <div class="mx-auto flex justify-center">
          <BrandMark :size="38" />
        </div>

        <h2
          class="mx-auto mt-6 max-w-xl text-3xl font-semibold tracking-[-0.03em] text-[var(--ut-text-primary)] sm:text-4xl"
        >
          Beyond the prompt. Into your next project.
        </h2>
        <p class="mx-auto mt-3 max-w-lg text-base text-[var(--ut-text-secondary)]">
          Generate a one-time anonymous account key at
          <span class="ut-mono text-[var(--ut-text-primary)]">app.untethered.pw</span>, start in
          conversational chat, and step directly into
          <strong class="font-medium text-[var(--ut-text-primary)]">Untethered IDE</strong>.
        </p>

        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
          <a
            :href="APP_SIGNUP_URL"
            data-testid="closing-primary-cta"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ut-text-primary)] px-7 py-3.5 text-sm font-semibold text-[var(--ut-bg-obsidian)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ut-phase-plan)]"
          >
            <span>Generate Anonymous Beta Key</span>
            <ArrowRight class="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            :href="APP_LOGIN_URL"
            class="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--ut-border-strong)] bg-[var(--ut-bg-obsidian)] px-6 py-3.5 text-sm font-medium text-[var(--ut-text-primary)] transition-colors hover:border-[var(--ut-phase-plan)]"
          >
            <span>Sign In with Existing Key</span>
          </a>
        </div>
      </div>

      <!-- Footer -->
      <footer
        class="ut-mono mt-14 flex flex-col gap-4 border-t border-[var(--ut-border-subtle)] pt-8 text-xs text-[var(--ut-text-muted)]"
      >
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div class="inline-flex items-center gap-2.5">
            <BrandMark :size="18" />
            <span>UNTETHERED · HOSTED BETA · UNTETHERED.PW</span>
          </div>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#experience" class="hover:text-[var(--ut-text-primary)]">Experience</a>
            <a href="#pillars" class="hover:text-[var(--ut-text-primary)]">Why Untethered</a>
            <a href="#story" class="hover:text-[var(--ut-text-primary)]">Our Story</a>
            <a
              href="/docs"
              class="text-[var(--ut-phase-plan)] hover:text-[var(--ut-text-primary)]"
              @click="handleSpaNav($event, '/docs')"
            >
              Docs
            </a>
            <a
              href="/privacy"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleSpaNav($event, '/privacy')"
            >
              Privacy
            </a>
            <a
              href="/terms"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleSpaNav($event, '/terms')"
            >
              Terms
            </a>
            <a
              href="/aup"
              class="hover:text-[var(--ut-text-primary)]"
              @click="handleSpaNav($event, '/aup')"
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
    </div>
  </section>
</template>
