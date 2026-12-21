<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import AmbientBackdrop from '@/components/AmbientBackdrop.vue'
import DualExperienceSection from '@/components/DualExperienceSection.vue'
import EngineeringDocsView from '@/components/EngineeringDocsView.vue'
import EngineeringStorySection from '@/components/EngineeringStorySection.vue'
import HeroSection from '@/components/HeroSection.vue'
import LegalDocumentView from '@/components/LegalDocumentView.vue'
import PillarsAndPhilosophySection from '@/components/PillarsAndPhilosophySection.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import TrustAndClosingSection from '@/components/TrustAndClosingSection.vue'
import { useCardSpotlight } from '@/composables/useCardSpotlight'
import { useScrollMotion } from '@/composables/useScrollMotion'
import { LEGAL_DOCUMENTS, resolveLegalRoute } from '@/data/legal'

const landingRootRef = ref<HTMLElement | null>(null)
useScrollMotion(landingRootRef)
useCardSpotlight(landingRootRef)

const currentPath = ref(typeof window !== 'undefined' ? window.location.pathname : '/')

const normalizedPath = computed(() => currentPath.value.replace(/\/+$/, '').toLowerCase() || '/')
const isDocsRoute = computed(() => normalizedPath.value === '/docs')
const activeLegalRoute = computed(() => resolveLegalRoute(currentPath.value))

function handlePopState(): void {
  currentPath.value = window.location.pathname
}

function navigateTo(path: string): void {
  if (typeof window !== 'undefined' && window.location.pathname !== path) {
    window.history.pushState({}, '', path)
    try {
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch {
      // Ignore environments without scrollTo (e.g., jsdom)
    }
  }
  currentPath.value = path
}

onMounted(() => {
  window.addEventListener('popstate', handlePopState)
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', handlePopState)
})

watchEffect(() => {
  if (typeof document === 'undefined') return
  if (isDocsRoute.value) {
    document.title = 'Engineering Docs — Untethered'
    return
  }
  const routeId = activeLegalRoute.value
  document.title = routeId
    ? `${LEGAL_DOCUMENTS[routeId].title} — Untethered`
    : 'Untethered — Beyond the prompt. Into the project.'
})
</script>

<template>
  <EngineeringDocsView v-if="isDocsRoute" @navigate="navigateTo" />
  <LegalDocumentView
    v-else-if="activeLegalRoute"
    :route-id="activeLegalRoute"
    @navigate="navigateTo"
  />
  <div
    v-else
    ref="landingRootRef"
    class="relative min-h-screen bg-[var(--ut-bg-obsidian)] text-[var(--ut-text-primary)]"
  >
    <AmbientBackdrop />
    <SiteHeader @navigate="navigateTo" />
    <main class="relative z-10">
      <HeroSection @navigate="navigateTo" />
      <DualExperienceSection />
      <PillarsAndPhilosophySection @navigate="navigateTo" />
      <EngineeringStorySection @navigate="navigateTo" />
      <TrustAndClosingSection @navigate="navigateTo" />
    </main>
  </div>
</template>
