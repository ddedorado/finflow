<script setup lang="ts">
import { usePlatform } from '@/composables/usePlatform'

defineProps<{
  title?: string
  subtitle?: string
}>()

const { isDesktop } = usePlatform()
</script>

<template>
  <header class="sticky top-0 z-40 bg-[var(--tw-bg-base)]/80 backdrop-blur-lg border-b border-[var(--tw-border)]">
    <div :class="[
      'flex items-center justify-between h-14 px-4',
      isDesktop ? 'max-w-5xl mx-auto px-8' : 'max-w-lg mx-auto'
    ]">
      <div>
        <h1 v-if="title" class="text-lg font-bold">{{ title }}</h1>
        <p v-if="subtitle" class="text-xs text-muted">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </div>
  </header>
</template>
