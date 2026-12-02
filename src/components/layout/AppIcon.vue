<script setup lang="ts">
defineProps<{ name: 'dashboard' | 'plan' | 'diet' | 'weight' | 'settings' }>()
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <g v-if="name === 'dashboard'">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </g>
    <g v-else-if="name === 'plan'">
      <path d="M5 19V10" />
      <path d="M12 19V5" />
      <path d="M19 19v-7" />
    </g>
    <g v-else-if="name === 'diet'">
      <path d="M4 10h16" />
      <path d="M6.5 10c.4 4.6 2.4 7.5 5.5 7.5s5.1-2.9 5.5-7.5" />
    </g>
    <g v-else-if="name === 'weight'">
      <path d="M7 3.5h10" />
      <path d="M8 3.5v17" />
      <path d="M8 20.5h8" />
      <path d="M8 8h3" />
      <path d="M8 12h5" />
      <path d="M8 16h3" />
    </g>
    <g v-else>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21" />
      <path d="m5.8 5.8 1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6 5.8 18.2" />
    </g>
  </svg>
</template>
