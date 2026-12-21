<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
    showSchematic?: boolean
  }>(),
  {
    size: 26,
    showSchematic: false,
  },
)
</script>

<template>
  <span class="inline-flex items-center gap-3 select-none">
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      class="shrink-0"
    >
      <path
        d="M44.5 19.5A18 18 0 1 0 49.5 36.5"
        stroke="currentColor"
        stroke-width="3.6"
        stroke-linecap="square"
      />
      <path
        d="M40.5 23.5A12.5 12.5 0 1 0 44.2 35"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="square"
        opacity="0.78"
      />
      <rect
        x="44"
        y="19"
        width="10"
        height="10"
        transform="rotate(45 49 24)"
        stroke="#06b6d4"
        stroke-width="2.6"
        fill="var(--ut-bg-obsidian)"
      />
      <circle cx="49" cy="24" r="1.8" fill="#10b981" />
    </svg>

    <svg
      v-if="showSchematic"
      width="132"
      height="22"
      viewBox="0 0 132 22"
      fill="none"
      aria-hidden="true"
      class="hidden sm:block"
    >
      <line x1="0" y1="11" x2="128" y2="11" stroke="#2b384c" stroke-width="1" />
      <rect
        x="24"
        y="6"
        width="10"
        height="10"
        transform="rotate(45 29 11)"
        stroke="#06b6d4"
        stroke-width="1.6"
        fill="#0b0e14"
      />
      <rect
        x="62"
        y="6"
        width="10"
        height="10"
        transform="rotate(45 67 11)"
        stroke="#f59e0b"
        stroke-width="1.6"
        fill="#0b0e14"
      />
      <circle cx="67" cy="11" r="2" fill="#f59e0b" />
      <polygon
        points="106,4 112,7.5 112,14.5 106,18 100,14.5 100,7.5"
        stroke="#10b981"
        stroke-width="1.6"
        fill="#0b0e14"
      />
      <circle cx="106" cy="11" r="2.2" fill="#10b981" />
    </svg>
  </span>
</template>
