<script setup lang="ts">
import { usePlatform } from '@/composables/usePlatform'

const { isDesktop } = usePlatform()
</script>

<template>
  <div :class="[isDesktop ? 'max-w-5xl mx-auto px-8 py-6' : 'max-w-lg mx-auto px-4 py-4']">
    <slot />
  </div>
</template>
