<template>
  <div
    data-testid="ambient-backdrop"
    aria-hidden="true"
    class="ut-ambient-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
  >
    <!-- Layer 1: Grid-Snapped Telemetry Beams (Pure GPU CSS transforms) -->
    <span class="ut-beam ut-beam-h ut-beam-h-1" />
    <span class="ut-beam ut-beam-h ut-beam-h-2" />
    <span class="ut-beam ut-beam-h ut-beam-h-3" />
    <span class="ut-beam ut-beam-v ut-beam-v-1" />
    <span class="ut-beam ut-beam-v ut-beam-v-2" />

    <!-- Layer 2: Scroll-Parallax Depth Motes & Architectural Crosshairs (+) -->
    <div class="ut-parallax-layer">
      <span class="ut-mote ut-mote-plan ut-mote-1" />
      <span class="ut-mote ut-mote-auth ut-mote-2" />
      <span class="ut-mote ut-mote-verified ut-mote-3" />
      <span class="ut-mote ut-mote-plan ut-mote-4" />
      <span class="ut-mote ut-mote-auth ut-mote-5" />
      <span class="ut-mote ut-mote-verified ut-mote-6" />

      <span class="ut-crosshair ut-crosshair-1">+</span>
      <span class="ut-crosshair ut-crosshair-2">+</span>
      <span class="ut-crosshair ut-crosshair-3">+</span>
      <span class="ut-crosshair ut-crosshair-4">+</span>
      <span class="ut-crosshair ut-crosshair-5">+</span>
    </div>
  </div>
</template>
